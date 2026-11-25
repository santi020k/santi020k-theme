"""Original Santi020k type-family drawings, authored for this project.

Revision 0.4 is a wide, circular geometric sans with flat-cut terminals,
a two-storey a, a one-storey g, and three Santi020k identity details: a
slashed zero, an l with a tail, and a flagged 1. It takes its overall
direction from geometric sans families such as Montserrat and Poppins, but
every outline here is drawn from these parameters; none is traced or copied.

Drawings are parametric. ``drawings(kit, mono=False)`` returns a dictionary
of glyph entries built for one master. The kit knows the vertical stem
weight (sv), the horizontal weight (sh), and a width factor, so each helper
takes *ink* positions (outer edges of strokes) and computes the centerline
that lands the ink there for that weight. Vertical metrics are therefore
exact in every weight: baseline 0, x-height 525 (Display) or 545 (Text and
Mono, for small sizes), cap height 700, ascender 745, descender -200, with
8-10 units of overshoot on round forms.

Each entry is a dictionary:
    items: Stroke and Dot instances
    space: (left, right) spacing classes or explicit Text units
"""

from math import atan2, copysign, cos, hypot, pi, sin

XH, CAP, ASC, DESC = 525, 700, 745, -200


def use_metrics(x_height):
    """Set the x-height for the next drawings() call (optical sizes differ)."""
    global XH
    XH = x_height
OV, OVC = 8, 10  # round overshoot for lowercase and capitals
AXIS = 320  # shared math axis for operators
DOT = 1.36  # dot diameter relative to the vertical stem
ROUNDNESS = 2.0  # 2.0 is a true ellipse: the circular geometric voice


class Stroke:
    """A centerline expanded with an elliptical nib and flat (cut) ends.

    taper: (start factor, start length, end factor, end length); factors
           below 1 thin the stroke where it meets a stem, lengths are
           fractions of the path.
    clip:  optional (x0, y0, x1, y1) box; None on a side leaves it open.
    weight: multiplier for the nib, for heavier punctuation strokes.
    """

    def __init__(self, points, taper=None, clip=None, weight=1.0, closed=False):
        self.points, self.taper, self.clip = points, taper, clip
        self.weight, self.closed = weight, closed


class Dot:
    def __init__(self, x, y, size=1.0):
        self.x, self.y, self.size = x, y, size


def cubic(start, control1, control2, end, steps=32):
    points = []
    for index in range(steps + 1):
        t = index / steps
        s = 1 - t
        points.append(tuple(
            s**3 * start[axis] + 3 * s**2 * t * control1[axis]
            + 3 * s * t**2 * control2[axis] + t**3 * end[axis]
            for axis in (0, 1)))
    return points


def join(*paths):
    result = list(paths[0])
    for path in paths[1:]:
        result.extend(path[1:] if hypot(path[0][0] - result[-1][0], path[0][1] - result[-1][1]) < 1e-6 else path)
    return result


def ellipse_points(cx, cy, rx, ry, a0, a1, n=ROUNDNESS):
    steps = max(12, round(abs(a1 - a0) / 2.5))
    points = []
    for index in range(steps + 1):
        angle = (a0 + (a1 - a0) * index / steps) * pi / 180
        c, s = cos(angle), sin(angle)
        points.append((cx + rx * copysign(abs(c) ** (2 / n), c), cy + ry * copysign(abs(s) ** (2 / n), s)))
    return points


class Kit:
    """Weight-aware drawing helpers. All x arguments are design units scaled by xw."""

    def __init__(self, sv, sh, xw=1.0):
        self.sv, self.sh, self.xw = sv, sh, xw
        self.hv, self.hh = sv / 2, sh / 2
        self.dot_r = DOT * sv / 2

    def X(self, x):
        return x * self.xw

    def P(self, x, y):
        return (self.X(x), y)

    # Straight strokes -------------------------------------------------------
    def stem(self, x, y0, y1, **kw):
        """Vertical stem whose left ink edge is at x."""
        c = self.X(x) + self.hv
        return Stroke([(c, y0), (c, y1)], **kw)

    def stem_r(self, x, y0, y1, **kw):
        """Vertical stem whose right ink edge is at x."""
        c = self.X(x) - self.hv
        return Stroke([(c, y0), (c, y1)], **kw)

    def stem_c(self, x, y0, y1, **kw):
        c = self.X(x)
        return Stroke([(c, y0), (c, y1)], **kw)

    def bar(self, x0, x1, y, **kw):
        """Horizontal bar with ink from x0 to x1, centred on y."""
        return Stroke([(self.X(x0), y), (self.X(x1), y)], **kw)

    def top(self, x0, x1, y, **kw):
        return self.bar(x0, x1, y - self.hh, **kw)

    def base(self, x0, x1, y=0, **kw):
        return self.bar(x0, x1, y + self.hh, **kw)

    def half_width(self, p0, p1, weight=1.0):
        """Horizontal half-width of a stroke running from p0 to p1."""
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]
        length = hypot(dx, dy)
        nx, ny = -dy / length, dx / length
        a, b = self.hv * weight, self.hh * weight
        support = hypot(a * nx, b * ny)
        return support / max(abs(dy) / length, 1e-6)

    def diag(self, p0, p1, ext=(0, 0), **kw):
        """Straight stroke between centerline points (design x), extended past either end."""
        (x0, y0), (x1, y1) = self.P(*p0), self.P(*p1)
        length = hypot(x1 - x0, y1 - y0)
        ux, uy = (x1 - x0) / length, (y1 - y0) / length
        return Stroke([(x0 - ux * ext[0], y0 - uy * ext[0]), (x1 + ux * ext[1], y1 + uy * ext[1])], **kw)

    def leg(self, outer, y_outer, inner, y_inner, side, ext=(60, 60), **kw):
        """Diagonal whose outer ink edge is at x=outer on y=y_outer, ending at a centerline point."""
        guess = (self.X(outer), y_outer), (self.X(inner), y_inner)
        offset = self.half_width(*guess, kw.get('weight', 1.0)) / self.xw
        start = outer + offset if side == 'left' else outer - offset
        return self.diag((start, y_outer), (inner, y_inner), ext, **kw)

    def offset_x(self, p0, p1, side):
        """Design-unit offset from an outer ink edge to the centerline for a diagonal."""
        return self.half_width(self.P(*p0), self.P(*p1)) / self.xw * (1 if side == 'left' else -1)

    # Round strokes ----------------------------------------------------------
    def frame(self, x0, x1, y0, y1):
        """Centerline ellipse (cx, cy, rx, ry) whose ink fills the given box."""
        X0, X1 = self.X(x0), self.X(x1)
        return (X0 + X1) / 2, (y0 + y1) / 2, (X1 - X0) / 2 - self.hv, (y1 - y0) / 2 - self.hh

    def arc_points(self, x0, x1, y0, y1, a0=0, a1=360):
        return ellipse_points(*self.frame(x0, x1, y0, y1), a0, a1)

    def arc(self, x0, x1, y0, y1, a0=0, a1=360, **kw):
        closed = abs(abs(a1 - a0) - 360) < 1e-9
        points = self.arc_points(x0, x1, y0, y1, a0, a1)
        return Stroke(points[:-1] if closed else points, closed=closed, **kw)

    def at(self, x0, x1, y0, y1, angle):
        return ellipse_points(*self.frame(x0, x1, y0, y1), angle, angle)[0]

    def curve(self, *segments, **kw):
        points = []
        for start, c1, c2, end in segments:
            sampled = cubic(self.P(*start), self.P(*c1), self.P(*c2), self.P(*end))
            points.extend(sampled if not points else sampled[1:])
        return Stroke(points, **kw)

    def path(self, *parts, **kw):
        """Join point lists that are already in final coordinates into one stroke."""
        return Stroke(join(*parts), **kw)

    def dot(self, x, y, size=1.0):
        return Dot(self.X(x), y, size)


