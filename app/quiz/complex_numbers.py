from __future__ import annotations

import random
from fractions import Fraction

from . import Question, quiz
from .calculus import _frac, _nz


def _c(a, b) -> str:
    """TeX for a + bi with integer/Fraction parts."""
    a, b = Fraction(a), Fraction(b)
    if b == 0:
        return _frac(a)
    mag = "" if abs(b) == 1 else _frac(abs(b))
    if a == 0:
        return f"{'-' if b < 0 else ''}{mag}i"
    return f"{_frac(a)} {'-' if b < 0 else '+'} {mag}i"


# ---------------------------------------------------------------------------
# Complex arithmetic
# ---------------------------------------------------------------------------

@quiz("complex-arithmetic")
def multiply(rng: random.Random) -> Question:
    a, b, c, d = _nz(rng, -5, 5), _nz(rng, -5, 5), _nz(rng, -5, 5), _nz(rng, -5, 5)
    re, im = a * c - b * d, a * d + b * c
    return Question(
        prompt=f"Compute $({_c(a, b)})({_c(c, d)})$. Give $(\\text{{Re}}, \\text{{Im}})$.",
        kind="vector", answer=(re, im), placeholder="(re, im)",
        solution=(f"Expand and use $i^2 = -1$: $({a})({c}) + ({a})({d})i + ({b})({c})i + ({b})({d})i^2 = "
                  f"({a * c} - ({b * d})) + ({a * d} + {b * c})i = {_c(re, im)}$."),
    )


@quiz("complex-arithmetic")
def divide(rng: random.Random) -> Question:
    a, b = rng.randint(-6, 6), rng.randint(-6, 6)
    c, d = _nz(rng, -4, 4), _nz(rng, -4, 4)
    den = c * c + d * d
    num_re, num_im = a * c + b * d, b * c - a * d
    re, im = Fraction(num_re, den), Fraction(num_im, den)
    return Question(
        prompt=f"Compute $\\dfrac{{{_c(a, b) if (a or b) else '0'}}}{{{_c(c, d)}}}$. Give $(\\text{{Re}}, \\text{{Im}})$; fractions are fine.",
        kind="vector", answer=(float(re), float(im)), placeholder="(re, im)",
        solution=(f"Multiply top and bottom by the conjugate ${_c(c, -d)}$. The bottom becomes $({c})^2 + ({d})^2 = {den}$; "
                  f"the top becomes ${_c(num_re, num_im)}$. So the answer is $\\frac{{{_c(num_re, num_im)}}}{{{den}}} = {_c(re, im)}$."),
    )


@quiz("complex-arithmetic")
def power_of_i(rng: random.Random) -> Question:
    n = rng.randint(5, 103)
    vals = ["$1$", "$i$", "$-1$", "$-i$"]
    return Question(
        prompt=f"Simplify $i^{{{n}}}$.",
        kind="choice", answer=n % 4, choices=vals,
        solution=(f"The powers of $i$ cycle with period 4: $i, -1, -i, 1, \\dots$ So only $n \\bmod 4$ matters: "
                  f"${n} = 4\\cdot{n // 4} + {n % 4}$, giving $i^{{{n}}} = i^{{{n % 4}}} = {vals[n % 4][1:-1]}$."),
    )


# ---------------------------------------------------------------------------
# Polar form
# ---------------------------------------------------------------------------

_ANGLES = [  # (z as (re, im) up to scale, argument TeX, degrees)
    ((1, 1), "\\tfrac{\\pi}{4}", 45), ((-1, 1), "\\tfrac{3\\pi}{4}", 135), ((-1, -1), "-\\tfrac{3\\pi}{4}", -135),
    ((1, -1), "-\\tfrac{\\pi}{4}", -45), ((0, 1), "\\tfrac{\\pi}{2}", 90), ((-1, 0), "\\pi", 180), ((0, -1), "-\\tfrac{\\pi}{2}", -90),
]


@quiz("polar-form")
def argument(rng: random.Random) -> Question:
    (x, y), good, deg = rng.choice(_ANGLES)
    k = rng.randint(1, 4)
    others = [t for _, t, _ in _ANGLES if t != good]
    opts = rng.sample(others, 3) + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"What is the principal argument $\\operatorname{{Arg}} z \\in (-\\pi, \\pi]$ of $z = {_c(k * x, k * y)}$?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"Plot it: $z$ is at $({k * x}, {k * y})$, "
                  f"{'on an axis' if 0 in (x, y) else 'in quadrant ' + {(1, 1): 'I', (-1, 1): 'II', (-1, -1): 'III', (1, -1): 'IV'}[(x, y)]}. "
                  f"The angle from the positive real axis is ${deg}^\\circ = {good}$. "
                  f"(Beware: $\\arctan(y/x)$ alone gets quadrants II and III wrong.)"),
    )


