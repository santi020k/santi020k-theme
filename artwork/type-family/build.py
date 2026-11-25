"""Build original Santi020k prototype fonts from parametric drawings."""
from pathlib import Path
import hashlib
import io
import json
import math
import unicodedata

import ttfautohint

from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from shapely.affinity import rotate, translate
from shapely.geometry import Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from sources import glyphs
from sources.glyphs import AXIS, ASC, CAP, DESC, Dot, Kit, Stroke, cubic, drawings, slashed_zero

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'fonts'
VERSION = '0.4.0'
EPOCH = 3878323200  # Fixed OpenType timestamp for reproducible prototype builds.
OPERATORS = ('===', '!==', '==', '!=', '<=', '>=', '=>', '->', '<-')
MONO_CELL = 600
MONO_MARGIN = 34  # Minimum ink margin inside a Mono cell before compressing.
# Width factor, weight class and spacing factor shared by every style.
WEIGHTS = {
    'Regular': {'xw': 1.0, 'class': 400, 'spacing': 1.0},
    'Medium': {'xw': 1.035, 'class': 500, 'spacing': 0.94},
}
# Optical sizes: Display keeps headline proportions; Text and Mono get a taller
# x-height and sturdier strokes for interface sizes. Weights give (vertical
# stem, horizontal stroke) in units per em.
STYLES = {
    'Display': {'spacing': 0.62, 'kern': 0.85, 'space': 235, 'xh': 525,
                'weights': {'Regular': (74, 64), 'Medium': (97, 84)}},
    'Text': {'spacing': 0.96, 'kern': 1.0, 'space': 262, 'xh': 545,
             'weights': {'Regular': (86, 73), 'Medium': (105, 90)}},
    'Mono': {'spacing': 0.0, 'kern': 0.0, 'space': MONO_CELL, 'xh': 545,
             'weights': {'Regular': (82, 70)}},
}
# Text sidebearings by shape class; integers in the drawings are explicit.
SPACING = {'H': 100, 'O': 50, 'A': 6, 'n': 88, 'o': 44, 'v': 6, 'fig': 0, 'space': 0}
FIGURE_SIDEBEARING = 46
# Automatic kerning: letters and common punctuation are measured pair by pair.
KERN_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
KERN_MARKS = '.,:;!?\'"’”‘“()[]{}-–—/&*'
# Sides whose shape leaves irregular white space. Straight and round sides are
# already balanced by the spacing classes. r and f are kerned only against a
# period or comma, so pairs such as "rn" never close up into "m".
IRREGULAR_RIGHT = set('A F K L P R T V W X Y Z k v w x y'.split())
IRREGULAR_LEFT = set('A J T V W X Y Z v w x y'.split())
PUNCTUATION_ONLY_RIGHT = set('rf')
KERN_DEPTH = 285  # gaps deeper than this read as open space, not as distance
KERN_STRENGTH = 0.62
LOWERCASE_STRENGTH = 0.4  # lowercase pairs are already close to even
KERN_MIN_GAP = 10  # closer than this at any height counts as a collision
KERN_STEP = 12
ACCENTED = 'ÁÉÍÓÚÜÑáéíóúüñÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÄËÏÖŸäëïöÿÃÕãõÅåÇç'


def name(char):
    return f'uni{ord(char):04X}'


def smooth(u):
    u = min(max(u, 0.0), 1.0)
    return u * u * (3 - 2 * u)