def ellipse_tangent(frame, angle):
    """Unit tangent (direction of increasing angle) on a centerline ellipse."""
    cx, cy, rx, ry = frame
    a = angle * pi / 180
    dx, dy = -rx * sin(a), ry * cos(a)
    length = hypot(dx, dy)
    return dx / length, dy / length


def point_on(frame, angle):
    return ellipse_points(*frame, angle, angle)[0]


def tangent_to_point(frame, target, lo, hi):
    """Angle in [lo, hi] whose tangent line passes through target (true ellipse)."""
    best, best_err = lo, 1e9
    steps = 720
    for i in range(steps + 1):
        angle = lo + (hi - lo) * i / steps
        px, py = point_on(frame, angle)
        tx, ty = ellipse_tangent(frame, angle)
        err = abs((target[0] - px) * ty - (target[1] - py) * tx)
        if err < best_err:
            best, best_err = angle, err
    return best


def common_tangent(f1, range1, f2, range2):
    """Angles on two ellipses joined by a straight line tangent to both."""
    best, best_err = (range1[0], range2[0]), 1e9
    for i in range(121):
        a1 = range1[0] + (range1[1] - range1[0]) * i / 120
        p1 = point_on(f1, a1)
        t1 = ellipse_tangent(f1, a1)
        a2 = tangent_to_point(f2, p1, *range2)
        p2 = point_on(f2, a2)
        length = hypot(p2[0] - p1[0], p2[1] - p1[1]) or 1
        err = abs((p2[0] - p1[0]) / length * t1[1] - (p2[1] - p1[1]) / length * t1[0])
        if err < best_err:
            best, best_err = (a1, a2), err
    return best


JOIN = (0.5, 0.28, 1, 0)  # thin an arch where it leaves a stem
BOTH = (0.45, 0.18, 0.45, 0.18)  # thin a bowl at both joins
END = (1, 0, 0.5, 0.28)  # thin a bowl where it arrives at a stem


# Capitals ---------------------------------------------------------------------
def cap_A(k, w=700):
    apex = (w / 2, CAP)
    left = k.leg(0, 0, *apex, 'left', clip=(None, 0, None, CAP))
    right = k.leg(w, 0, *apex, 'right', clip=(None, 0, None, CAP))
    y = 225
    lx = left.points[0][0] + (left.points[1][0] - left.points[0][0]) * (y - left.points[0][1]) / (left.points[1][1] - left.points[0][1])
    rx = right.points[0][0] + (right.points[1][0] - right.points[0][0]) * (y - right.points[0][1]) / (right.points[1][1] - right.points[0][1])
    return [left, right, Stroke([(lx, y), (rx, y)])]


def cap_B(k, w=560):
    mid = 372
    upper, lower = (CAP - mid + k.hh) / 2, (mid + k.hh) / 2
    xu, xl = w - 30 - upper, w - lower
    return [
        k.stem(0, 0, CAP),
        k.path([k.P(0, CAP - k.hh)], k.arc_points(2 * xu - (w - 30), w - 30, mid - k.hh, CAP, 90, -90), [k.P(0, mid)]),
        k.path([k.P(0, mid)], k.arc_points(2 * xl - w, w, 0, mid + k.hh, 90, -90), [k.P(0, k.hh)]),
    ]


def cap_C(k, w=720):
    return [k.arc(0, w, -OVC, CAP + OVC, 45, 315)]


def cap_D(k, w=650):
    xd = w - CAP / 2
    return [k.stem(0, 0, CAP), k.path([k.P(0, CAP - k.hh)], k.arc_points(2 * xd - w, w, 0, CAP, 90, -90), [k.P(0, k.hh)])]


def cap_E(k, w=480):
    return [k.stem(0, 0, CAP), k.top(0, w, CAP), k.bar(0, w - 28, 352), k.base(0, w + 8)]


def cap_F(k, w=460):
    return [k.stem(0, 0, CAP), k.top(0, w, CAP), k.bar(0, w - 28, 340)]


def cap_G(k, w=720):
    cx, cy, rx, ry = k.frame(0, w, -OVC, CAP + OVC)
    return [k.arc(0, w, -OVC, CAP + OVC, 42, 360), Stroke([(k.X(w * 0.54), cy - k.hh), (k.X(w), cy - k.hh)])]


def cap_H(k, w=560):
    return [k.stem(0, 0, CAP), k.stem_r(w, 0, CAP), k.bar(0, w, 350)]


def cap_I(k):
    return [k.stem(0, 0, CAP)]