@quiz("polar-form")
def de_moivre(rng: random.Random) -> Question:
    base = rng.choice([(1, 1), (1, -1), (-1, 1)])
    n = rng.randint(2, 8)
    z = complex(*base) ** n
    re, im = round(z.real), round(z.imag)
    r2 = "\\sqrt2"
    theta = {(1, 1): "\\tfrac{\\pi}{4}", (1, -1): "-\\tfrac{\\pi}{4}", (-1, 1): "\\tfrac{3\\pi}{4}"}[base]
    modulus = str(2 ** (n // 2)) if n % 2 == 0 else f"{2 ** (n // 2) if n > 1 else ''}{r2}"
    return Question(
        prompt=f"Use De Moivre's theorem to compute $({_c(*base)})^{{{n}}}$. Give $(\\text{{Re}}, \\text{{Im}})$.",
        kind="vector", answer=(re, im), placeholder="(re, im)",
        solution=(f"In polar form ${_c(*base)} = {r2}\\,e^{{i\\theta}}$ with $\\theta = {theta}$. "
                  f"Raise to the power {n}: the modulus becomes $({r2})^{{{n}}} = {modulus}$ "
                  f"and the angle becomes ${n}\\theta$. Converting back gives ${_c(re, im)}$."),
    )


@quiz("polar-form")
def polar_to_rect(rng: random.Random) -> Question:
    r = rng.choice([2, 4, 6, 8, 10])
    t, cos, sin, tt = rng.choice([
        (0, 1, 0, "0"), (90, 0, 1, "\\tfrac{\\pi}{2}"), (180, -1, 0, "\\pi"), (270, 0, -1, "\\tfrac{3\\pi}{2}"),
        (60, Fraction(1, 2), None, "\\tfrac{\\pi}{3}"), (120, Fraction(-1, 2), None, "\\tfrac{2\\pi}{3}"),
        (240, Fraction(-1, 2), None, "\\tfrac{4\\pi}{3}"), (300, Fraction(1, 2), None, "\\tfrac{5\\pi}{3}"),
    ])
    re = r * cos
    return Question(
        prompt=f"Write $z = {r}\\,e^{{i{tt}}}$ in the form $a + bi$. What is $a$, the real part?",
        kind="number", answer=re, placeholder="a",
        solution=(f"$z = r(\\cos\\theta + i\\sin\\theta)$, so $a = {r}\\cos {tt} = {r}\\cdot {_frac(Fraction(cos))} = {_frac(Fraction(re))}$."),
    )


# ---------------------------------------------------------------------------
# Roots of unity
# ---------------------------------------------------------------------------

@quiz("roots-of-unity")
def root_spacing(rng: random.Random) -> Question:
    n = rng.choice([3, 4, 5, 6, 8, 9, 10, 12])
    w = rng.choice([1, 8, 16, -1, 27])
    return Question(
        prompt=(f"The {n} solutions of $z^{{{n}}} = {w}$ lie evenly round a circle. What is the angle (in degrees) "
                f"between neighbouring solutions?"),
        kind="number", answer=Fraction(360, n), placeholder="degrees",
        solution=(f"Multiplying by $e^{{2\\pi i/{n}}}$ moves from one root to the next, so they are $360^\\circ/{n} = "
                  f"{_frac(Fraction(360, n))}^\\circ$ apart. The right-hand side only changes the radius and the starting angle."),
    )


@quiz("roots-of-unity")
def power_sum(rng: random.Random) -> Question:
    n = rng.choice([3, 4, 5, 6, 8])
    k = rng.choice([1, 2, 3, n, 2 * n, n + 1])
    ans = n if k % n == 0 else 0
    return Question(
        prompt=(f"Let $\\omega = e^{{2\\pi i/{n}}}$. Compute $\\displaystyle\\sum_{{j=0}}^{{{n - 1}}} \\omega^{{{k}j}}$."),
        kind="number", answer=ans, placeholder="value",
        solution=(f"This is a geometric series with ratio $\\omega^{{{k}}}$. " +
                  (f"Since ${n}$ divides ${k}$, $\\omega^{{{k}}} = 1$ and every term is 1: the sum is ${n}$."
                   if ans else
                   f"Since ${n} \\nmid {k}$, the ratio is not 1, so the sum is $\\frac{{1 - \\omega^{{{k}\\cdot{n}}}}}{{1 - \\omega^{{{k}}}}} = "
                   f"\\frac{{1 - 1}}{{1 - \\omega^{{{k}}}}} = 0$. Geometrically: the points are balanced about the origin (their centroid is 0).")),
    )


@quiz("roots-of-unity")
def which_is_root(rng: random.Random) -> Question:
    n, w, good, bad = rng.choice([
        (3, 8, "-1 + \\sqrt3\\,i", ["1 + \\sqrt3\\,i", "-2i", "2 + 2i"]),
        (3, -8, "1 + \\sqrt3\\,i", ["-1 + \\sqrt3\\,i", "2i", "-1 - i"]),
        (4, 16, "2i", ["1 + i", "-4", "2 + 2i"]),
        (4, -4, "1 + i", ["\\sqrt2\\, i", "-2", "2i"]),
        (6, 1, "\\tfrac12 + \\tfrac{\\sqrt3}{2}i", ["\\tfrac{\\sqrt3}{2} + \\tfrac12 i", "\\tfrac{\\sqrt2}{2}(1 + i)", "2i"]),
        (2, -9, "3i", ["-3", "3", "9i"]),
    ])
    opts = bad + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"Which of these is a solution of $z^{{{n}}} = {w}$?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"A root must have modulus $|{w}|^{{1/{n}}}$ and an argument $\\theta$ with ${n}\\theta \\equiv \\operatorname{{Arg}}({w}) \\pmod{{2\\pi}}$. "
                  f"Only ${good}$ passes both tests: raise it to the power {n} to check."),
    )