def expand(stroke, sv, sh):
    """Sweep an elliptical nib along a centerline; flat ends, optional tapers."""
    a, b = sv / 2 * stroke.weight, sh / 2 * stroke.weight
    points = [p for i, p in enumerate(stroke.points) if i == 0 or math.dist(p, stroke.points[i - 1]) > 1e-6]
    if stroke.taper and len(points) < 24:
        # Straight strokes need intermediate samples for a taper to vary along them.
        dense = [points[0]]
        for p0, p1 in zip(points, points[1:]):
            dense.extend((p0[0] + (p1[0] - p0[0]) * i / 24, p0[1] + (p1[1] - p0[1]) * i / 24) for i in range(1, 25))
        points = dense
    closed = stroke.closed
    count = len(points)
    lengths = [0.0]
    for i in range(1, count):
        lengths.append(lengths[-1] + math.dist(points[i], points[i - 1]))
    total = lengths[-1] or 1.0
    start_k, start_l, end_k, end_l = stroke.taper or (1, 0, 1, 0)
    left, right = [], []
    for i, (x, y) in enumerate(points):
        if closed:
            prev, nxt = points[i - 1], points[(i + 1) % count]
        else:
            prev, nxt = points[max(i - 1, 0)], points[min(i + 1, count - 1)]
        tx, ty = nxt[0] - prev[0], nxt[1] - prev[1]
        norm = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / norm, tx / norm
        t = lengths[i] / total
        factor = 1.0
        if start_l:
            factor *= 1 - (1 - start_k) * (1 - smooth(t / start_l))
        if end_l:
            factor *= 1 - (1 - end_k) * (1 - smooth((1 - t) / end_l))
        aa, bb = a * factor, b * factor
        support = math.hypot(aa * nx, bb * ny) or 1.0
        ox, oy = aa * aa * nx / support, bb * bb * ny / support
        left.append((x + ox, y + oy))
        right.append((x - ox, y - oy))
    pairs = range(count) if closed else range(count - 1)
    quads = []
    for i in pairs:
        j = (i + 1) % count
        quad = Polygon([left[i], left[j], right[j], right[i]])
        quads.append(quad if quad.is_valid else quad.buffer(0))
    shape = unary_union(quads)
    if stroke.clip is not None:
        x0, y0, x1, y1 = (v if v is not None else d for v, d in zip(stroke.clip, (-1e4, -1e4, 1e4, 1e4)))
        shape = shape.intersection(box(x0, y0, x1, y1))
    return shape


def geometry(items, kit):
    pieces = []
    for item in items:
        if isinstance(item, Dot):
            pieces.append(Point(item.x, item.y).buffer(kit.dot_r * item.size, quad_segs=24))
        else:
            pieces.append(expand(item, kit.sv, kit.sh))
    if not pieces:
        return None
    shape = unary_union(pieces).buffer(0)
    return shape.simplify(0.25)


def outline(shape):
    pen = TTGlyphPen(None)
    if shape is not None and not shape.is_empty:
        polygons = [shape] if shape.geom_type == 'Polygon' else [g for g in shape.geoms if g.geom_type == 'Polygon']
        for polygon in polygons:
            polygon = orient(polygon, sign=-1)
            for ring in [polygon.exterior, *polygon.interiors]:
                points = [(round(x), round(y)) for x, y in list(ring.coords)[:-1]]
                clean = [p for i, p in enumerate(points) if i == 0 or p != points[i - 1]]
                if len(clean) > 1 and clean[0] == clean[-1]:
                    clean.pop()
                if len(clean) < 3:
                    continue
                pen.moveTo(clean[0])
                for point in clean[1:]:
                    pen.lineTo(point)
                pen.closePath()
    return pen.glyph()


def accent_items(kit, mark):
    """Accent skeletons in final units; the builder positions them over the base."""
    if mark == '́':
        return [kit.diag((0, 0), (92, 118))]
    if mark == '̀':
        return [kit.diag((92, 0), (0, 118))]
    if mark == '̂':
        clip = (None, None, None, 110)
        return [kit.diag((0, 0), (100, 110), (0, 60), clip=clip), kit.diag((200, 0), (100, 110), (0, 60), clip=clip)]
    if mark == '̈':
        return [Dot(0, 0, 0.9), Dot(kit.X(150), 0, 0.9)]
    if mark == '̃':
        return [Stroke(cubic((0, 10), (40, 80), (90, 75), (115, 45)) + cubic((115, 45), (140, 15), (190, 5), (230, 75))[1:])]
    if mark == '̊':
        return [Stroke([(56 * math.cos(i * math.pi / 30), 56 * math.sin(i * math.pi / 30)) for i in range(60)], closed=True, weight=0.85)]
    if mark == '̧':
        return [Stroke([(0, 30), (0, -40)] + cubic((0, -40), (70, -40), (85, -70), (85, -100))[1:]
                       + cubic((85, -100), (85, -150), (30, -165), (-45, -150))[1:], weight=0.85)]
    raise KeyError(mark)


