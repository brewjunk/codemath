from __future__ import annotations

import random
from fractions import Fraction

from . import Question, quiz
from .calculus import _frac, _nz, _signed
from .school import _lin, _term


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
    csig = f" {_signed(c)}" if c else ""
    bsig = f" {_signed(b)}" if b else ""
    gp = f"({g})" if g < 0 else str(g)
    return Question(
        prompt=f"Let $f(x) = {f_tex}$ and $g(x) = {g_tex}$. Find $(f\\circ g)({n})$.",
        kind="number", answer=fg, placeholder="value",
        solution=(f"Work inside out: $g({n}) = ({n})^2{csig} = {g}$, then "
                  f"$f({g}) = {a}\\cdot {gp}{bsig} = {fg}$."),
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


# ---------------------------------------------------------------------------
# Number systems
# ---------------------------------------------------------------------------

@quiz("number-systems")
def binary_to_decimal(rng: random.Random) -> Question:
    n = rng.randint(17, 255)
    b = format(n, "b")
    parts = [f"2^{{{len(b) - 1 - i}}}" for i, c in enumerate(b) if c == "1"]
    return Question(
        prompt=f"Convert the binary number $({b})_2$ to decimal.",
        kind="number", answer=n, placeholder="decimal",
        solution=f"Add the place values of the 1 bits: ${' + '.join(parts)} = {n}$.",
    )


@quiz("number-systems")
def twos_complement(rng: random.Random) -> Question:
    v = rng.choice([rng.randint(-128, -1), rng.randint(-128, -1), rng.randint(0, 127)])
    bits = format(v & 0xFF, "08b")
    u = v & 0xFF
    return Question(
        prompt=f"What value does the 8-bit two's complement pattern `{bits}` represent?",
        kind="number", answer=v, placeholder="signed value",
        solution=(f"As unsigned it is ${u}$. " + (f"The top bit is 1, so subtract $2^8 = 256$: ${u} - 256 = {v}$."
                                                   if v < 0 else "The top bit is 0, so it is just the unsigned value.")),
    )


@quiz("number-systems")
def hex_to_decimal(rng: random.Random) -> Question:
    n = rng.randint(256, 65535)
    hx = format(n, "X")
    digits = [int(c, 16) for c in hx]
    terms = " + ".join(f"{d}\\cdot 16^{{{len(hx) - 1 - i}}}" for i, d in enumerate(digits))
    return Question(
        prompt=f"Convert `0x{hx}` to decimal.",
        kind="number", answer=n, placeholder="decimal",
        solution=f"Each hex digit is worth a power of 16 (A=10, …, F=15): ${terms} = {n}$.",
    )


# ---------------------------------------------------------------------------
# Polynomials
# ---------------------------------------------------------------------------

def _poly_tex(c: list[int]) -> str:
    d = len(c) - 1
    out = ""
    for i, v in enumerate(c):
        if v == 0:
            continue
        p = d - i
        mag = abs(v)
        coef = "" if mag == 1 and p > 0 else str(mag)
        term = "" if p == 0 else "x" if p == 1 else f"x^{{{p}}}"
        out += (" - " if v < 0 else " + ") if out else ("-" if v < 0 else "")
        out += coef + term
    return out or "0"


@quiz("polynomials")
def remainder_theorem(rng: random.Random) -> Question:
    c = [rng.choice([1, 2, -1, 3])] + [rng.randint(-5, 5) for _ in range(3)]
    a = rng.choice([-3, -2, -1, 1, 2, 3])
    r = sum(v * a ** (3 - i) for i, v in enumerate(c))
    return Question(
        prompt=f"Find the remainder when $p(x) = {_poly_tex(c)}$ is divided by $x {'-' if a > 0 else '+'} {abs(a)}$.",
        kind="number", answer=r, placeholder="remainder",
        solution=f"Remainder theorem: the remainder on dividing by $x - a$ is $p(a)$. Here $p({a}) = {r}$. No long division needed.",
    )


@quiz("polynomials")
def factor_k(rng: random.Random) -> Question:
    a = rng.choice([-3, -2, -1, 1, 2, 3])
    p, q = rng.randint(-4, 4), rng.randint(-6, 6)
    # p(x) = x^3 + p x^2 + q x + k has x = a as a root  =>  k = -(a^3 + p a^2 + q a)
    k = -(a ** 3 + p * a * a + q * a)
    c = [1, p, q]
    shown = _poly_tex(c + [0]).replace("x^{3}", "x^3")
    return Question(
        prompt=f"For which $k$ is $x {'-' if a > 0 else '+'} {abs(a)}$ a factor of ${shown} + k$?",
        kind="number", answer=k, placeholder="k",
        solution=(f"Factor theorem: $x - ({a})$ is a factor exactly when $p({a}) = 0$. "
                  f"$({a})^3 + ({p})({a})^2 + ({q})({a}) + k = {a ** 3 + p * a * a + q * a} + k = 0$, so $k = {k}$."),
    )


@quiz("polynomials")
def vieta(rng: random.Random) -> Question:
    r1, r2 = rng.randint(-6, 6), rng.randint(-6, 6)
    lead = rng.choice([1, 2, 3])
    b, c = -lead * (r1 + r2), lead * r1 * r2
    ask = rng.choice(["sum", "product"])
    ans = Fraction(-b, lead) if ask == "sum" else Fraction(c, lead)
    return Question(
        prompt=f"Without solving, find the {ask} of the roots of ${_poly_tex([lead, b, c])} = 0$.",
        kind="number", answer=ans, placeholder="value",
        solution=(f"For $ax^2 + bx + c$, the roots sum to $-b/a$ and multiply to $c/a$ (Vieta). "
                  f"Here $a = {lead}$, $b = {b}$, $c = {c}$, so the {ask} is ${_frac(ans)}$. (The roots are ${r1}$ and ${r2}$.)"),
    )


# ---------------------------------------------------------------------------
# Sequences & sums
# ---------------------------------------------------------------------------

@quiz("sequences-sums")
def arithmetic_sum(rng: random.Random) -> Question:
    a, d, n = rng.randint(-5, 12), rng.choice([2, 3, 4, 5, 7, -2, -3]), rng.randint(10, 40)
    s = n * (2 * a + (n - 1) * d) // 2
    last = a + (n - 1) * d
    return Question(
        prompt=f"Find the sum of the first {n} terms of the arithmetic sequence ${a}, {a + d}, {a + 2 * d}, \\dots$",
        kind="number", answer=s, placeholder="sum",
        solution=(f"$a = {a}$, $d = {d}$, and the last term is $a + (n-1)d = {last}$. "
                  f"$S_n = \\frac{{n}}{{2}}(\\text{{first}} + \\text{{last}}) = \\frac{{{n}}}{{2}}({a} + {last}) = {s}$."),
    )


@quiz("sequences-sums")
def geometric_sum(rng: random.Random) -> Question:
    kind = rng.choice(["finite", "infinite"])
    if kind == "finite":
        a, r, n = rng.randint(1, 5), rng.choice([2, 3, -2]), rng.randint(5, 9)
        s = a * (r ** n - 1) // (r - 1)
        return Question(
            prompt=f"Find ${a} + {a * r} + {a * r * r} + \\cdots$ up to {n} terms (a geometric sequence).",
            kind="number", answer=s, placeholder="sum",
            solution=f"$S_n = a\\frac{{r^n - 1}}{{r - 1}} = {a}\\cdot\\frac{{({r})^{{{n}}} - 1}}{{{r} - 1}} = {s}$.",
        )
    a = rng.randint(1, 9)
    r = rng.choice([Fraction(1, 2), Fraction(1, 3), Fraction(2, 3), Fraction(-1, 2), Fraction(1, 4), Fraction(3, 4)])
    s = Fraction(a) / (1 - r)
    return Question(
        prompt=f"Find the infinite sum ${a} + {_frac(a * r)} + {_frac(a * r * r)} + \\cdots$",
        kind="number", answer=s, placeholder="sum",
        solution=f"Geometric with $a = {a}$, $r = {_frac(r)}$, and $|r| < 1$, so $S_\\infty = \\frac{{a}}{{1 - r}} = \\frac{{{a}}}{{{_frac(1 - r)}}} = {_frac(s)}$.",
    )


@quiz("sequences-sums")
def sigma_eval(rng: random.Random) -> Question:
    p, q = rng.randint(1, 5), rng.choice([q for q in range(-6, 7) if q])
    n = rng.randint(5, 20)
    s = p * n * (n + 1) // 2 + q * n
    return Question(
        prompt=f"Evaluate $\\displaystyle\\sum_{{k=1}}^{{{n}}} ({p}k {'+' if q >= 0 else '-'} {abs(q)})$.",
        kind="number", answer=s, placeholder="value",
        solution=(f"Split the sum: ${p}\\sum k {'+' if q >= 0 else '-'} \\sum {abs(q)} = {p}\\cdot\\frac{{{n}\\cdot{n + 1}}}{{2}} "
                  f"{'+' if q >= 0 else '-'} {abs(q)}\\cdot{n} = {s}$."),
    )


# ---------------------------------------------------------------- extra question types

_PARITY_FNS = [
    ("x^{4} - 3x^{2} + 1", "even", "only even powers appear, so $f(-x) = f(x)$"),
    ("x^{3} + 2x", "odd", "only odd powers appear, so $f(-x) = -f(x)$"),
    ("x^{3} + x^{2}", "neither", "$f(-1) = 0$ but $f(1) = 2$, so it's neither $f(1)$ nor $-f(1)$"),
    ("\\cos x + x^{2}", "even", "$\\cos$ and $x^2$ are both even"),
    ("\\sin x", "odd", "$\\sin(-x) = -\\sin x$"),
    ("x\\sin x", "even", "odd × odd is even: $(-x)\\sin(-x) = x\\sin x$"),
    ("e^{x}", "neither", "$e^{-x} \\ne e^{x}$ and $e^{-x} \\ne -e^{x}$"),
    ("\\lvert x\\rvert", "even", "$\\lvert -x\\rvert = \\lvert x\\rvert$"),
    ("x^{5} - x", "odd", "only odd powers appear"),
    ("\\dfrac{x}{x^{2} + 1}", "odd", "odd ÷ even is odd"),
    ("x + 1", "neither", "the constant term spoils oddness, and the $x$ term spoils evenness"),
    ("\\tan x", "odd", "$\\tan = \\sin/\\cos$, which is odd ÷ even"),
]


@quiz("functions")
def even_odd(rng: random.Random) -> Question:
    f, kind, why = rng.choice(_PARITY_FNS)
    opts = ["even", "odd", "neither"]
    return Question(
        prompt=f"Is $f(x) = {f}$ even, odd, or neither?",
        kind="choice", choices=opts, answer=opts.index(kind),
        solution=(f"**{kind.capitalize()}**: {why}. Even means $f(-x) = f(x)$ (symmetric in the $y$-axis); "
                  "odd means $f(-x) = -f(x)$ (symmetric under a half-turn about the origin)."),
    )


_TRIG_EQ = [  # (function, value tex, value, number of solutions in [0, 360))
    ("\\sin", "0", 0.0), ("\\sin", "\\tfrac12", 0.5), ("\\sin", "-\\tfrac12", -0.5), ("\\sin", "1", 1.0), ("\\sin", "-1", -1.0),
    ("\\sin", "2", 2.0), ("\\cos", "0", 0.0), ("\\cos", "\\tfrac{\\sqrt3}{2}", 3 ** .5 / 2), ("\\cos", "-1", -1.0), ("\\cos", "1", 1.0),
    ("\\cos", "-\\tfrac{\\sqrt2}{2}", -(2 ** .5) / 2), ("\\tan", "1", 1.0), ("\\tan", "0", 0.0), ("\\sin", "\\tfrac{3}{2}", 1.5),
]


@quiz("trigonometry")
def count_solutions(rng: random.Random) -> Question:
    import math
    fn, vt, v = rng.choice(_TRIG_EQ)
    k = rng.choice([1, 1, 2, 3])
    f = {"\\sin": math.sin, "\\cos": math.cos, "\\tan": math.tan}[fn]
    # count solutions of f(kx) = v for x in [0, 360) degrees, numerically on a fine grid of exact candidates
    if fn != "\\tan" and abs(v) > 1:
        n = 0
    else:
        base = {"\\sin": math.asin, "\\cos": math.acos, "\\tan": math.atan}[fn](v)
        cands = set()
        period = math.pi if fn == "\\tan" else 2 * math.pi
        others = [base] if fn == "\\tan" else ([base, math.pi - base] if fn == "\\sin" else [base, -base])
        for b in others:
            for m in range(-10, 20):
                t = (b + m * period) / k  # x in radians
                if -1e-9 <= t < 2 * math.pi - 1e-9:
                    cands.add(round(t, 9))
        n = len({c for c in cands if abs(f(k * c) - v) < 1e-7})
    arg = "x" if k == 1 else f"{k}x"
    return Question(
        prompt=f"How many solutions does ${fn}({arg}) = {vt}$ have with $0° \\le x < 360°$?",
        kind="number", answer=n, placeholder="count",
        solution=(("A sine or cosine can never exceed $1$ in size, so there are **no** solutions." if n == 0 else
                   f"Over one full period, ${fn}\\theta = {vt}$ has "
                   + ("one solution" if fn == "\\tan" or abs(abs(v) - 1) < 1e-12 else "two solutions")
                   + (" per period ($\\tan$ has period $180°$)" if fn == "\\tan" else "")
                   + (f". With $\\theta = {k}x$ and $0 \\le x < 360°$, $\\theta$ runs over ${k}$ full turns" if k > 1 else "")
                   + f", giving ${n}$ solutions in total. Sketch the graph and the horizontal line $y = {vt}$ to check.")),
    )


@quiz("exponentials-logs")
def half_life(rng: random.Random) -> Question:
    h = rng.choice([2, 3, 5, 6, 8, 10, 12, 30])
    k = rng.randint(2, 6)
    m0 = rng.choice([64, 80, 160, 320, 640, 1000])
    ask = rng.choice(["amount", "time"])
    if ask == "amount":
        ans = Fraction(m0, 2 ** k)
        return Question(
            prompt=f"A substance has a half-life of ${h}$ hours. Starting with ${m0}$ g, how much remains after ${h * k}$ hours?",
            kind="number", answer=ans, placeholder="grams",
            solution=(f"$m(t) = m_0\\left(\\tfrac12\\right)^{{t/h}}$. Here $t/h = {h * k}/{h} = {k}$ half-lives, so "
                      f"$m = {m0}\\cdot 2^{{-{k}}} = {_frac(ans)}$ g."),
        )
    return Question(
        prompt=f"A substance has a half-life of ${h}$ years. How long until only $\\tfrac{{1}}{{{2 ** k}}}$ of it remains?",
        kind="number", answer=h * k, placeholder="years",
        solution=(f"$\\left(\\tfrac12\\right)^{{t/{h}}} = 2^{{-{k}}}$, so $t/{h} = {k}$ and $t = {h * k}$ years. "
                  f"In general $t = h\\log_2(m_0/m)$."),
    )


_INVERSE = [  # (function, input TeX, principal value TeX, other angles with the same value)
    ("arcsin", "\\tfrac12", "\\tfrac{\\pi}{6}", ["\\tfrac{5\\pi}{6}", "-\\tfrac{\\pi}{6}", "\\tfrac{\\pi}{3}"]),
    ("arcsin", "-\\tfrac12", "-\\tfrac{\\pi}{6}", ["\\tfrac{7\\pi}{6}", "\\tfrac{\\pi}{6}", "\\tfrac{11\\pi}{6}"]),
    ("arcsin", "\\tfrac{\\sqrt3}{2}", "\\tfrac{\\pi}{3}", ["\\tfrac{2\\pi}{3}", "\\tfrac{\\pi}{6}", "-\\tfrac{\\pi}{3}"]),
    ("arccos", "\\tfrac12", "\\tfrac{\\pi}{3}", ["-\\tfrac{\\pi}{3}", "\\tfrac{5\\pi}{3}", "\\tfrac{\\pi}{6}"]),
    ("arccos", "-\\tfrac12", "\\tfrac{2\\pi}{3}", ["-\\tfrac{2\\pi}{3}", "\\tfrac{4\\pi}{3}", "-\\tfrac{\\pi}{3}"]),
    ("arccos", "-\\tfrac{\\sqrt2}{2}", "\\tfrac{3\\pi}{4}", ["\\tfrac{5\\pi}{4}", "-\\tfrac{\\pi}{4}", "\\tfrac{\\pi}{4}"]),
    ("arctan", "1", "\\tfrac{\\pi}{4}", ["\\tfrac{5\\pi}{4}", "-\\tfrac{\\pi}{4}", "\\tfrac{3\\pi}{4}"]),
    ("arctan", "-\\sqrt3", "-\\tfrac{\\pi}{3}", ["\\tfrac{2\\pi}{3}", "\\tfrac{5\\pi}{3}", "\\tfrac{\\pi}{3}"]),
]
_RANGES = {"arcsin": "[-\\tfrac\\pi2, \\tfrac\\pi2]", "arccos": "[0, \\pi]", "arctan": "(-\\tfrac\\pi2, \\tfrac\\pi2)"}


@quiz("trigonometry")
def principal_value(rng: random.Random) -> Question:
    fn, x, good, others = rng.choice(_INVERSE)
    opts = [good] + others
    rng.shuffle(opts)
    base = {"arcsin": "\\sin", "arccos": "\\cos", "arctan": "\\tan"}[fn]
    return Question(
        prompt=f"Evaluate $\\{fn}\\left({x}\\right)$.",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"Several angles have ${base}\\theta = {x}$, but $\\{fn}$ returns the one in its principal range ${_RANGES[fn]}$: "
                  f"$\\{fn}\\left({x}\\right) = {good}$."),
    )


