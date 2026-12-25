from __future__ import annotations

import random
from fractions import Fraction

from . import Question, quiz
from .calculus import _frac, _nz, _signed


# ---------------------------------------------------------------------------
# Functions & graphs
# ---------------------------------------------------------------------------

@quiz("functions")
def composition(rng: random.Random) -> Question:
    a, b, c = _nz(rng, -4, 4), rng.randint(-5, 5), rng.randint(-5, 5)
    n = rng.randint(-3, 3)
    g = n * n + c
    fg = a * g + b
    f_tex = f"{a}x" + (f" {_signed(b)}" if b else "")
    g_tex = "x^2" + (f" {_signed(c)}" if c else "")
    return Question(
        prompt=f"Let $f(x) = {f_tex}$ and $g(x) = {g_tex}$. Find $(f\\circ g)({n})$.",
        kind="number", answer=fg, placeholder="value",
        solution=(f"Work inside out: $g({n}) = ({n})^2 {_signed(c)} = {g}$, then "
                  f"$f({g}) = {a}\\cdot {g} {_signed(b)} = {fg}$." if c else
                  f"Work inside out: $g({n}) = ({n})^2 = {g}$, then $f({g}) = {a}\\cdot{g} {_signed(b)} = {fg}$."),
    )


@quiz("functions")
def linear_inverse(rng: random.Random) -> Question:
    a, b = _nz(rng, -5, 5), _nz(rng, -9, 9)
    while abs(a) == 1:
        a = _nz(rng, -5, 5)
    return Question(
        prompt=f"Find the inverse of $f(x) = {a}x {_signed(b)}$. Give $f^{{-1}}(x)$.",
        kind="expr", answer=f"(x - ({b}))/({a})", placeholder="in terms of x",
        solution=(f"Write $y = {a}x {_signed(b)}$ and solve for $x$: $x = \\dfrac{{y {_signed(-b)}}}{{{a}}}$. "
                  f"Swap the names: $$f^{{-1}}(x) = \\frac{{x {_signed(-b)}}}{{{a}}}.$$ "
                  f"Check: $f(f^{{-1}}(x)) = x$."),
    )


@quiz("functions")
def describe_transform(rng: random.Random) -> Question:
    h, k = _nz(rng, -5, 5), _nz(rng, -5, 5)
    lr = lambda v: f"{abs(v)} {'right' if v > 0 else 'left'}"  # noqa: E731
    ud = lambda v: f"{abs(v)} {'up' if v > 0 else 'down'}"  # noqa: E731
    good = f"{lr(h)}, {ud(k)}"
    wrong = [f"{lr(-h)}, {ud(k)}", f"{lr(h)}, {ud(-k)}", f"{lr(-h)}, {ud(-k)}"]
    opts = wrong + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"The graph of $y = (x {_signed(-h)})^2 {_signed(k)}$ is the graph of $y = x^2$ shifted…",
        kind="choice", answer=opts.index(good), choices=opts,
        solution=(f"$y = f(x - h) + k$ shifts right by $h$ and up by $k$. Here $x {_signed(-h)} = x - ({h})$, so "
                  f"$h = {h}$ ({lr(h)}), and $k = {k}$ ({ud(k)}). The inside shift goes the *opposite* way to its sign."),
    )


# ---------------------------------------------------------------------------
# Trigonometry
# ---------------------------------------------------------------------------

_SPECIAL = [  # (degrees, radians TeX, sin TeX, cos TeX)
    (30, "\\tfrac{\\pi}{6}", "\\tfrac12", "\\tfrac{\\sqrt3}{2}"),
    (45, "\\tfrac{\\pi}{4}", "\\tfrac{\\sqrt2}{2}", "\\tfrac{\\sqrt2}{2}"),
    (60, "\\tfrac{\\pi}{3}", "\\tfrac{\\sqrt3}{2}", "\\tfrac12"),
    (120, "\\tfrac{2\\pi}{3}", "\\tfrac{\\sqrt3}{2}", "-\\tfrac12"),
    (135, "\\tfrac{3\\pi}{4}", "\\tfrac{\\sqrt2}{2}", "-\\tfrac{\\sqrt2}{2}"),
    (150, "\\tfrac{5\\pi}{6}", "\\tfrac12", "-\\tfrac{\\sqrt3}{2}"),
    (210, "\\tfrac{7\\pi}{6}", "-\\tfrac12", "-\\tfrac{\\sqrt3}{2}"),
    (225, "\\tfrac{5\\pi}{4}", "-\\tfrac{\\sqrt2}{2}", "-\\tfrac{\\sqrt2}{2}"),
    (240, "\\tfrac{4\\pi}{3}", "-\\tfrac{\\sqrt3}{2}", "-\\tfrac12"),
    (300, "\\tfrac{5\\pi}{3}", "-\\tfrac{\\sqrt3}{2}", "\\tfrac12"),
    (315, "\\tfrac{7\\pi}{4}", "-\\tfrac{\\sqrt2}{2}", "\\tfrac{\\sqrt2}{2}"),
    (330, "\\tfrac{11\\pi}{6}", "-\\tfrac12", "\\tfrac{\\sqrt3}{2}"),
]
_VALUES = ["\\tfrac12", "-\\tfrac12", "\\tfrac{\\sqrt2}{2}", "-\\tfrac{\\sqrt2}{2}", "\\tfrac{\\sqrt3}{2}", "-\\tfrac{\\sqrt3}{2}"]