def operator_items(kit, op, width):
    """Mono operator ligatures on the math axis, with flat-cut tips."""
    c, axis = width / 2, AXIS
    clip = (None, None, None, None)
    if op in ('==', '!='):
        items = [Stroke([(110, axis + 95), (width - 110, axis + 95)]), Stroke([(110, axis - 95), (width - 110, axis - 95)])]
        if op == '!=':
            items.append(Stroke([(c - 115, axis - 280), (c + 115, axis + 280)]))
        return items
    if op in ('===', '!=='):
        items = [Stroke([(140, axis + y), (width - 140, axis + y)]) for y in (-135, 0, 135)]
        if op == '!==':
            items.append(Stroke([(c - 130, axis - 300), (c + 130, axis + 300)]))
        return items
    if op in ('<=', '>='):
        left, right, tip_y = 190, width - 190, axis + 70
        clip = (left, None, right, None)
        tip = (left + kit.hv, tip_y)
        arms = [Stroke([(right, tip_y + 175), tip], clip=clip), Stroke([(right, tip_y - 175), tip], clip=clip)]
        for arm in arms:
            (x0, y0), (x1, y1) = arm.points
            length = math.dist((x0, y0), (x1, y1))
            arm.points[1] = (x1 + (x1 - x0) / length * 80, y1 + (y1 - y0) / length * 80)
        items = arms + [Stroke([(left, axis - 195), (right, axis - 195)])]
        if op == '>=':
            items = [Stroke([(width - x, y) for x, y in item.points],
                            clip=None if item.clip is None else (width - item.clip[2], None, width - item.clip[0], None))
                     for item in items]
        return items
    tip_x = width - 110
    head = 230 if op == '=>' else 210
    clip = (None, None, tip_x, None)
    arms = []
    for sign in (1, -1):
        start = (tip_x - head, axis + sign * head)
        end = (tip_x - kit.hv, axis)
        length = math.dist(start, end)
        far = (end[0] + (end[0] - start[0]) / length * 80, end[1] + (end[1] - start[1]) / length * 80)
        arms.append(Stroke([start, far], clip=clip))
    if op == '=>':
        shafts = [Stroke([(110, axis + 95), (tip_x - 120, axis + 95)]), Stroke([(110, axis - 95), (tip_x - 120, axis - 95)])]
    else:
        shafts = [Stroke([(110, axis), (tip_x - 30, axis)])]
    items = shafts + arms
    if op == '<-':
        items = [Stroke([(width - x, y) for x, y in item.points],
                        clip=None if item.clip is None else (width - tip_x, None, None, None)) for item in items]
    return items


