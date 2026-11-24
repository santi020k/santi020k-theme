"""Build original Santi020k prototype fonts from editable centerline drawings."""
from pathlib import Path
import hashlib
import json
import math
import unicodedata

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from shapely.geometry import LineString, box
from shapely.affinity import scale as scale_geometry
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from sources.glyphs import GLYPHS, MONO_GLYPHS

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'fonts'
EPOCH = 3878323200  # Fixed OpenType timestamp for reproducible prototype builds.
OPERATORS = ('===', '!==', '==', '!=', '<=', '>=', '=>', '->', '<-')
STYLES = {'Display': (90, 1.0, 0), 'Text': (82, 1.0, 8), 'Mono': (78, 1.0, 0)}
MONO_ADVANCE = 620
HORIZONTAL_RATIO = 0.89


def name(char):
    return f'uni{ord(char):04X}'


def translated(paths, dx=0, dy=0, sx=1, sy=1):
    return [[(x * sx + dx, y * sy + dy) for x, y in path] for path in paths]


def repertoire(style):
    drawings = {**GLYPHS, **MONO_GLYPHS} if style == 'Mono' else GLYPHS
    result = {c: {'width': g['width'], 'paths': g['paths']} for c, g in drawings.items()}
    for char in 'ÁÉÍÓÚÜÑáéíóúüñÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÄËÏÖŸäëïöÿÃÕãõÅåÇç':
        base, mark = unicodedata.normalize('NFD', char)
        glyph = result[base]
        cx = glyph['width'] / 2
        y = 810 if base.isupper() else 640
        accents = {
            '\u0301': [[(cx - 50, y), (cx + 45, y + 90)]],
            '\u0300': [[(cx + 50, y), (cx - 45, y + 90)]],
            '\u0302': [[(cx - 90, y), (cx, y + 85), (cx + 90, y)]],
            '\u0308': [[(cx - 75, y + 25), (cx - 73, y + 25)], [(cx + 73, y + 25), (cx + 75, y + 25)]],
            '\u0303': [[(cx - 100 + i * 10, y + 25 + 28 * math.sin(i * math.pi / 10)) for i in range(21)]],
            '\u030a': [[(cx + 48 * math.cos(i * math.pi / 16), y + 38 + 48 * math.sin(i * math.pi / 16)) for i in range(33)]],
            '\u0327': [[(cx, -35), (cx - 35, -90), (cx + 30, -115), (cx + 15, -170), (cx - 60, -185)]],
        }
        base_paths = [path for path in glyph['paths'] if not (base == 'i' and min(y for _, y in path) > 520)]
        result[char] = {'width': glyph['width'], 'paths': base_paths + accents[mark]}
    for char, base in [('¡', '!'), ('¿', '?')]:
        g = result[base]
        result[char] = {'width': g['width'], 'paths': translated(g['paths'], g['width'], 520, -1, -1)}
    result['\u00a0'] = result[' ']
    result['–'] = {'width': 620, 'paths': [[(65, 280), (555, 280)]]}
    result['—'] = {'width': 850, 'paths': [[(65, 280), (785, 280)]]}
    result['…'] = {'width': 640, 'paths': [[(x, 15), (x + 2, 15)] for x in (110, 320, 530)]}
    # Directional marks have a compact head and curved tail, unlike straight quotes.
    right_quote = [[(100, 685), (107, 656), (104, 622), (88, 596), (67, 580)]]
    left_quote = translated(right_quote, 200, 1270, -1, -1)
    result['’'] = {'width': 220, 'paths': right_quote}
    result['‘'] = {'width': 220, 'paths': left_quote}
    result['”'] = {'width': 370, 'paths': right_quote + translated(right_quote, 150)}
    result['“'] = {'width': 370, 'paths': left_quote + translated(left_quote, 150)}
    return result


