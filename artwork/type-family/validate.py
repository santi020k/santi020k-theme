"""Behavioral checks for the original type prototype and its web-font exports.

Run after build.py using the same requirements.txt environment. HarfBuzz exercises
real OpenType shaping, including the disabled-feature path and Latin normalization.
This does not substitute for editor cursor/selection tests or reading trials.
"""
from io import BytesIO
from pathlib import Path
import hashlib
import json
import unicodedata
import unittest

from fontTools.ttLib import TTFont
from fontTools.pens.pointInsidePen import PointInsidePen
import uharfbuzz as hb

ROOT = Path(__file__).resolve().parent
STYLES = ('Display', 'Text', 'Mono')
FACES = (('Display', 'Regular'), ('Display', 'Medium'), ('Text', 'Regular'), ('Text', 'Medium'), ('Mono', 'Regular'))
WEIGHT_CLASS = {'Regular': 400, 'Medium': 500}
MONO_CELL = 600
VERSION = '0.4.0'
CAP_HEIGHT, ASCENDER, DESCENDER = 700, 745, -200
# Optical sizes: Display keeps headline proportions, Text and Mono are taller.
X_HEIGHTS = {'Display': 525, 'Text': 545, 'Mono': 545}
OPERATORS = ('===', '!==', '==', '!=', '<=', '>=', '=>', '->', '<-')
SPANISH = 'ÁÉÍÓÚÜÑáéíóúüñ¡¿'
SAMPLES = (
    'Calm contrast. Clear code. A violet thread through your tools.',
    '¡Qué rápido! El pingüino diseñó una interfaz útil. ¿Mañana habrá café?',
    'const valid = count !== 0 && value <= limit; item => item.id;',
    '0123456789 Il1 O0 rn m {} [] () /* comment */',
)


def shape(font, text, **features):
    """Return shaped glyph IDs, advances and clusters using decompressed SFNT."""
    data = BytesIO()
    original_flavor = font.flavor
    font.flavor = None
    font.save(data)
    font.flavor = original_flavor
    face = hb.Face(data.getvalue())
    hb_font = hb.Font(face)
    hb_font.scale = (face.upem, face.upem)
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(hb_font, buffer, features)
    return (
        [info.codepoint for info in buffer.glyph_infos],
        [position.x_advance for position in buffer.glyph_positions],
        [info.cluster for info in buffer.glyph_infos],
    )


def glyph_contours(font, character):
    glyph = font['glyf'][font.getBestCmap()[ord(character)]]
    points, ends, _ = glyph.getCoordinates(font['glyf'])
    contours = []
    start = 0
    for end in ends:
        contours.append(list(points[start:end + 1]))
        start = end + 1
    return contours


def contour_bounds(contour):
    return (min(x for x, _ in contour), min(y for _, y in contour),
            max(x for x, _ in contour), max(y for _, y in contour))


def stem_width(font, character):
    """Width of the first ink run across a glyph at 30% of the x-height."""
    y = font['OS/2'].sxHeight * 0.3
    glyph_set = font.getGlyphSet()
    glyph_name = font.getBestCmap()[ord(character)]
    start = None
    for x in range(0, font['hmtx'][glyph_name][0]):
        pen = PointInsidePen(glyph_set, (x, y))
        glyph_set[glyph_name].draw(pen)
        if pen.getResult() and start is None:
            start = x
        elif not pen.getResult() and start is not None:
            return x - start
    return 0


def ink_at(font, character, point):
    glyph_set = font.getGlyphSet()
    pen = PointInsidePen(glyph_set, point)
    glyph_set[font.getBestCmap()[ord(character)]].draw(pen)
    return pen.getResult()


class TypeFamilyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Keys are (style, extension) for Regular faces and (style, extension, weight) for all.
        cls.fonts, cls.faces = {}, {}
        for style, weight in FACES:
            for extension in ('ttf', 'woff2'):
                path = ROOT / 'fonts' / f'Santi020k{style}-{weight}.{extension}'
                if not path.is_file():
                    raise FileNotFoundError(f'{path}: run build.py before validation')
                font = TTFont(path, recalcTimestamp=False)
                cls.faces[(style, extension, weight)] = font
                if weight == 'Regular':
                    cls.fonts[(style, extension)] = font

    @classmethod
    def tearDownClass(cls):
        for font in cls.faces.values():
            font.close()

    def test_export_equivalence(self):
        for style, weight in FACES:
            with self.subTest(style=style, weight=weight):
                ttf = self.faces[(style, 'ttf', weight)]
                web = self.faces[(style, 'woff2', weight)]
                self.assertEqual(ttf.getBestCmap(), web.getBestCmap())
                self.assertEqual(ttf.getGlyphOrder(), web.getGlyphOrder())
                self.assertEqual(ttf['hmtx'].metrics, web['hmtx'].metrics)
                for glyph_name in ttf.getGlyphOrder():
                    left = ttf['glyf'][glyph_name].getCoordinates(ttf['glyf'])
                    right = web['glyf'][glyph_name].getCoordinates(web['glyf'])
                    self.assertEqual(list(left[0]), list(right[0]), glyph_name)
                    self.assertEqual(list(left[1]), list(right[1]), glyph_name)
                for sample in SAMPLES:
                    self.assertEqual(shape(ttf, sample), shape(web, sample))

    def test_repertoire_and_visible_outlines(self):
        required = set(range(32, 127)) | {ord(char) for char in SPANISH}
        for key, font in self.faces.items():
            with self.subTest(font=key):
                cmap = font.getBestCmap()
                self.assertFalse(required - cmap.keys(), 'missing required characters')
                for point, glyph_name in cmap.items():
                    glyph = font['glyf'][glyph_name]
                    if chr(point).isspace():
                        self.assertEqual(glyph.numberOfContours, 0)
                    else:
                        self.assertGreater(glyph.numberOfContours, 0, f'U+{point:04X}')
                self.assertGreater(font['glyf']['.notdef'].numberOfContours, 0)
                self.assertEqual(shape(font, 'Ω')[0], [0], 'unsupported Greek must be .notdef')

    def test_embedding_and_revision(self):
        for font in self.faces.values():
            self.assertEqual(font['OS/2'].fsType, 0)
            self.assertAlmostEqual(font['head'].fontRevision, 0.4, places=4)

    def test_metadata_and_bounds(self):
        for (style, extension, weight), font in self.faces.items():
            with self.subTest(style=style, extension=extension, weight=weight):
                names = font['name']
                legacy = f'Santi020k {style}' if weight == 'Regular' else f'Santi020k {style} {weight}'
                self.assertEqual(names.getDebugName(1), legacy)
                self.assertEqual(names.getDebugName(2), 'Regular')
                self.assertEqual(names.getDebugName(4), f'Santi020k {style} {weight}')
                self.assertEqual(names.getDebugName(6), f'Santi020k{style}-{weight}')
                if weight != 'Regular':
                    self.assertEqual(names.getDebugName(16), f'Santi020k {style}')
                    self.assertEqual(names.getDebugName(17), weight)
                self.assertEqual(font['head'].unitsPerEm, 1000)
                self.assertEqual(font['OS/2'].usWeightClass, WEIGHT_CLASS[weight])
                self.assertEqual(bool(font['OS/2'].fsSelection & 0x40), weight == 'Regular')
                self.assertEqual(font['post'].isFixedPitch, int(style == 'Mono'))
                self.assertFalse(font['OS/2'].fsSelection & 1, 'must not be marked italic')
                for glyph_name in font.getGlyphOrder():
                    glyph = font['glyf'][glyph_name]
                    if glyph.numberOfContours == 0:
                        continue
                    self.assertLessEqual(glyph.yMax, font['hhea'].ascent, glyph_name)
                    self.assertGreaterEqual(glyph.yMin, font['hhea'].descent, glyph_name)
                    self.assertLessEqual(glyph.yMax, font['OS/2'].usWinAscent, glyph_name)
                    self.assertGreaterEqual(glyph.yMin, -font['OS/2'].usWinDescent, glyph_name)
                    self.assertEqual(font['hmtx'][glyph_name][1], glyph.xMin, glyph_name)
                    if style == 'Mono':
                        self.assertGreaterEqual(glyph.xMin, 0, glyph_name)
                        self.assertLessEqual(glyph.xMax, font['hmtx'][glyph_name][0], glyph_name)

    def test_mono_grid_and_optional_operators(self):
        for extension in ('ttf', 'woff2'):
            font = self.fonts[('Mono', extension)]
            for glyph_name in font.getBestCmap().values():
                self.assertEqual(font['hmtx'][glyph_name][0], MONO_CELL, glyph_name)
            for operator in OPERATORS:
                with self.subTest(extension=extension, operator=operator):
                    enabled, on_advances, _ = shape(font, operator, calt=True)
                    disabled, off_advances, _ = shape(font, operator, calt=False)
                    self.assertEqual(len(enabled), 1)
                    self.assertEqual(len(disabled), len(operator))
                    self.assertNotIn(0, enabled + disabled)
                    self.assertEqual(sum(on_advances), MONO_CELL * len(operator))
                    self.assertEqual(off_advances, [MONO_CELL] * len(operator))
                    self.assertNotEqual(enabled, disabled)
                    # OpenType caret positions preserve the source character grid.
                    ligature_name = font.getGlyphName(enabled[0])
                    carets = font['GDEF'].table.LigCaretList
                    index = carets.Coverage.glyphs.index(ligature_name)
                    positions = [value.Coordinate for value in carets.LigGlyph[index].CaretValue]
                    self.assertEqual(positions, [MONO_CELL * i for i in range(1, len(operator))])
            self.assertNotEqual(shape(font, '==')[0], shape(font, '===')[0])
            self.assertNotEqual(shape(font, '!=')[0], shape(font, '!==')[0])
            self.assertEqual(shape(font, '&& ||', calt=True), shape(font, '&& ||', calt=False))

    def test_typographic_ligatures_and_kerning(self):
        for (style, extension, weight), font in self.faces.items():
            if style == 'Mono':
                continue
            with self.subTest(style=style, extension=extension, weight=weight):
                for pair in ('fi', 'fl'):
                    enabled, on_advances, _ = shape(font, pair, liga=True)
                    disabled, off_advances, _ = shape(font, pair, liga=False)
                    self.assertEqual(len(enabled), 1)
                    self.assertEqual(len(disabled), 2)
                    self.assertEqual(sum(on_advances), sum(off_advances))
                self.assertLess(sum(shape(font, 'AV', kern=True)[1]),
                                sum(shape(font, 'AV', kern=False)[1]))

    def test_latin_shaping_and_normalization(self):
        for key, font in self.faces.items():
            for sample in SAMPLES:
                with self.subTest(font=key, sample=sample):
                    normal = shape(font, unicodedata.normalize('NFC', sample))
                    decomposed = shape(font, unicodedata.normalize('NFD', sample))
                    self.assertNotIn(0, normal[0])
                    self.assertNotIn(0, decomposed[0])
                    self.assertEqual(normal[:2], decomposed[:2])
                    self.assertTrue(all(advance > 0 for advance in normal[1]))

    def test_accented_i_replaces_original_dot(self):
        # Probe the original dot's ink area. An accent must replace that dot,
        # not preserve all its ink under an acute, grave or diaeresis drawing.
        # This deliberately permits different contour topology and stroke caps.
        for (style, extension, weight), font in self.faces.items():
            with self.subTest(style=style, extension=extension, weight=weight):
                x_height = font['OS/2'].sxHeight
                dots = [contour for contour in glyph_contours(font, 'i')
                        if min(y for _, y in contour) > x_height]
                self.assertTrue(dots, 'unaccented i must have a separate dot')
                left, bottom, right, top = contour_bounds(dots[0])
                probes = [(left + (right - left) * x / 6,
                           bottom + (top - bottom) * y / 6)
                          for x in range(1, 6) for y in range(1, 6)]
                ink_probes = [point for point in probes if ink_at(font, 'i', point)]
                self.assertTrue(ink_probes)
                for character in 'íìï':
                    with self.subTest(character=character):
                        self.assertTrue(any(not ink_at(font, character, point)
                                            for point in ink_probes),
                                        'original i dot survives beneath accent')
                for character in 'íìîï':
                    upper = [contour for contour in glyph_contours(font, character)
                             if min(y for _, y in contour) > x_height]
                    self.assertTrue(upper, 'accent has no separate visible outline')

    def test_zero_has_role_specific_drawing(self):
        # Display and Mono keep the slashed identity zero; Text reads with an
        # open zero by default and offers the slashed form through 'zero'.
        slashed = {'Display': True, 'Text': False, 'Mono': True}
        for extension in ('ttf', 'woff2'):
            normalized_outlines = {}
            for style in STYLES:
                font = self.fonts[(style, extension)]
                glyph = font['glyf'][font.getBestCmap()[ord('0')]]
                midpoint = ((glyph.xMin + glyph.xMax) / 2,
                            (glyph.yMin + glyph.yMax) / 2)
                with self.subTest(style=style, extension=extension):
                    self.assertEqual(ink_at(font, '0', midpoint), slashed[style],
                                     'unexpected slash state through the zero counter')
                # Compare normalized outlines as well as ink occupancy, so a
                # proportional rescaling of one shared drawing cannot pass.
                width = glyph.xMax - glyph.xMin
                height = glyph.yMax - glyph.yMin
                normalized_outlines[style] = [
                    [(round((x - glyph.xMin) / width, 4),
                      round((y - glyph.yMin) / height, 4)) for x, y in contour]
                    for contour in glyph_contours(font, '0')]
            self.assertNotEqual(normalized_outlines['Text'], normalized_outlines['Mono'])
            self.assertNotEqual(normalized_outlines['Display'], normalized_outlines['Mono'])
            text = self.fonts[('Text', extension)]
            default, advances, _ = shape(text, '2026')
            alternate, alternate_advances, _ = shape(text, '2026', zero=True)
            self.assertNotEqual(default, alternate)
            self.assertEqual(advances, alternate_advances)
            self.assertEqual(text.getGlyphName(alternate[1]), 'zero.slash')

    def test_dots_retain_visible_area(self):
        for (style, extension, weight), font in self.faces.items():
            for character in '.:…ij!?¡¿;':
                with self.subTest(style=style, extension=extension, character=character):
                    contours = glyph_contours(font, character)
                    if character in 'ij':
                        contours = [contour for contour in contours
                                    if min(y for _, y in contour) > font['OS/2'].sxHeight]
                    if character in '!?¡¿;':
                        contours = [contour for contour in contours
                                    if contour_bounds(contour)[3] - contour_bounds(contour)[1] < 150]
                    self.assertTrue(contours, 'missing dot outlines')
                    for contour in contours:
                        left, bottom, right, top = contour_bounds(contour)
                        self.assertGreaterEqual(right - left, 35, 'dot collapsed horizontally')
                        self.assertGreaterEqual(top - bottom, 35, 'dot collapsed vertically')

    def test_ink_meets_the_vertical_metrics(self):
        # Flat-cut stems end exactly on the guides in every weight; round
        # bowls overshoot by a few units.
        for (style, extension, weight), font in self.faces.items():
            x_height = X_HEIGHTS[style]
            expectations = {
                'H': (0, CAP_HEIGHT), 'E': (0, CAP_HEIGHT), 'T': (0, CAP_HEIGHT), 'x': (0, x_height),
                'z': (0, x_height), 'v': (0, x_height), 'n': (0, None), 'h': (0, None),
                'l': (None, ASCENDER), 'p': (DESCENDER, None), 'A': (0, CAP_HEIGHT), 'V': (0, CAP_HEIGHT),
                '1': (0, CAP_HEIGHT), '.': (0, None),
            }
            self.assertEqual(font['OS/2'].sxHeight, x_height)
            self.assertEqual(font['OS/2'].sCapHeight, CAP_HEIGHT)
            glyphs = font['glyf']
            cmap = font.getBestCmap()
            for character, (bottom, top) in expectations.items():
                with self.subTest(style=style, extension=extension, weight=weight, character=character):
                    glyph = glyphs[cmap[ord(character)]]
                    if bottom is not None:
                        self.assertLessEqual(abs(glyph.yMin - bottom), 1)
                    if top is not None:
                        self.assertLessEqual(abs(glyph.yMax - top), 1)
            for character, top in (('o', x_height), ('O', CAP_HEIGHT)):
                with self.subTest(style=style, extension=extension, weight=weight, character=character):
                    glyph = glyphs[cmap[ord(character)]]
                    self.assertTrue(4 <= -glyph.yMin <= 16, 'round overshoot below baseline')
                    self.assertTrue(4 <= glyph.yMax - top <= 16, 'round overshoot above guide')

    def test_automatic_kerning(self):
        # Irregular pairs close up; straight/round lowercase pairs such as "rn"
        # must never tighten (they would read as "m").
        for (style, extension, weight), font in self.faces.items():
            if style == 'Mono':
                continue
            with self.subTest(style=style, extension=extension, weight=weight):
                def kern(pair):
                    return sum(shape(font, pair, kern=True)[1]) - sum(shape(font, pair, kern=False)[1])
                for pair in ('To', 'AV', 'LT', 'Yo', 'P.', 'r.', "L'"):
                    self.assertLessEqual(kern(pair), -30, pair)
                for pair in ('rn', 'nn', 'oo', 'no', 'HH', 'HO'):
                    self.assertGreaterEqual(kern(pair), 0, pair)
                self.assertEqual(kern('TÓ'), kern('TO'), 'accented letters kern like their base')

    def test_hinting_tables(self):
        for key, font in self.faces.items():
            with self.subTest(font=key):
                for table in ('fpgm', 'prep', 'cvt ', 'gasp'):
                    self.assertIn(table, font)

    def test_medium_is_heavier_than_regular(self):
        for style in ('Display', 'Text'):
            regular = self.faces[(style, 'ttf', 'Regular')]
            medium = self.faces[(style, 'ttf', 'Medium')]
            with self.subTest(style=style):
                self.assertGreater(stem_width(medium, 'l'), stem_width(regular, 'l') * 1.15)
                self.assertGreater(stem_width(medium, 'H'), stem_width(regular, 'H') * 1.15)

    def test_text_figures_are_tabular(self):
        # Text figures are tabular for tables and code-adjacent UI; Display
        # figures are proportional for headings.
        for (style, extension, weight), font in self.faces.items():
            if style != 'Text':
                continue
            cmap = font.getBestCmap()
            advances = {font['hmtx'][cmap[ord(digit)]][0] for digit in '0123456789'}
            with self.subTest(style=style, extension=extension, weight=weight):
                self.assertEqual(len(advances), 1)
                if style == 'Text':
                    self.assertEqual(font['hmtx']['zero.slash'][0], advances.pop())

    def test_unsupported_operator_runs_stay_literal(self):
        cases = (
            '====', '=====', '!===', '<=>', '->>', '==>', '===!==',
            '!=!=', '<--', '-->', '=>!', '~==', '==+', '*<=', '>=/',
            ':=>', '?->', '->.', '||==', '==&&', 'a<=>b', 'x====y',
        )
        for extension in ('ttf', 'woff2'):
            font = self.fonts[('Mono', extension)]
            for sample in cases:
                with self.subTest(extension=extension, sample=sample):
                    enabled = shape(font, sample, calt=True)
                    disabled = shape(font, sample, calt=False)
                    self.assertEqual(enabled, disabled)
                    self.assertNotIn(0, enabled[0])
                    self.assertEqual(enabled[1], [MONO_CELL] * len(sample))

    def test_supported_operators_at_text_boundaries(self):
        for extension in ('ttf', 'woff2'):
            font = self.fonts[('Mono', extension)]
            for operator in OPERATORS:
                for left, right in (('', ''), ('a', 'b'), (' ', ' '), ('(', ')'), ('[', ']'), ('', ';')):
                    sample = left + operator + right
                    with self.subTest(extension=extension, sample=sample):
                        enabled, advances, _ = shape(font, sample, calt=True)
                        self.assertEqual(len(enabled), len(left) + 1 + len(right))
                        self.assertEqual(sum(advances), MONO_CELL * len(sample))
                        self.assertEqual(shape(font, sample, calt=False)[1], [MONO_CELL] * len(sample))
            sample = 'a==b; c!==d; item=>item; x<=y && y>=z'
            enabled, advances, _ = shape(font, sample, calt=True)
            self.assertEqual(sum(advances), len(sample) * MONO_CELL)
            self.assertEqual(sum(font.getGlyphName(g).startswith('lig_') for g in enabled), 5)

    def test_manifest_integrity(self):
        manifest = json.loads((ROOT / 'manifest.json').read_text())
        self.assertEqual(manifest['stage'], 'prototype')
        self.assertEqual(manifest['version'], VERSION)
        expected = {f'Santi020k{style}-{weight}.{ext}' for style, weight in FACES for ext in ('ttf', 'woff2')}
        self.assertEqual(set(manifest['sha256']), expected)
        for filename, expected_hash in manifest['sha256'].items():
            actual = hashlib.sha256((ROOT / 'fonts' / filename).read_bytes()).hexdigest()
            self.assertEqual(actual, expected_hash, filename)


if __name__ == '__main__':
    unittest.main(verbosity=2)