@quiz("trigonometry")
def reciprocal_value(rng: random.Random) -> Question:
    # (function, angle TeX, exact value as a number, value TeX)
    _deg, rad, fn, val, vt = rng.choice([
        (60, "\\tfrac{\\pi}{3}", "sec", 2.0, "2"), (30, "\\tfrac{\\pi}{6}", "csc", 2.0, "2"),
        (45, "\\tfrac{\\pi}{4}", "sec", 2 ** 0.5, "\\sqrt2"), (120, "\\tfrac{2\\pi}{3}", "sec", -2.0, "-2"),
        (210, "\\tfrac{7\\pi}{6}", "csc", -2.0, "-2"), (0, "0", "sec", 1.0, "1"), (90, "\\tfrac{\\pi}{2}", "csc", 1.0, "1"),
    ])
    base = "\\cos" if fn == "sec" else "\\sin"
    return Question(
        prompt=f"Evaluate $\\{fn}\\left({rad}\\right)$. Give a decimal if it isn't a whole number.",
        kind="number", answer=val, placeholder="a number",
        solution=f"$\\{fn}\\theta = \\dfrac{{1}}{{{base}\\theta}}$, and ${base}\\left({rad}\\right) = {_frac_tex(1 / val)}$, so the answer is ${vt}$.",
    )