def cap_J(k, w=440):
    cy = -OVC + 235
    return [k.path([(k.X(w) - k.hv, CAP)], k.arc_points(0, w, -OVC, 2 * cy + OVC, 0, -162))]


def cap_K(k, w=560):
    arm = k.leg(w, CAP, 0 + k.hv / k.xw, 235, 'right', ext=(60, 0), clip=(None, None, None, CAP))
    (ax0, ay0), (ax1, ay1) = arm.points
    t = (400 - ay0) / (ay1 - ay0)
    start = ((ax0 + (ax1 - ax0) * t) / k.xw, 400)
    leg = k.leg(w, 0, *start, 'right', ext=(60, 0), clip=(None, 0, None, None))
    leg.points.reverse()
    return [k.stem(0, 0, CAP), arm, leg]


def cap_L(k, w=450):
    return [k.stem(0, 0, CAP), k.base(0, w)]


def cap_M(k, w=740, vertex=0):
    mid = k.X(w / 2)
    left = (0, 0, mid if vertex else w * k.xw, CAP)
    right = (mid if vertex else 0, 0, w * k.xw, CAP)
    return [k.stem(0, 0, CAP), k.stem_r(w, 0, CAP),
            k.diag((k.hv / k.xw, CAP), (w / 2, vertex), (80, 60), clip=left),
            k.diag((w - k.hv / k.xw, CAP), (w / 2, vertex), (80, 60), clip=right)]


def cap_N(k, w=600):
    return [k.stem(0, 0, CAP), k.stem_r(w, 0, CAP),
            k.diag((k.hv / k.xw, CAP), (w - k.hv / k.xw, 0), (80, 80), clip=(0, 0, w * k.xw, CAP))]


def cap_O(k, w=720):
    return [k.arc(0, w, -OVC, CAP + OVC)]


def bowl_P(k, w, mid):
    radius = (CAP - mid + k.hh) / 2
    xp = w - radius
    return k.path([k.P(0, CAP - k.hh)], k.arc_points(2 * xp - w, w, mid - k.hh, CAP, 90, -90), [k.P(0, mid)])


def cap_P(k, w=540):
    return [k.stem(0, 0, CAP), bowl_P(k, w, 330)]


def cap_Q(k, w=720):
    return [k.arc(0, w, -OVC, CAP + OVC), k.diag((w * 0.6, 150), (w * 0.9, -125))]


def cap_R(k, w=560):
    return [k.stem(0, 0, CAP), bowl_P(k, w - 22, 330),
            k.leg(w, 0, (w - 22) * 0.5, 330, 'right', ext=(70, 0), clip=(None, 0, None, None))]


def s_curve(k, w, top, bottom, mid, terminals=(0.84, 0.16)):
    """An S spine with flat-cut terminals inside an ink box (0..w, bottom..top)."""
    xl, xr = k.hv / k.xw, w - k.hv / k.xw
    yt, yb = top - k.hh, bottom + k.hh
    height = top - bottom
    upper = bottom + height * terminals[0]
    lower = bottom + height * terminals[1]
    return k.curve(
        ((xr - 0.02 * w, upper), (xr - 0.1 * w, yt - 0.02 * height), (0.68 * w, yt), (0.5 * w, yt)),
        ((0.5 * w, yt), (0.22 * w, yt), (xl, yt - 0.12 * height), (xl, mid + 0.22 * height)),
        ((xl, mid + 0.22 * height), (xl, mid + 0.07 * height), (0.22 * w, mid + 0.035 * height), (0.5 * w, mid)),
        ((0.5 * w, mid), (0.8 * w, mid - 0.04 * height), (xr, mid - 0.09 * height), (xr, mid - 0.24 * height)),
        ((xr, mid - 0.24 * height), (xr, yb + 0.12 * height), (0.76 * w, yb), (0.5 * w, yb)),
        ((0.5 * w, yb), (0.28 * w, yb), (0.08 * w, yb + 0.03 * height), (0.02 * w + xl * 0.2, lower)))


def cap_S(k, w=520):
    return [s_curve(k, w, CAP + OVC, -OVC, 362)]


def cap_T(k, w=580):
    return [k.top(0, w, CAP), k.stem_c(w / 2, 0, CAP)]


def cap_U(k, w=590):
    cy = -OVC + 290
    return [k.path([(k.X(0) + k.hv, CAP)], k.arc_points(0, w, -OVC, 2 * cy + OVC, 180, 360), [(k.X(w) - k.hv, CAP)])]


def cap_V(k, w=700):
    clip = (None, 0, None, CAP)
    return [k.leg(0, CAP, w / 2, 0, 'left', clip=clip), k.leg(w, CAP, w / 2, 0, 'right', clip=clip)]


def cap_W(k, w=1000, apex=CAP, top=CAP):
    clip = (None, 0, None, top)
    mid = k.X(w / 2)
    inner_left = clip if apex >= top else (None, 0, mid, top)
    inner_right = clip if apex >= top else (mid, 0, None, top)
    v1, v2 = (w * 0.25, 0), (w * 0.75, 0)
    return [k.leg(0, top, *v1, 'left', clip=clip), k.diag((w / 2, apex), v1, (60, 60), clip=inner_left),
            k.diag((w / 2, apex), v2, (60, 60), clip=inner_right), k.leg(w, top, *v2, 'right', clip=clip)]


def cap_X(k, w=640):
    clip = (0, 0, w * k.xw, CAP)
    ol = k.offset_x((0, CAP), (w, 0), 'left')
    return [k.diag((ol, CAP), (w - ol, 0), (80, 80), clip=clip), k.diag((w - ol, CAP), (ol, 0), (80, 80), clip=clip)]


def cap_Y(k, w=640):
    junction = (w / 2, 320)
    clip = (None, None, None, CAP)
    return [k.leg(0, CAP, *junction, 'left', ext=(60, 0), clip=clip), k.leg(w, CAP, *junction, 'right', ext=(60, 0), clip=clip),
            k.stem_c(w / 2, 0, 330)]


def cap_Z(k, w=560):
    ol = k.offset_x((w, CAP), (0, 0), 'left')
    return [k.top(0, w, CAP), k.base(0, w), k.diag((w - ol, CAP), (ol, 0), (90, 90), clip=(0, 0, w * k.xw, CAP))]