def outline(paths, stroke):
    pen = TTGlyphPen(None)
    if paths:
        pieces = []
        for path in paths:
            xs, ys = zip(*path)
            if max(xs) - min(xs) <= 3 and max(ys) - min(ys) <= 3:
                # Dots retain a full square footprint with flat terminals.
                x, y = sum(xs) / len(xs), sum(ys) / len(ys)
                pieces.append(box(x - stroke / 2, y - stroke * HORIZONTAL_RATIO / 2,
                                  x + stroke / 2, y + stroke * HORIZONTAL_RATIO / 2))
            else:
                normalized = [(x, y / HORIZONTAL_RATIO) for x, y in path]
                expanded = LineString(normalized).buffer(stroke / 2, cap_style='flat', join_style='round', quad_segs=12)
                pieces.append(scale_geometry(expanded, xfact=1, yfact=HORIZONTAL_RATIO, origin=(0, 0)))
        shape = unary_union(pieces)
        polygons = [shape] if shape.geom_type == 'Polygon' else list(shape.geoms)
        for polygon in polygons:
            polygon = orient(polygon, sign=-1)
            for ring in [polygon.exterior, *polygon.interiors]:
                points = [(round(x), round(y)) for x, y in list(ring.coords)[:-1]]
                clean = [p for i, p in enumerate(points) if i == 0 or p != points[i - 1]]
                if len(clean) < 3:
                    continue
                pen.moveTo(clean[0])
                for point in clean[1:]:
                    pen.lineTo(point)
                pen.closePath()
    return pen.glyph()


def operator_paths(op, width):
    center = width / 2
    span = 820 if len(op) == 3 else 680
    left, right = center - span / 2, center + span / 2
    if op in ('==', '===', '!=', '!=='):
        levels = (230, 390) if len(op) == 2 else (160, 310, 460)
        paths = [[(left, y), (right, y)] for y in levels]
        if op.startswith('!'):
            paths.append([(center - 125, 80), (center + 125, 540)])
        return paths
    if op in ('<=', '>='):
        paths = [[(right, 500), (left, 335), (right, 170)], [(left, 70), (right, 70)]]
        return paths if op == '<=' else translated(paths, width, 0, -1, 1)
    tip, wing = right, right - 240
    paths = [[(left, 280), (tip, 280)], [(wing, 470), (tip, 280), (wing, 90)]]
    if op == '=>':
        paths[0] = [(left, 225), (tip - 80, 225)]
        paths.append([(left, 335), (tip - 80, 335)])
    return translated(paths, width, 0, -1, 1) if op == '<-' else paths


