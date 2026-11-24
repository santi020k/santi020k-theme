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
import uharfbuzz as hb

ROOT = Path(__file__).resolve().parent
STYLES = ('Display', 'Text', 'Mono')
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
            self.assertAlmostEqual(font['head'].fontRevision, 0.1, places=4)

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
                self.assertEqual(font['hmtx'][glyph_name][0], 680, glyph_name)
            for operator in OPERATORS:
                with self.subTest(extension=extension, operator=operator):
                    enabled, on_advances, _ = shape(font, operator, calt=True)
                    disabled, off_advances, _ = shape(font, operator, calt=False)
                    self.assertEqual(len(enabled), 1)
                    self.assertEqual(len(disabled), len(operator))
                    self.assertNotIn(0, enabled + disabled)
                    self.assertEqual(sum(on_advances), 680 * len(operator))
                    self.assertEqual(off_advances, [680] * len(operator))
                    self.assertNotEqual(enabled, disabled)
                    # OpenType caret positions preserve the source character grid.
                    ligature_name = font.getGlyphName(enabled[0])
                    carets = font['GDEF'].table.LigCaretList
                    index = carets.Coverage.glyphs.index(ligature_name)
                    positions = [value.Coordinate for value in carets.LigGlyph[index].CaretValue]
                    self.assertEqual(positions, [680 * i for i in range(1, len(operator))])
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
        # The original i dot is at y710. Accents replace it, not stack on it.
        # Check exported contours, so this catches the visible extra-dot regression.
        for (style, extension), font in self.fonts.items():
            for character, expected_contours in (('í', 2), ('ì', 2), ('î', 2), ('ï', 3)):
                with self.subTest(style=style, extension=extension, character=character):
                    glyph = font['glyf'][font.getBestCmap()[ord(character)]]
                    self.assertEqual(glyph.numberOfContours, expected_contours)
                    points, ends, _ = glyph.getCoordinates(font['glyf'])
                    contours = []
                    start = 0
                    for end in ends:
                        contours.append(list(points[start:end + 1]))
                        start = end + 1
                    upper = [contour for contour in contours if min(y for _, y in contour) > 550]
                    self.assertEqual(len(upper), expected_contours - 1)
                    if character == 'ï':
                        self.assertLess(max(y for contour in upper for _, y in contour), 710)
                    if character in ('í', 'ì'):
                        # An acute/grave is a round-ended straight stroke. Every
                        # contour point must stay within its stroke radius of the
                        # sloping axis; a retained original dot makes a side bump.
                        radius = {'Display': 36, 'Text': 30, 'Mono': 28}[style]
                        scale = 1.08 if style == 'Display' else 1
                        center = font['hmtx'][font.getBestCmap()[ord(character)]][0] / 2
                        direction = 1 if character == 'í' else -1
                        x0, y0 = center - 50 * scale * direction, 640
                        vx, vy = 95 * scale * direction, 90
                        for x, y in upper[0]:
                            t = max(0, min(1, ((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy)))
                            distance = ((x - x0 - t * vx) ** 2 + (y - y0 - t * vy) ** 2) ** .5
                            self.assertLessEqual(distance, radius + 1.1)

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
                    self.assertEqual(enabled[1], [680] * len(sample))

    def test_supported_operators_at_text_boundaries(self):
        for extension in ('ttf', 'woff2'):
            font = self.fonts[('Mono', extension)]
            for operator in OPERATORS:
                for left, right in (('', ''), ('a', 'b'), (' ', ' '), ('(', ')'), ('[', ']'), ('', ';')):
                    sample = left + operator + right
                    with self.subTest(extension=extension, sample=sample):
                        enabled, advances, _ = shape(font, sample, calt=True)
                        self.assertEqual(len(enabled), len(left) + 1 + len(right))
                        self.assertEqual(sum(advances), 680 * len(sample))
                        self.assertEqual(shape(font, sample, calt=False)[1], [680] * len(sample))
            sample = 'a==b; c!==d; item=>item; x<=y && y>=z'
            enabled, advances, _ = shape(font, sample, calt=True)
            self.assertEqual(sum(advances), len(sample) * 680)
            self.assertEqual(sum(font.getGlyphName(g).startswith('lig_') for g in enabled), 5)

    def test_manifest_integrity(self):
        manifest = json.loads((ROOT / 'manifest.json').read_text())
        self.assertEqual(manifest['stage'], 'prototype')
        expected = {f'Santi020k{style}-Regular.{ext}' for style in STYLES for ext in ('ttf', 'woff2')}
        self.assertEqual(set(manifest['sha256']), expected)
        for filename, expected_hash in manifest['sha256'].items():
            actual = hashlib.sha256((ROOT / 'fonts' / filename).read_bytes()).hexdigest()
            self.assertEqual(actual, expected_hash, filename)


if __name__ == '__main__':
    unittest.main(verbosity=2)