# Lowercase --------------------------------------------------------------------
ARCH = 245  # x-height arch ink radius (vertical)


def arch(k, x0, x1, top=None, radius=ARCH, a1=0, taper=JOIN, down=True):
    top = XH + OV if top is None else top
    points = k.arc_points(x0, x1, top - 2 * radius, top, 180, a1)
    if down and a1 == 0:
        points = join(points, [(points[-1][0], 0)])
    return Stroke(points, taper=taper)


def lc_o(k, w=540):
    return [k.arc(0, w, -OV, XH + OV)]


def lc_n(k, w=470, height=None):
    height = XH if height is None else height
    return [k.stem(0, 0, height), arch(k, 0, w)]


def lc_m(k, w=760):
    half = k.hv / k.xw
    return [k.stem(0, 0, XH), arch(k, 0, w / 2 + half, radius=ARCH - 5), arch(k, w / 2 - half, w, radius=ARCH - 5)]


def lc_u(k, w=470):
    points = join([(k.X(0) + k.hv, XH)], k.arc_points(0, w, -OV, -OV + 2 * ARCH, 180, 360))
    return [Stroke(points, taper=END), k.stem_r(w, 0, XH)]


def lc_r(k, w=270):
    return [k.stem(0, 0, XH), arch(k, 0, w * 1.6, a1=58, down=False)]


def lc_a(k, w=450, bowl_top=None):
    bowl_top = round(XH * 0.6) if bowl_top is None else bowl_top
    """Two-storey a: a hooked stem and a flat-topped bowl that meets it squarely."""
    stem_c = k.X(w) - k.hv
    hook = join(k.arc_points(w * 0.03, w, XH + OV - 440, XH + OV, 152, 0), [(stem_c, 0)])
    box = (0, w, -OV, bowl_top)
    cx, cy, rx, ry = k.frame(*box)
    bowl = join([(stem_c, cy + ry), (cx, cy + ry)], k.arc_points(*box, 90, 346))
    return [Stroke(hook), Stroke(bowl, taper=END)]

def lc_b(k, w=540, stem=(0, ASC)):
    return [k.stem(0, *stem), k.arc(0, w, -OV, XH + OV, 163, -163, taper=BOTH)]


def lc_d(k, w=540, stem=(0, ASC)):
    return [k.stem_r(w, *stem), k.arc(0, w, -OV, XH + OV, 17, 343, taper=BOTH)]


def lc_g(k, w=540):
    hook_box = (w * 0.1, w, DESC - OV, DESC - OV + 370)
    cx, cy, rx, ry = k.frame(*hook_box)
    tail = join([(k.X(w) - k.hv, XH)], k.arc_points(*hook_box, 0, -142))
    return [Stroke(tail), k.arc(0, w, -OV, XH + OV, 17, 343, taper=BOTH)]

def lc_c(k, w=540):
    return [k.arc(0, w, -OV, XH + OV, 48, 312)]


def lc_e(k, w=540):
    cx, cy, rx, ry = k.frame(0, w, -OV, XH + OV)
    return [Stroke([(k.X(0), cy), (k.X(w), cy)]), k.arc(0, w, -OV, XH + OV, 0, 318)]


def lc_f(k, w=330, stem_x=55):
    radius = 150
    hook = join([(k.X(stem_x) + k.hv, 0)],
                k.arc_points(stem_x, stem_x + 2 * radius, ASC - 2 * radius, ASC, 180, 90),
                [(k.X(w), ASC - k.hh)])
    return [Stroke(hook), k.top(0, w - 30, XH)]


def lc_t(k, w=330, stem_x=55):
    radius = 140
    tail = join([(k.X(stem_x) + k.hv, 655)],
                k.arc_points(stem_x, stem_x + 2 * radius, -OV, -OV + 2 * radius, 180, 270),
                [(k.X(w), -OV + k.hh)])
    return [Stroke(tail), k.top(0, w - 10, XH)]


def lc_i(k):
    return [k.stem(0, 0, XH), k.dot(k.hv / k.xw, ASC - k.dot_r)]


def lc_j(k, x=110):
    sc = x + k.hv / k.xw
    radius = 150
    hook = join([(k.X(x) + k.hv, XH)], k.arc_points(x + k.sv / k.xw - 2 * radius, x + k.sv / k.xw, DESC, DESC + 2 * radius, 0, -90),
                [(k.X(-35), DESC + k.hh)])
    return [Stroke(hook), k.dot(sc, ASC - k.dot_r)]


def lc_k(k, w=460):
    arm = k.leg(w, XH, k.hv / k.xw, 150, 'right', ext=(60, 0), clip=(None, None, None, XH))
    (ax0, ay0), (ax1, ay1) = arm.points
    t = (290 - ay0) / (ay1 - ay0)
    start = ((ax0 + (ax1 - ax0) * t) / k.xw, 290)
    leg = k.leg(w, 0, *start, 'right', ext=(60, 0), clip=(None, 0, None, None))
    return [k.stem(0, 0, ASC), arm, leg]


def lc_l(k, w=205):
    radius = 135
    tail = join([(k.X(0) + k.hv, ASC)], k.arc_points(0, 2 * radius, -OV, -OV + 2 * radius, 180, 270), [(k.X(w), -OV + k.hh)])
    return [Stroke(tail)]


def lc_v(k, w=520):
    clip = (None, 0, None, XH)
    return [k.leg(0, XH, w / 2, 0, 'left', clip=clip), k.leg(w, XH, w / 2, 0, 'right', clip=clip)]


def lc_w(k, w=780, apex=None):
    apex = XH if apex is None else apex
    return cap_W(k, w, apex, top=XH)


def lc_x(k, w=490):
    clip = (0, 0, w * k.xw, XH)
    ol = k.offset_x((0, XH), (w, 0), 'left')
    return [k.diag((ol, XH), (w - ol, 0), (80, 80), clip=clip), k.diag((w - ol, XH), (ol, 0), (80, 80), clip=clip)]