class Builder:
    def __init__(self, style, weight):
        self.style, self.weight = style, weight
        self.config, self.master = STYLES[style], WEIGHTS[weight]
        self.mono = style == 'Mono'
        self.xh = self.config['xh']
        sv, sh = self.config['weights'][weight]
        glyphs.use_metrics(self.xh)
        self.kit = Kit(sv, sh, self.master['xw'])
        self.drawings = drawings(self.kit, mono=self.mono)
        self.glyphs, self.metrics, self.shapes, self.cmap = {}, {}, {}, {}

    def sidebearing(self, token):
        value = SPACING[token] if isinstance(token, str) else token
        return value * self.config['spacing'] * self.master['spacing'] * self.master['xw']

    def add(self, glyph_name, shape, advance, char=None):
        self.shapes[glyph_name] = shape
        self.glyphs[glyph_name] = outline(shape)
        self.metrics[glyph_name] = advance
        if char is not None:
            self.cmap[ord(char)] = glyph_name

    def mono_shape(self, items):
        shape = geometry(items, self.kit)
        minx, _, maxx, _ = shape.bounds
        limit = MONO_CELL - 2 * MONO_MARGIN
        if maxx - minx > limit:
            # Rebuild narrower: compress centerlines, not the outline, to keep weight.
            factor = (limit - self.kit.sv) / (maxx - minx - self.kit.sv)
            squeezed = []
            for item in items:
                if isinstance(item, Dot):
                    squeezed.append(Dot(item.x * factor, item.y, item.size))
                else:
                    clip = None if item.clip is None else tuple(
                        None if v is None else (v * factor if i % 2 == 0 else v) for i, v in enumerate(item.clip))
                    squeezed.append(Stroke([(x * factor, y) for x, y in item.points], item.taper, clip, item.weight, item.closed))
            shape = geometry(squeezed, self.kit)
        return shape

    def place(self, items, space):
        if not items:
            return None, self.config['space']
        if self.mono:
            shape = self.mono_shape(items)
            minx, _, maxx, _ = shape.bounds
            return translate(shape, (MONO_CELL - (maxx - minx)) / 2 - minx), MONO_CELL
        shape = geometry(items, self.kit)
        minx, _, maxx, _ = shape.bounds
        left, right = space
        if left == 'fig' and self.style == 'Text':
            return translate(shape, (self.figure_advance - (maxx - minx)) / 2 - minx), self.figure_advance
        if left == 'fig':
            # Display figures are proportional so headings set evenly.
            left = right = FIGURE_SIDEBEARING
        lsb, rsb = self.sidebearing(left), self.sidebearing(right)
        return translate(shape, lsb - minx), round(lsb + maxx - minx + rsb)

    def build_base(self):
        figures = [geometry(self.drawings[c]['items'], self.kit) for c in '0123456789']
        widest = max(shape.bounds[2] - shape.bounds[0] for shape in figures)
        self.figure_advance = round(widest + 2 * FIGURE_SIDEBEARING * self.config['spacing'])
        for char, entry in self.drawings.items():
            shape, advance = self.place(entry['items'], entry['space'])
            self.add(name(char), shape, advance, char)
        self.cmap[0xA0] = name(' ')
        if not self.mono:
            shape, advance = self.place(slashed_zero(self.kit), ('fig', 'fig'))
            if self.style == 'Display':
                self.add(name('0'), shape, advance)
            else:
                self.add('zero.slash', shape, advance)

    def undotted(self, char):
        """A copy of i or j without its dot, positioned exactly like the dotted glyph."""
        items = self.drawings[char]['items']
        bare = [item for item in items if not isinstance(item, Dot)]
        full = self.mono_shape(items) if self.mono else geometry(items, self.kit)
        offset = self.shapes[name(char)].bounds[0] - full.bounds[0]
        shape = self.mono_shape(bare) if self.mono else geometry(bare, self.kit)
        return translate(shape, offset), offset

    def build_marks(self):
        for char in ACCENTED:
            base, mark = unicodedata.normalize('NFD', char)
            base_shape = self.undotted('i')[0] if base == 'i' else self.shapes[name(base)]
            accent = geometry(accent_items(self.kit, mark), self.kit)
            ax0, ay0, ax1, ay1 = accent.bounds
            bx0, by0, bx1, by1 = base_shape.bounds
            dx = (bx0 + bx1) / 2 - (ax0 + ax1) / 2
            if mark == '̧':
                dy = 26 - ay1
            else:
                dy = (CAP + 62 if base.isupper() else self.xh + 78) - ay0
            self.add(name(char), unary_union([base_shape, translate(accent, dx, dy)]), self.metrics[name(base)], char)
        for char, base in (('¡', '!'), ('¿', '?')):
            shape = self.shapes[name(base)]
            x0, y0, x1, y1 = shape.bounds
            turned = rotate(shape, 180, origin=((x0 + x1) / 2, (y0 + y1) / 2))
            self.add(name(char), translate(turned, 0, self.xh - turned.bounds[3]), self.metrics[name(base)], char)

    def profile(self, char):
        """Ink extents {y: (left, right)} sampled across a placed glyph."""
        shape = self.shapes[name(char)]
        result = {}
        for y in range(DESC - 60, ASC + 120, KERN_STEP):
            band = shape.intersection(box(-5000, y - 1, 5000, y + 1))
            if not band.is_empty:
                x0, _, x1, _ = band.bounds
                result[y] = (x0, x1)
        return result

    def kerning(self):
        """Measure each letter/punctuation pair against a neutral pair and kern the difference.

        A side drawn straight or round (spacing classes H, O, n, o) is already
        spaced. For any other side the white area between the pair, with deep
        gaps clipped, is compared with the same pair after replacing that
        letter by H or n; the difference becomes the kerning. Pairs that come
        closer than KERN_MIN_GAP at any height are pushed apart.
        """
        chars = KERN_LETTERS + KERN_MARKS
        profiles = {c: self.profile(c) for c in chars}
        advances = {c: self.metrics[name(c)] for c in chars}

        def neutral(char):
            if char.isalpha():
                return 'H' if char.isupper() else 'n'
            return char

        def measure(left, right, heights):
            gaps = [advances[left] - profiles[left][y][1] + profiles[right][y][0] for y in heights]
            return sum(min(g, KERN_DEPTH) for g in gaps) / len(gaps)

        values = {}
        for left in chars:
            for right in chars:
                if not (left.isalpha() or right.isalpha()):
                    continue
                pl, pr = profiles[left], profiles[right]
                common = [y for y in pl if y in pr]
                if not common:
                    continue
                closest = min(advances[left] - pl[y][1] + pr[y][0] for y in common)
                odd_left = left in IRREGULAR_RIGHT or (left in PUNCTUATION_ONLY_RIGHT and right in '.,')
                odd_right = right in IRREGULAR_LEFT
                strength = LOWERCASE_STRENGTH if left.islower() and right.islower() else KERN_STRENGTH
                value = 0
                nl = neutral(left) if odd_left else left
                nr = neutral(right) if odd_right else right
                if (nl, nr) != (left, right):
                    heights = [y for y in common if y in profiles[nl] and y in profiles[nr]]
                    if heights:
                        value = (measure(nl, nr, heights) - measure(left, right, heights)) * strength
                if closest + value < KERN_MIN_GAP:
                    value = KERN_MIN_GAP - closest
                value = max(-170, min(80, value)) * self.config['kern']
                value = round(value / 5) * 5
                if abs(value) >= 10:
                    values[(left, right)] = value
        self.kern_pairs = values
        # Accented letters kern like their base letter through glyph classes.
        members = {c: [name(c)] for c in chars}
        for char in ACCENTED:
            base = unicodedata.normalize('NFD', char)[0]
            members[base].append(name(char))
        used_left = sorted({l for l, _ in values})
        used_right = sorted({r for _, r in values})
        lines = [f'@kL{ord(c):04X} = [{" ".join(members[c])}];' for c in used_left]
        lines += [f'@kR{ord(c):04X} = [{" ".join(members[c])}];' for c in used_right]
        lines += [f'pos @kL{ord(l):04X} @kR{ord(r):04X} {v};' for (l, r), v in sorted(values.items())]
        return 'feature kern {\n' + '\n'.join(lines) + '\n} kern;'

    def build_features(self):
        features = ['languagesystem DFLT dflt;', 'languagesystem latn dflt;']
        carets = []
        if self.mono:
            # Conservatively treat adjacent ASCII operator symbols as one run.
            # Context guards prevent partial replacements inside unsupported runs.
            operator_symbols = '!%&*+-./:<=>?^|~'
            rules = ['@operator = [' + ' '.join(name(c) for c in operator_symbols) + '];']
            for op in OPERATORS:
                lig = 'lig_' + '_'.join(f'{ord(c):04X}' for c in op)
                width = len(op) * MONO_CELL
                self.add(lig, geometry(operator_items(self.kit, op, width), self.kit), width)
                marked = ' '.join(name(c) + "'" for c in op)
                rules.extend([
                    f'lookup contextual_{lig} {{',
                    f'  ignore sub @operator {marked};',
                    f'  ignore sub {marked} @operator;',
                    f'  sub {marked} by {lig};',
                    f'}} contextual_{lig};',
                ])
                carets.append(f'LigatureCaretByPos {lig} {" ".join(str(MONO_CELL * i) for i in range(1, len(op)))};')
            features.append('feature calt {\n' + '\n'.join(rules) + '\n} calt;')
        else:
            rules = []
            f_shape, f_advance = self.shapes[name('f')], self.metrics[name('f')]
            f_raw = geometry(self.drawings['f']['items'], self.kit)
            f_dx = f_shape.bounds[0] - f_raw.bounds[0]
            for pair in ('fi', 'fl'):
                second_shape, second_dx = self.undotted(pair[1])
                second_advance = self.metrics[name(pair[1])]
                stem = [item for item in self.drawings[pair[1]]['items'] if not isinstance(item, Dot)][0]
                stem_x = stem.points[0][0] + second_dx + f_advance
                # The f crossbar runs on into the following stem to join the pair.
                bar_y = self.xh - self.kit.hh
                bar = geometry([Stroke([(f_shape.bounds[2] - 60, bar_y), (stem_x, bar_y)])], self.kit)
                shape = unary_union([f_shape, translate(second_shape, f_advance), bar])
                lig = 'lig_' + pair
                self.add(lig, shape, f_advance + second_advance)
                rules.append(f'sub {name("f")} {name(pair[1])} by {lig};')
                carets.append(f'LigatureCaretByPos {lig} {f_advance};')
            features.append('feature liga {\n' + '\n'.join(rules) + '\n} liga;')
            features.append(self.kerning())
            if self.style == 'Text':
                features.append(f'feature zero {{\nsub {name("0")} by zero.slash;\n}} zero;')
        features.append('table GDEF {\n' + '\n'.join(carets) + '\n} GDEF;')
        return features

    def build(self):
        notdef = [Stroke([(90, 0), (90, 700), (470, 700), (470, 0)], weight=.7), Stroke([(470, 0), (90, 0)], weight=.7),
                  Stroke([(90, 0), (470, 700)], weight=.7)]
        self.add('.notdef', geometry(notdef, self.kit), MONO_CELL if self.mono else 560)
        self.build_base()
        self.build_marks()
        features = self.build_features()
        fb = FontBuilder(1000, isTTF=True)
        fb.setupGlyphOrder(list(self.glyphs))
        fb.setupCharacterMap(self.cmap)
        fb.setupGlyf(self.glyphs)
        # Use actual outline bounds for TrueType left-side bearings.
        fb.setupHorizontalMetrics({g: (round(self.metrics[g]), getattr(glyph, 'xMin', 0)) for g, glyph in self.glyphs.items()})
        fb.setupHorizontalHeader(ascent=1020, descent=-280, lineGap=0)
        family = f'Santi020k {self.style}'
        regular = self.weight == 'Regular'
        names = {
            'familyName': family if regular else f'{family} {self.weight}',
            'styleName': 'Regular',
            'uniqueFontIdentifier': f'Santi020k:{self.style}-{self.weight}:{VERSION}',
            'fullName': f'{family} {self.weight}',
            'psName': f'Santi020k{self.style}-{self.weight}',
            'version': 'Version 0.400',
            'copyright': 'Copyright 2026 Santiago Molina. Original prototype drawings.',
            'manufacturer': 'Santiago Molina', 'designer': 'Santiago Molina', 'vendorURL': 'https://santi020k.com',
            'description': 'Original geometric type prototype with flat terminals. Upright only. Not yet production qualified.',
            'licenseDescription': 'MIT License. See LICENSE in the distribution.',
        }
        if not regular:
            names.update({'typographicFamily': family, 'typographicSubfamily': self.weight})
        fb.setupNameTable(names)
        fb.setupOS2(version=4, fsType=0, sTypoAscender=1020, sTypoDescender=-280, sTypoLineGap=0, usWinAscent=1020,
                    usWinDescent=280, sxHeight=self.xh, sCapHeight=CAP, usWeightClass=self.master['class'],
                    fsSelection=0xC0 if regular else 0x80)
        fb.setupPost(isFixedPitch=int(self.mono))
        fb.setupMaxp()
        addOpenTypeFeaturesFromString(fb.font, '\n'.join(features))
        fb.font['head'].fontRevision = 0.4
        fb.font['head'].macStyle = 0
        fb.font['head'].created = fb.font['head'].modified = EPOCH
        fb.font.recalcTimestamp = False
        stem = f'Santi020k{self.style}-{self.weight}'
        raw = io.BytesIO()
        fb.save(raw)
        # Autohint for crisper small sizes on Windows; outlines are unchanged.
        hinted = ttfautohint.ttfautohint(in_buffer=raw.getvalue(), no_info=True, hint_composites=True)
        font = TTFont(io.BytesIO(hinted), recalcTimestamp=False)
        # ttfautohint stamps the current time; restore the fixed build timestamp.
        font['head'].created = font['head'].modified = EPOCH
        font.save(OUT / f'{stem}.ttf')
        font.flavor = 'woff2'
        font.save(OUT / f'{stem}.woff2')
        (ROOT / 'sources' / f'{self.style.lower()}-{self.weight.lower()}.fea').write_text('\n'.join(features) + '\n')
        ligatures = list(OPERATORS) if self.mono else ['fi', 'fl']
        return {'family': family, 'style': self.weight, 'weight': self.master['class'], 'glyphs': len(self.glyphs),
                'codepoints': len(self.cmap), 'ligatures': ligatures}


def main():
    OUT.mkdir(exist_ok=True)
    styles = [Builder(style, weight).build() for style, config in STYLES.items() for weight in config['weights']]
    glyphs.use_metrics(STYLES['Display']['xh'])
    report = {'version': VERSION, 'stage': 'prototype', 'styles': styles}
    report['sha256'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(OUT.iterdir()) if p.suffix in ('.ttf', '.woff2')}
    (ROOT / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({k: v for k, v in report.items() if k != 'sha256'}, indent=1)[:600])


if __name__ == '__main__':
    main()