# ---------------------------------------------------------------- extra question types

@quiz("complex-arithmetic")
def quadratic_complex_roots(rng: random.Random) -> Question:
    p, q = rng.randint(-4, 4), rng.randint(1, 5)
    b, c = -2 * p, p * p + q * q  # roots p ± qi
    disc = b * b - 4 * c
    bt = "" if b == 0 else (f" + {b}z" if b > 0 else f" - {-b}z").replace(" 1z", " z")
    return Question(
        prompt=f"Solve $z^2{bt} + {c} = 0$. Give the root with **positive** imaginary part as $(\\text{{re}}, \\text{{im}})$.",
        kind="vector", answer=(p, q), placeholder="(re, im)",
        solution=(f"Quadratic formula: $z = \\frac{{{-b} \\pm \\sqrt{{{disc}}}}}{{2}}$. The discriminant is negative, and "
                  f"$\\sqrt{{{disc}}} = {2 * q}i$, so $z = {p} \\pm {q}i$. Complex roots of a real polynomial come in conjugate pairs. "
                  f"The one asked for is ${_c(p, q)}$."),
    )


@quiz("polar-form")
def multiply_polar(rng: random.Random) -> Question:
    r1, r2 = rng.randint(1, 5), rng.randint(1, 5)
    t1, t2 = rng.choice([30, 45, 60, 90, 120, 135, 150]), rng.choice([30, 45, 60, 90, 120, 150, 210])
    ask = rng.choice(["mod", "arg"])
    t = (t1 + t2) % 360
    ans = r1 * r2 if ask == "mod" else t
    return Question(
        prompt=(f"$z = {r1}e^{{i\\,{t1}°}}$ and $w = {r2}e^{{i\\,{t2}°}}$. What is the "
                + ("modulus $|zw|$?" if ask == "mod" else "argument of $zw$, in degrees in $[0°, 360°)$?")),
        kind="number", answer=ans, placeholder="modulus" if ask == "mod" else "degrees",
        solution=(f"Multiplying in polar form multiplies the moduli and adds the arguments: "
                  f"$zw = {r1 * r2}e^{{i({t1}° + {t2}°)}} = {r1 * r2}e^{{i\\,{t}°}}$. So $|zw| = {r1 * r2}$ and $\\arg(zw) = {t}°$."),
    )


@quiz("roots-of-unity")
def primitive_roots_count(rng: random.Random) -> Question:
    import math
    n = rng.choice([3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20])
    ks = [k for k in range(1, n + 1) if math.gcd(k, n) == 1]
    return Question(
        prompt=f"How many of the ${n}$th roots of unity are **primitive**, i.e. not also an $m$th root of unity for some smaller $m$?",
        kind="number", answer=len(ks), placeholder="count",
        solution=(f"$e^{{2\\pi ik/{n}}}$ is primitive iff $\\gcd(k, {n}) = 1$, since otherwise it's a root of unity of order ${n}/\\gcd(k, {n})$. "
                  f"The valid $k$ are ${', '.join(map(str, ks))}$: $\\varphi({n}) = {len(ks)}$ primitive roots."),
    )