def lc_y(k, w=520):
    right = k.leg(w, XH, w / 2, 0, 'right', ext=(60, 0))
    (x0, y0), (x1, y1) = right.points
    slope = (x1 - x0) / (y1 - y0)
    right.points[1] = (x0 + slope * (DESC - 60 - y0), DESC - 60)
    right.clip = (None, DESC, None, XH)
    junction = (x0 + slope * (0 - y0)) / k.xw
    return [k.leg(0, XH, junction, 30, 'left', ext=(60, 0), clip=(None, None, None, XH)), right]


def lc_z(k, w=430):
    ol = k.offset_x((w, XH), (0, 0), 'left')
    return [k.top(0, w, XH), k.base(0, w), k.diag((w - ol, XH), (ol, 0), (90, 90), clip=(0, 0, w * k.xw, XH))]


def lc_s(k, w=430):
    return [s_curve(k, w, XH + OV, -OV, XH * 0.518, (0.82, 0.18))]


# Figures ----------------------------------------------------------------------
def fig_0(k, w=540, slash=False):
    items = [k.arc(0, w, -OVC, CAP + OVC)]
    if slash:
        # Fit the slash inside the counter so it never touches the ring.
        cx, cy, rx, ry = k.frame(0, w, -OVC, CAP + OVC)
        ix, iy = (rx - k.hv) * 0.5, (ry - k.hh) * 0.6
        items.append(Stroke([(cx - ix, cy - iy), (cx + ix, cy + iy)]))
    return items


def fig_1(k, w=300, base=None):
    stem_c = w - k.hv / k.xw
    items = [k.stem_r(w, 0, CAP), k.diag((stem_c, CAP - k.hh * 0.4), (0.06 * w, CAP - 175), (0, 0), clip=(None, None, None, CAP))]
    if base:
        items.append(k.base(*base))
    return items


def fig_2(k, w=500):
    """A round shoulder that runs tangentially into a straight diagonal."""
    box = (0, w, CAP + OVC - 430, CAP + OVC)
    frame = k.frame(*box)
    target = (k.X(0) + k.hv * 1.25, k.hh)
    for _ in range(2):
        end = tangent_to_point(frame, target, -60, 10)
        p = point_on(frame, end)
        target = (k.X(0) + k.half_width(p, target), k.hh)
    p = point_on(frame, end)
    dx, dy = target[0] - p[0], target[1] - p[1]
    length = hypot(dx, dy)
    beyond = (target[0] + dx / length * 80, target[1] + dy / length * 80)
    return [k.arc(*box, 158, end), Stroke([p, beyond], clip=(k.X(0), 0, None, None)), k.base(0, w + 10)]

def fig_3(k, w=500, mid=392):
    upper = k.arc_points(w * 0.08, w * 0.93, mid - k.hh, CAP + OVC, 152, -90)
    lower = k.arc_points(0, w, -OVC, mid + k.hh, 90, -154)
    waist = k.X(w * 0.34)
    return [Stroke(join(upper, [(waist, mid)])), Stroke(join([(waist, mid)], lower))]

def fig_4(k, w=540):
    stem_x = w * 0.74
    bar_y = 215
    clip = (0, bar_y - k.hh, None, CAP)
    return [k.stem_c(stem_x, 0, CAP), k.bar(0, w, bar_y),
            k.diag((stem_x, CAP + 20), (k.offset_x((stem_x, CAP), (0, bar_y), 'left'), bar_y - 30), (40, 40), clip=clip)]


def fig_5(k, w=500):
    box = (0, w, -OVC, 465)
    start = 156
    corner = point_on(k.frame(*box), start)
    x = corner[0] / k.xw - k.hv / k.xw
    # The stem runs a little past the corner so the bowl's cut end stays inside it.
    return [k.top(x, w - 6, CAP), k.stem(x, corner[1] - 40, CAP), k.arc(*box, start, -150)]

def fig_6(k, w=520):
    """A round bowl with a curved stem that leaves its left side tangentially."""
    box = (0, w, -OVC, 462)
    cx, cy, rx, ry = k.frame(*box)
    left = cx - rx
    top = CAP + OVC - k.hh
    big = (left + rx * 1.02, cy, rx * 1.02, top - cy)
    stem = ellipse_points(*big, 64, 180)
    return [k.arc(*box), Stroke(stem)]

def fig_7(k, w=500):
    ol = k.offset_x((w, CAP), (w * 0.28, 0), 'left')
    return [k.top(0, w, CAP), k.diag((w - ol, CAP), (w * 0.28, 0), (80, 40), clip=(0, 0, w * k.xw, CAP))]


def fig_8(k, w=520, mid=380):
    return [k.arc(0, w, -OVC, mid), k.arc(w * 0.06, w * 0.94, mid - k.sh, CAP + OVC)]


def rotated(items, cx, cy):
    result = []
    for item in items:
        if isinstance(item, Dot):
            result.append(Dot(2 * cx - item.x, 2 * cy - item.y, item.size))
        else:
            clip = None
            if item.clip is not None:
                x0, y0, x1, y1 = item.clip
                flip = lambda v, c: None if v is None else 2 * c - v
                clip = (flip(x1, cx), flip(y1, cy), flip(x0, cx), flip(y0, cy))
            result.append(Stroke([(2 * cx - x, 2 * cy - y) for x, y in item.points], item.taper,
                                 clip, item.weight, item.closed))
    return result


def fig_9(k, w=520):
    return rotated(fig_6(k, w), k.X(w) / 2, CAP / 2)


# Punctuation and symbols --------------------------------------------------------
def comma(k, x, top):
    """A slanted, flat-cut comma whose head starts at the given top."""
    weight = DOT * 1.02
    return k.diag((x + 22, top), (x - 34, top - 250), (30, 0), weight=weight, clip=(None, None, None, top),
                  taper=(1, 0, 0.42, 0.9))


def p_period(k):
    return [k.dot(k.dot_r / k.xw, k.dot_r)]


def p_comma(k):
    return [comma(k, k.dot_r / k.xw, 2 * k.dot_r)]


def p_colon(k):
    return [k.dot(k.dot_r / k.xw, k.dot_r), k.dot(k.dot_r / k.xw, XH - k.dot_r)]


def p_semicolon(k):
    return [k.dot(k.dot_r / k.xw, XH - k.dot_r), comma(k, k.dot_r / k.xw, 2 * k.dot_r)]