def build(style, drawings):
    stroke, scale, spacing = STYLES[style]
    mono = style == 'Mono'
    glyphs = {'.notdef': outline([[(90, 0), (90, 700), (510, 700), (510, 0), (90, 0)], [(90, 0), (510, 700)]], stroke)}
    metrics = {'.notdef': (MONO_ADVANCE, 60)}
    shapes = {}
    for char, drawing in drawings.items():
        # Mono has its own narrow/wide drawings; only long Unicode dashes compress.
        sx = min(1, 560 / drawing['width']) if mono and char in '–—…' else scale
        width = MONO_ADVANCE if mono else round(drawing['width'] * scale + spacing)
        dx = (width - drawing['width'] * sx) / 2
        paths = translated(drawing['paths'], dx=dx, sx=sx)
        shapes[char] = paths
        glyph = outline(paths, stroke)
        glyphs[name(char)] = glyph
        metrics[name(char)] = (width, min((p[0] for path in paths for p in path), default=stroke / 2) - stroke / 2)
    features = ['languagesystem DFLT dflt;', 'languagesystem latn dflt;']
    carets = []
    if mono:
        # Conservatively treat adjacent ASCII operator symbols as one run.
        # Context guards prevent partial replacements inside unsupported runs.
        operator_symbols = '!%&*+-./:<=>?^|~'
        rules = ['@operator = [' + ' '.join(name(c) for c in operator_symbols) + '];']
        for op in OPERATORS:
            lig = 'lig_' + '_'.join(f'{ord(c):04X}' for c in op)
            width = len(op) * MONO_ADVANCE
            glyphs[lig] = outline(operator_paths(op, width), stroke)
            metrics[lig] = (width, 82)
            marked = ' '.join(name(c) + "'" for c in op)
            rules.extend([
                f'lookup contextual_{lig} {{',
                f'  ignore sub @operator {marked};',
                f'  ignore sub {marked} @operator;',
                f'  sub {marked} by {lig};',
                f'}} contextual_{lig};',
            ])
            carets.append(f'LigatureCaretByPos {lig} {" ".join(str(MONO_ADVANCE * i) for i in range(1, len(op)))};')
        features.append('feature calt {\n' + '\n'.join(rules) + '\n} calt;')
    else:
        rules = []
        for pair in ('fi', 'fl'):
            first_width = metrics[name('f')][0]
            width = first_width + metrics[name(pair[1])][0]
            paths = shapes['f'] + translated(shapes[pair[1]], first_width)
            # Shared crossbar creates an actual joined drawing.
            paths.append([(first_width * .40, 480), (first_width + metrics[name(pair[1])][0] * .50, 480)])
            lig = 'lig_' + pair
            glyphs[lig] = outline(paths, stroke)
            metrics[lig] = (width, metrics[name('f')][1])
            rules.append(f'sub {name("f")} {name(pair[1])} by {lig};')
            carets.append(f'LigatureCaretByPos {lig} {first_width};')
        features.append('feature liga {\n' + '\n'.join(rules) + '\n} liga;')
        kern = [
            ('A', 'V', -50), ('A', 'W', -35), ('A', 'Y', -45), ('A', 'T', -35),
            ('V', 'A', -50), ('W', 'A', -35), ('Y', 'A', -45), ('T', 'A', -35),
            ('T', 'o', -40), ('T', 'a', -40), ('T', 'e', -40), ('T', 'u', -20),
            ('T', 'y', -20), ('V', 'a', -30), ('V', 'o', -30), ('V', 'e', -30),
            ('W', 'a', -20), ('W', 'o', -20), ('Y', 'o', -45), ('Y', 'a', -45),
            ('Y', 'e', -45), ('F', 'o', -20), ('F', 'a', -20), ('L', 'T', -35),
            ('L', 'V', -35), ('L', 'W', -25), ('L', 'Y', -40), ('P', 'a', -15),
            ('r', '.', -25), ('r', ',', -25), ('V', '.', -35), ('T', '.', -35),
        ]
        features.append('feature kern {\n' + '\n'.join(f'pos {name(a)} {name(b)} {value};' for a, b, value in kern) + '\n} kern;')
    features.append('table GDEF {\n' + '\n'.join(carets) + '\n} GDEF;')
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap({ord(c): name(c) for c in drawings})
    fb.setupGlyf(glyphs)
    # Use actual outline bounds for TrueType left-side bearings.
    fb.setupHorizontalMetrics({g: (round(metrics[g][0]), getattr(glyph, 'xMin', 0)) for g, glyph in glyphs.items()})
    fb.setupHorizontalHeader(ascent=1020, descent=-280, lineGap=0)
    family = f'Santi020k {style}'
    fb.setupNameTable({'familyName': family, 'styleName': 'Regular', 'uniqueFontIdentifier': f'Santi020k:{style}:0.2.0', 'fullName': f'{family} Regular', 'psName': f'Santi020k{style}-Regular', 'version': 'Version 0.200', 'copyright': 'Copyright 2026 Santiago Molina. Original prototype drawings.', 'manufacturer': 'Santiago Molina', 'designer': 'Santiago Molina', 'description': 'Original geometric type prototype. Regular upright only. Not yet production qualified.', 'vendorURL': 'https://santi020k.com', 'licenseDescription': 'MIT License. See LICENSE in the distribution.'})
    fb.setupOS2(version=4, fsType=0, sTypoAscender=1020, sTypoDescender=-280, sTypoLineGap=0, usWinAscent=1020, usWinDescent=280, sxHeight=520, sCapHeight=700, usWeightClass=400, fsSelection=0xC0)
    fb.setupPost(isFixedPitch=int(mono))
    fb.setupMaxp()
    addOpenTypeFeaturesFromString(fb.font, '\n'.join(features))
    fb.font['head'].fontRevision = 0.2
    fb.font['head'].created = fb.font['head'].modified = EPOCH
    fb.font.recalcTimestamp = False
    stem = f'Santi020k{style}-Regular'
    fb.save(OUT / f'{stem}.ttf')
    fb.font.flavor = 'woff2'
    fb.save(OUT / f'{stem}.woff2')
    (ROOT / 'sources' / f'{style.lower()}.fea').write_text('\n'.join(features) + '\n')
    return {'family': family, 'glyphs': len(glyphs), 'codepoints': len(drawings), 'ligatures': list(OPERATORS) if mono else ['fi', 'fl']}


def main():
    OUT.mkdir(exist_ok=True)
    report = {'version': '0.2.0', 'stage': 'prototype', 'styles': [build(s, repertoire(s)) for s in STYLES]}
    report['sha256'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(OUT.iterdir()) if p.suffix in ('.ttf', '.woff2')}
    (ROOT / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