@quiz("trigonometry")
def exact_value(rng: random.Random) -> Question:
    deg, rad, s, c = rng.choice(_SPECIAL)
    fn = rng.choice(["sin", "cos"])
    good = s if fn == "sin" else c
    opts = rng.sample([v for v in _VALUES if v != good], 3) + [good]
    rng.shuffle(opts)
    quadrant = deg // 90 + 1
    return Question(
        prompt=f"What is $\\{fn}\\left({rad}\\right)$ exactly?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"${rad} = {deg}^\\circ$ is in quadrant {['I', 'II', 'III', 'IV'][quadrant - 1]}. Its reference angle is "
                  f"${min(deg % 180, 180 - deg % 180)}^\\circ$, and in this quadrant $\\{fn}$ is "
                  f"{'positive' if not good.startswith('-') else 'negative'}, so $\\{fn}\\left({rad}\\right) = {good}$."),
    )


@quiz("trigonometry")
def to_radians(rng: random.Random) -> Question:
    deg = rng.choice([15, 20, 36, 40, 72, 105, 135, 150, 210, 225, 240, 270, 300, 330, 540])
    k = Fraction(deg, 180)
    return Question(
        prompt=f"Write ${deg}^\\circ$ in radians as $k\\pi$. What is $k$?",
        kind="number", answer=k, placeholder="e.g. 5/6",
        solution=f"Multiply by $\\frac{{\\pi}}{{180^\\circ}}$: ${deg}^\\circ = \\frac{{{deg}}}{{180}}\\pi = {_frac(k)}\\pi$.",
    )


@quiz("trigonometry")
def pythagorean_identity(rng: random.Random) -> Question:
    a, b, c = rng.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29)])
    quad = rng.choice([1, 2, 3, 4])
    sin_sign = 1 if quad in (1, 2) else -1
    cos_sign = 1 if quad in (1, 4) else -1
    s = Fraction(sin_sign * a, c)
    cval = Fraction(cos_sign * b, c)
    return Question(
        prompt=(f"If $\\sin\\theta = {_frac(s)}$ and $\\theta$ lies in quadrant {['I', 'II', 'III', 'IV'][quad - 1]}, "
                f"find $\\cos\\theta$."),
        kind="number", answer=cval, placeholder="e.g. -4/5",
        solution=(f"From $\\sin^2\\theta + \\cos^2\\theta = 1$: $\\cos^2\\theta = 1 - \\frac{{{a * a}}}{{{c * c}}} = "
                  f"\\frac{{{b * b}}}{{{c * c}}}$, so $\\cos\\theta = \\pm\\frac{{{b}}}{{{c}}}$. In quadrant "
                  f"{['I', 'II', 'III', 'IV'][quad - 1]} cosine is {'positive' if cos_sign > 0 else 'negative'}, so "
                  f"$\\cos\\theta = {_frac(cval)}$."),
    )


# ---------------------------------------------------------------------------
# Exponentials & logarithms
# ---------------------------------------------------------------------------

@quiz("exponentials-logs")
def evaluate_log(rng: random.Random) -> Question:
    b = rng.choice([2, 3, 4, 5, 10])
    k = rng.choice([-3, -2, -1, 2, 3, 4, 5]) if b != 10 else rng.choice([-3, -2, 2, 3, 4, 6])
    k = k if b ** abs(k) <= 100000 else 2
    arg = Fraction(b) ** k
    arg_tex = _frac(arg)
    return Question(
        prompt=f"Evaluate $\\log_{{{b}}}\\left({arg_tex}\\right)$.",
        kind="number", answer=k, placeholder="value",
        solution=(f"Ask: ${b}$ to what power gives ${arg_tex}$? Since ${b}^{{{k}}} = {arg_tex}$, "
                  f"$\\log_{{{b}}}\\left({arg_tex}\\right) = {k}$."),
    )


@quiz("exponentials-logs")
def solve_exponential(rng: random.Random) -> Question:
    b = rng.choice([2, 3, 5])
    m, c = rng.choice([1, 2, 3]), rng.randint(-3, 3)
    x = rng.randint(-1, 3)
    p = m * x + c
    while not 0 <= p <= 6:
        x = rng.randint(-1, 3)
        p = m * x + c
    rhs = b ** p
    lhs = (f"{m}x" if m != 1 else "x") + (f" {_signed(c)}" if c else "")
    return Question(
        prompt=f"Solve ${b}^{{{lhs}}} = {rhs}$ for $x$.",
        kind="number", answer=x, placeholder="x",
        solution=(f"Write the right side as a power of ${b}$: ${rhs} = {b}^{{{p}}}$. Equal bases mean equal exponents: "
                  f"${lhs} = {p}$, so $x = {x}$."),
    )


@quiz("exponentials-logs")
def log_laws(rng: random.Random) -> Question:
    p, q = rng.randint(1, 6), rng.randint(1, 6)
    m, n = rng.choice([1, 2, 3]), rng.choice([1, 2])
    val = m * p - n * q
    xs = "x" if m == 1 else f"x^{m}"
    ys = "y" if n == 1 else f"y^{n}"
    return Question(
        prompt=(f"Given $\\log_b x = {p}$ and $\\log_b y = {q}$, find $\\log_b\\!\\left(\\dfrac{{{xs}}}{{{ys}}}\\right)$."),
        kind="number", answer=val, placeholder="value",
        solution=(f"Quotient and power laws: $\\log_b\\frac{{{xs}}}{{{ys}}} = {m if m > 1 else ''}\\log_b x - "
                  f"{n if n > 1 else ''}\\log_b y = {m}({p}) - {n}({q}) = {val}$."),
    )