def p_exclamation(k):
    x = k.dot_r / k.xw
    return [k.stem_c(x, 215, CAP), k.dot(x, k.dot_r)]


def p_question(k, w=430):
    x = w * 0.45
    top = k.arc_points(0, w, CAP + OVC - 390, CAP + OVC, 165, -50)
    down = cubic(top[-1], (k.X(w * 0.56), top[-1][1] - 50), (k.X(x), 330), (k.X(x), 270))
    return [Stroke(join(top, down, [(k.X(x), 215)])), k.dot(x, k.dot_r)]


def quote_bar(k, x):
    return k.stem_c(x, 520, ASC)


def p_quotes(k, count):
    return [quote_bar(k, k.hv / k.xw + i * 150) for i in range(count)]


def curly(k, x, right=True):
    """Directional quote: a comma raised to the ascender (or turned for the opening mark)."""
    item = comma(k, x, ASC)
    if right:
        return item
    (x0, y0), (x1, y1) = item.points
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    dy = -48
    points = [(2 * cx - px, 2 * cy - py + dy) for px, py in item.points]
    return Stroke(points, taper=item.taper, clip=(None, 2 * cy - ASC + dy, None, None), weight=item.weight)


def p_hyphen(k, w=250):
    return [k.bar(0, w, 270)]


def p_plus(k, w=440):
    return [k.bar(0, w, AXIS), k.stem_c(w / 2, AXIS - w / 2, AXIS + w / 2)]


def p_equal(k, w=440):
    return [k.bar(0, w, AXIS + 95), k.bar(0, w, AXIS - 95)]


def chevron(k, w, height, y, point_left=True):
    tip = (k.hv / k.xw if point_left else w - k.hv / k.xw, y)
    far = w if point_left else 0
    clip = (0, None, w * k.xw, None)
    return [k.diag((far, y + height / 2), tip, (0, 80), clip=clip),
            k.diag((far, y - height / 2), tip, (0, 80), clip=clip)]


def p_less(k, w=420):
    return chevron(k, w, 420, AXIS, True)


def p_greater(k, w=420):
    return chevron(k, w, 420, AXIS, False)


def p_slash(k, w=380, backslash=False):
    clip = (None, -110, None, 810)
    ends = ((0, -110), (w, 810)) if not backslash else ((0, 810), (w, -110))
    ol = k.offset_x(*ends, 'left')
    return [k.diag((ends[0][0] + ol, ends[0][1]), (ends[1][0] - ol, ends[1][1]), (60, 60), clip=clip)]


def p_bar(k):
    return [k.stem(0, -150, 830)]


def p_underscore(k, w=500):
    return [k.bar(0, w, -150)]


def p_paren(k, right=False):
    half = 56
    rx = 100 / (1 - cos(half * pi / 180)) + k.hv
    ry = (490 - k.hh) / sin(half * pi / 180) + k.hh
    points = k.arc_points(0, 2 * rx / k.xw, 340 - ry, 340 + ry, 180 - half, 180 + half)
    if right:
        mirror = min(x for x, _ in points) + max(x for x, _ in points)
        points = [(mirror - x, y) for x, y in points]
    return [Stroke(points)]


def p_bracket(k, right=False, w=220):
    if right:
        return [k.stem_r(w, -150, 830), k.top(0, w, 830), k.base(0, w, -150)]
    return [k.stem(0, -150, 830), k.top(0, w, 830), k.base(0, w, -150)]


def p_brace(k, right=False, w=270):
    """Straight runs with small round corners and a pointed middle."""
    hv, hh = k.hv / k.xw, k.hh
    xm = w * 0.48
    r = 70
    top, bottom, mid = 830 - hh, -150 + hh, 340
    left = k.curve(
        ((w, top), (xm + r * 0.6, top), (xm, top - r * 0.4), (xm, top - r)),
        ((xm, top - r), (xm, top - 180), (xm, mid + 130), (xm, mid + 90)),
        ((xm, mid + 90), (xm, mid + 30), (xm - 40, mid), (hv, mid)),
        ((hv, mid), (xm - 40, mid), (xm, mid - 30), (xm, mid - 90)),
        ((xm, mid - 90), (xm, mid - 130), (xm, bottom + 180), (xm, bottom + r)),
        ((xm, bottom + r), (xm, bottom + r * 0.4), (xm + r * 0.6, bottom), (w, bottom)))
    if right:
        mirror = min(x for x, _ in left.points) + max(x for x, _ in left.points)
        left.points = [(mirror - x, y) for x, y in left.points]
    return [left]


def p_asterisk(k, size=380):
    cx, cy, r = size / 2, 560, size / 2
    items = []
    for angle in (90, 210, 330):
        a = angle * pi / 180
        items.append(k.diag((cx, cy), (cx + r * cos(a), cy + r * sin(a) * 0.95)))
    for angle in (90, 210, 330):
        a = (angle + 180) * pi / 180
        items.append(k.diag((cx, cy), (cx + r * cos(a), cy + r * sin(a) * 0.95)))
    return items


def p_hash(k, w=560):
    return [k.diag((w * 0.36, 690), (w * 0.24, 10)), k.diag((w * 0.78, 690), (w * 0.66, 10)),
            k.bar(w * 0.06, w, 460), k.bar(0, w * 0.94, 240)]


def p_percent(k, w=720):
    ring_w, ring_h = 300, 330
    return [k.arc(0, ring_w, CAP + OVC - ring_h, CAP + OVC), k.arc(w - ring_w, w, -OVC, ring_h - OVC),
            k.diag((w * 0.86, CAP), (w * 0.14, 0), (40, 40), clip=(None, 0, None, CAP))]