def _frac_tex(v: float) -> str:
    table = {0.5: "\\tfrac12", -0.5: "-\\tfrac12", 1.0: "1", -1.0: "-1", round(2 ** -0.5, 12): "\\tfrac{\\sqrt2}{2}"}
    return table.get(round(v, 12), f"{v:.4g}")


@quiz("polynomials")
def long_division_remainder(rng: random.Random) -> Question:
    k, m = rng.randint(-4, 4), rng.choice([1, 2, 3])
    a, b = rng.randint(-5, 5), rng.randint(-6, 6)
    # p = (x² + m)(x + k) + (a x + b) = x³ + k x² + (m + a) x + (m k + b)
    c2, c1, c0 = k, m + a, m * k + b
    p_tex = "x^3" + _term(c2, "x^2") + _term(c1, "x") + (f" {_signed(c0)}" if c0 else "")
    q_tex = "x" + (f" {_signed(k)}" if k else "")
    r_tex = (("x" if a == 1 else "-x" if a == -1 else f"{a}x") + (f" {_signed(b)}" if b else "")) if a else str(b)
    return Question(
        prompt=f"Divide $p(x) = {p_tex}$ by $x^2 + {m}$. The remainder is $ax + b$. Give $a, b$.",
        kind="vector", answer=(a, b), placeholder="a, b",
        solution=(f"$x^3 \\div x^2 = x$: subtract $x(x^2 + {m}) = x^3 + {'' if m == 1 else m}x$. "
                  + (f"Then ${_lin(k, 0)}^2 \\div x^2 = {k}$: subtract ${k}(x^2 + {m})$. " if k else "")
                  + f"The quotient is ${q_tex}$ and what's left is ${r_tex}$, so $a = {a}$ and $b = {b}$. "
                  f"Check: $(x^2 + {m})({q_tex}) + ({r_tex}) = p(x)$."),
    )
