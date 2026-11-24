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
MONO_CELL = 620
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


def ink_at(font, character, point):
    glyph_set = font.getGlyphSet()
    pen = PointInsidePen(glyph_set, point)
    glyph_set[font.getBestCmap()[ord(character)]].draw(pen)
    return pen.getResult()


class TypeFamilyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fonts = {}
        for style in STYLES:
            for extension in ('ttf', 'woff2'):
                path = ROOT / 'fonts' / f'Santi020k{style}-Regular.{extension}'
                if not path.is_file():
                    raise FileNotFoundError(f'{path}: run build.py before validation')
                cls.fonts[(style, extension)] = TTFont(path, recalcTimestamp=False)

    @classmethod
    def tearDownClass(cls):
        for font in cls.fonts.values():
            font.close()

    def test_export_equivalence(self):
        for style in STYLES:
            with self.subTest(style=style):
                ttf = self.fonts[(style, 'ttf')]
                web = self.fonts[(style, 'woff2')]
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
        for key, font in self.fonts.items():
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
        for font in self.fonts.values():
            self.assertEqual(font['OS/2'].fsType, 0)
            self.assertAlmostEqual(font['head'].fontRevision, 0.2, places=4)

    def test_metadata_and_bounds(self):
        for (style, extension), font in self.fonts.items():
            with self.subTest(style=style, extension=extension):
                self.assertEqual(font['name'].getDebugName(1), f'Santi020k {style}')
                self.assertEqual(font['name'].getDebugName(2), 'Regular')
                self.assertEqual(font['name'].getDebugName(6), f'Santi020k{style}-Regular')
                self.assertEqual(font['head'].unitsPerEm, 1000)
                self.assertEqual(font['OS/2'].usWeightClass, 400)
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
        for style in ('Display', 'Text'):
            for extension in ('ttf', 'woff2'):
                font = self.fonts[(style, extension)]
                for pair in ('fi', 'fl'):
                    with self.subTest(style=style, extension=extension, pair=pair):
                        enabled, on_advances, _ = shape(font, pair, liga=True)
                        disabled, off_advances, _ = shape(font, pair, liga=False)
                        self.assertEqual(len(enabled), 1)
                        self.assertEqual(len(disabled), 2)
                        self.assertEqual(sum(on_advances), sum(off_advances))
                self.assertLess(sum(shape(font, 'AV', kern=True)[1]),
                                sum(shape(font, 'AV', kern=False)[1]))

    def test_latin_shaping_and_normalization(self):
        for key, font in self.fonts.items():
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
        for (style, extension), font in self.fonts.items():
            with self.subTest(style=style, extension=extension):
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
        for extension in ('ttf', 'woff2'):
            normalized_outlines = {}
            for style in STYLES:
                font = self.fonts[(style, extension)]
                glyph = font['glyf'][font.getBestCmap()[ord('0')]]
                midpoint = ((glyph.xMin + glyph.xMax) / 2,
                            (glyph.yMin + glyph.yMax) / 2)
                with self.subTest(style=style, extension=extension):
                    self.assertEqual(ink_at(font, '0', midpoint), style == 'Mono',
                                     'only Mono should have a slash through the zero counter')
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

    def test_dots_retain_visible_area_with_flat_caps(self):
        for (style, extension), font in self.fonts.items():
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
        self.assertEqual(manifest['version'], '0.2.0')
        expected = {f'Santi020k{style}-Regular.{ext}' for style in STYLES for ext in ('ttf', 'woff2')}
        self.assertEqual(set(manifest['sha256']), expected)
        for filename, expected_hash in manifest['sha256'].items():
            actual = hashlib.sha256((ROOT / 'fonts' / filename).read_bytes()).hexdigest()
            self.assertEqual(actual, expected_hash, filename)


if __name__ == '__main__':
    unittest.main(verbosity=2)