def p_ampersand(k, w=640):
    """Classic ampersand: lower bowl, tangent climb into a top loop, diagonal leg."""
    lower_box = (0, w * 0.7, -OVC, 425)
    upper_box = (w * 0.15, w * 0.64, 385, CAP + OVC)
    low, up = k.frame(*lower_box), k.frame(*upper_box)
    a_low, a_up = common_tangent(low, (115, 165), up, (-80, 10))
    leg_end = (k.X(w * 0.98), 0)
    a_left = tangent_to_point(up, leg_end, 170, 250)
    p_left = point_on(up, a_left)
    dx, dy = leg_end[0] - p_left[0], leg_end[1] - p_left[1]
    length = hypot(dx, dy)
    beyond = (leg_end[0] + dx / length * 80, leg_end[1] + dy / length * 80)
    # The lower bowl starts where it meets the leg, so its end hides inside the leg.
    def leg_distance(angle):
        px, py = point_on(low, angle)
        return abs((px - p_left[0]) * dy - (py - p_left[1]) * dx) / length
    a_start = min((leg_distance(a / 4), a / 4) for a in range(0, 320))[1] + 2
    p_low, p_up = point_on(low, a_low), point_on(up, a_up)
    climb = (p_up[0] - p_low[0], p_up[1] - p_low[1])
    reach = hypot(*climb)
    over = 14 / reach  # lines overlap the arcs slightly so no hairline notch shows
    return [Stroke(ellipse_points(*low, a_start, a_low - 360)),
            Stroke([(p_low[0] - climb[0] * over, p_low[1] - climb[1] * over),
                    (p_up[0] + climb[0] * over, p_up[1] + climb[1] * over)]),
            Stroke(ellipse_points(*up, a_up, a_left)),
            Stroke([(p_left[0] - dx / length * 14, p_left[1] - dy / length * 14), beyond], clip=(None, 0, None, None))]

def p_at(k, w=780):
    """Single-storey a inside an open ring that it flows into."""
    outer = (0, w, -160, CAP + 30)
    inner = (w * 0.25, w * 0.66, 140, 530)
    stem_c = k.X(w * 0.66) - k.hv
    ring = k.frame(*outer)
    right = ring[0] + ring[2]
    tail = join([(stem_c, 525)], [(stem_c, 250)],
                cubic((stem_c, 250), (stem_c, 70), (right, 95), (right, ring[1])),
                ellipse_points(*ring, 0, 305)[1:])
    return [k.arc(*inner), Stroke(tail)]

def p_dollar(k, w=520):
    return [s_curve(k, w, CAP + OVC, -OVC, 362), k.stem_c(w / 2, 600, 820), k.stem_c(w / 2, -120, 100)]


def p_caret(k, w=480):
    clip = (None, None, None, CAP)
    return [k.leg(0, 420, w / 2, CAP, 'left', ext=(0, 60), clip=clip), k.leg(w, 420, w / 2, CAP, 'right', ext=(0, 60), clip=clip)]


def p_grave(k):
    return [k.diag((0, 790), (110, 660))]


def p_tilde(k, w=460):
    return [k.curve(((0, AXIS - 30), (w * 0.12, AXIS + 70), (w * 0.3, AXIS + 75), (w * 0.5, AXIS + 5)),
                    ((w * 0.5, AXIS + 5), (w * 0.7, AXIS - 65), (w * 0.88, AXIS - 60), (w, AXIS + 40)))]


def p_dash(k, w):
    return [k.bar(0, w, 270)]


def p_ellipsis(k, gap=210):
    return [k.dot(k.dot_r / k.xw + i * gap, k.dot_r) for i in range(3)]


# Tables ---------------------------------------------------------------------------
H, O, A, N, R, V = 'H', 'O', 'A', 'n', 'o', 'v'
FIG = ('fig', 'fig')

PROPORTIONAL = {
    'A': (cap_A, (A, A)), 'B': (cap_B, (H, 52)), 'C': (cap_C, (O, 40)), 'D': (cap_D, (H, O)),
    'E': (cap_E, (H, 34)), 'F': (cap_F, (H, 26)), 'G': (cap_G, (O, 70)), 'H': (cap_H, (H, H)),
    'I': (cap_I, (H, H)), 'J': (cap_J, (24, H)), 'K': (cap_K, (H, A)), 'L': (cap_L, (H, 16)),
    'M': (cap_M, (H, H)), 'N': (cap_N, (H, H)), 'O': (cap_O, (O, O)), 'P': (cap_P, (H, 46)),
    'Q': (cap_Q, (O, O)), 'R': (cap_R, (H, A)), 'S': (cap_S, (44, 44)), 'T': (cap_T, (18, 18)),
    'U': (cap_U, (80, 80)), 'V': (cap_V, (A, A)), 'W': (cap_W, (A, A)), 'X': (cap_X, (12, 12)),
    'Y': (cap_Y, (A, A)), 'Z': (cap_Z, (30, 30)),
    'a': (lc_a, (40, N)), 'b': (lc_b, (N, R)), 'c': (lc_c, (R, 26)), 'd': (lc_d, (R, N)),
    'e': (lc_e, (R, 34)), 'f': (lc_f, (20, 0)), 'g': (lc_g, (R, N)), 'h': (lambda k, w=470: lc_n(k, w, height=ASC), (N, N)),
    'i': (lc_i, (N, N)), 'j': (lc_j, (-10, N)), 'k': (lc_k, (N, V)), 'l': (lc_l, (N, 10)),
    'm': (lc_m, (N, N)), 'n': (lc_n, (N, N)), 'o': (lc_o, (R, R)),
    'p': (lambda k, w=540: lc_b(k, w, stem=(DESC, XH)), (N, R)), 'q': (lambda k, w=540: lc_d(k, w, stem=(DESC, XH)), (R, N)),
    'r': (lc_r, (N, 10)), 's': (lc_s, (42, 42)), 't': (lc_t, (22, 14)), 'u': (lc_u, (N, N)),
    'v': (lc_v, (V, V)), 'w': (lc_w, (V, V)), 'x': (lc_x, (10, 10)), 'y': (lc_y, (V, V)), 'z': (lc_z, (28, 28)),
    '0': (fig_0, FIG), '1': (fig_1, FIG), '2': (fig_2, FIG), '3': (fig_3, FIG), '4': (fig_4, FIG),
    '5': (fig_5, FIG), '6': (fig_6, FIG), '7': (fig_7, FIG), '8': (fig_8, FIG), '9': (fig_9, FIG),
    ' ': (lambda k: [], ('space', 'space')),
    '!': (p_exclamation, (70, 70)), '"': (lambda k: p_quotes(k, 2), (60, 60)), '#': (p_hash, (30, 30)),
    '$': (p_dollar, (44, 44)), '%': (p_percent, (40, 40)), '&': (p_ampersand, (44, 30)),
    "'": (lambda k: p_quotes(k, 1), (60, 60)), '(': (p_paren, (70, 30)),
    ')': (lambda k: p_paren(k, True), (30, 70)), '*': (p_asterisk, (30, 30)), '+': (p_plus, (50, 50)),
    ',': (p_comma, (60, 60)), '-': (p_hyphen, (50, 50)), '.': (p_period, (64, 64)), '/': (p_slash, (16, 16)),
    ':': (p_colon, (64, 64)), ';': (p_semicolon, (60, 60)), '<': (p_less, (50, 50)), '=': (p_equal, (50, 50)),
    '>': (p_greater, (50, 50)), '?': (p_question, (30, 30)), '@': (p_at, (44, 44)),
    '[': (p_bracket, (80, 30)), '\\': (lambda k: p_slash(k, backslash=True), (16, 16)),
    ']': (lambda k: p_bracket(k, True), (30, 80)), '^': (p_caret, (30, 30)), '_': (p_underscore, (10, 10)),
    '`': (p_grave, (60, 60)), '{': (p_brace, (50, 30)), '|': (p_bar, (80, 80)),
    '}': (lambda k: p_brace(k, True), (30, 50)), '~': (p_tilde, (40, 40)),
}

EXTRA = {
    '’': (lambda k: [curly(k, k.dot_r / k.xw)], (60, 60)),
    '‘': (lambda k: [curly(k, k.dot_r / k.xw, False)], (60, 60)),
    '”': (lambda k: [curly(k, k.dot_r / k.xw), curly(k, k.dot_r / k.xw + 150)], (60, 60)),
    '“': (lambda k: [curly(k, k.dot_r / k.xw, False), curly(k, k.dot_r / k.xw + 150, False)], (60, 60)),
    '–': (lambda k: p_dash(k, 500), (40, 40)),
    '—': (lambda k: p_dash(k, 960), (40, 40)),
    '…': (p_ellipsis, (64, 64)),
}

# Mono: the same drawings in a 600-unit cell, with dedicated narrow forms.
MONO_WIDTHS = {
    'A': 520, 'B': 440, 'C': 490, 'D': 450, 'E': 400, 'F': 390, 'G': 490, 'H': 430, 'J': 400, 'K': 450,
    'L': 400, 'N': 440, 'O': 480, 'P': 430, 'Q': 480, 'R': 450, 'S': 440, 'T': 480, 'U': 440, 'V': 520,
    'X': 500, 'Y': 520, 'Z': 440, 'a': 410, 'b': 450, 'c': 450, 'd': 450, 'e': 450, 'g': 450, 'h': 410,
    'k': 430, 'n': 410, 'o': 450, 'p': 450, 'q': 450, 's': 400, 'u': 410, 'v': 480, 'x': 460, 'y': 480,
    'z': 400, '0': 440, '2': 440, '3': 440, '4': 480, '5': 440, '6': 450, '7': 440, '8': 450, '9': 450,
    '#': 500, '%': 520, '&': 500, '@': 520, '$': 440, '?': 400, '+': 440, '=': 440, '<': 400, '>': 400,
    '~': 440, '^': 440, '_': 520,
}


def mono_specials(k):
    c = 300 / k.xw  # cell centre in design units
    hv = k.hv / k.xw
    return {
        'I': [k.stem_c(c, 0, CAP), k.top(c - 160, c + 160, CAP), k.base(c - 160, c + 160)],
        'M': cap_M(k, 500, vertex=220),
        'W': cap_W(k, 540, apex=470),
        'i': [k.stem_c(c, 0, XH), k.top(c - 150, c + hv, XH), k.base(c - 170, c + 170), k.dot(c, ASC - k.dot_r)],
        'j': [Stroke(join([(k.X(c + 40), XH)], k.arc_points(c + 40 + hv - 300, c + 40 + hv, DESC, DESC + 300, 0, -90),
                          [(k.X(c - 200), DESC + k.hh)])),
              k.top(c - 140, c + 40 + hv, XH), k.dot(c + 40, ASC - k.dot_r)],
        'l': [Stroke(join([(k.X(c - 40), ASC)], k.arc_points(c - 40 - hv, c - 40 - hv + 300, -OV, -OV + 300, 180, 270),
                          [(k.X(c + 200), -OV + k.hh)])),
              k.top(c - 190, c - 40 + hv, ASC)],
        'r': [k.stem(110, 0, XH), arch(k, 110, 110 + 500, a1=52, down=False)],
        'f': lc_f(k, w=470, stem_x=160),
        't': lc_t(k, w=470, stem_x=160),
        'm': lc_m(k, 500),
        'w': lc_w(k, 540, apex=XH - 125),
        '1': fig_1(k, w=360, base=(125, 520)),
        '0': fig_0(k, 440, slash=True),
        '-': p_hyphen(k, 340),
        '|': [k.stem_c(c, -150, 830)],
        '.': [k.dot(c, k.dot_r)], ':': [k.dot(c, k.dot_r), k.dot(c, XH - k.dot_r)],
        ',': [comma(k, c, 2 * k.dot_r)], ';': [k.dot(c, XH - k.dot_r), comma(k, c, 2 * k.dot_r)],
        '!': [k.stem_c(c, 215, CAP), k.dot(c, k.dot_r)],
        "'": [quote_bar(k, c)], '"': [quote_bar(k, c - 80), quote_bar(k, c + 80)],
    }


def drawings(kit, mono=False):
    """Return {character: {'items': [...], 'space': (left, right)}} for one master."""
    result = {}
    for char, (fn, space) in {**PROPORTIONAL, **EXTRA}.items():
        if mono and char in MONO_WIDTHS:
            items = fn(kit, MONO_WIDTHS[char])
        else:
            items = fn(kit)
        result[char] = {'items': items, 'space': space}
    if mono:
        for char, items in mono_specials(kit).items():
            result[char] = {'items': items, 'space': (0, 0)}
    return result


def slashed_zero(kit):
    return fig_0(kit, slash=True)


assert set(PROPORTIONAL) == {chr(codepoint) for codepoint in range(32, 127)}
