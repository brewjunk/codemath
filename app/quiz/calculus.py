from __future__ import annotations

import random
import re

from . import Question, quiz


def _term(coef: int, power: int, first: bool = False) -> str:
    """TeX for coef*x^power with tidy signs."""
    sign = "-" if coef < 0 else ("" if first else "+")
    c = abs(coef)
    if power == 0:
        body = f"{c}"
    else:
        body = ("" if c == 1 else f"{c}") + ("x" if power == 1 else f"x^{{{power}}}")
    return f"{sign} {body}".strip() if first else f" {sign} {body}"


@quiz("derivatives")
def power_rule(rng: random.Random) -> Question:
    p1, p2 = sorted(rng.sample(range(2, 7), 2), reverse=True)
    a, b = rng.choice([1, 2, 3, 4, 5]), rng.choice([-5, -4, -3, -2, 2, 3, 4, 5])
    k = rng.randint(-9, 9)
    f = _term(a, p1, True) + _term(b, p2) + (_term(k, 0) if k else "")
    df = _term(a * p1, p1 - 1, True) + _term(b * p2, p2 - 1)
    return Question(
        prompt=f"Differentiate $f(x) = {f}$.",
        kind="expr",
        answer=f"{a * p1}*x^{p1 - 1} + ({b * p2})*x^{p2 - 1}",
        placeholder="e.g. 3x^2 - 4x",
        solution=(
            "Apply the power rule $\\frac{d}{dx}x^n = nx^{n-1}$ to each term; the constant "
            f"vanishes:\n\n$$f'(x) = {df}$$"
        ),
    )


_CHAIN = [
    # (f TeX, f sympy, f' TeX, f' sympy, note)
    ("\\sin({a}x)", "sin({a}*x)", "{a}\\cos({a}x)", "{a}*cos({a}*x)", "outer $\\sin$, inner ${a}x$"),
    ("e^{{{a}x}}", "exp({a}*x)", "{a}e^{{{a}x}}", "{a}*exp({a}*x)", "outer $e^u$, inner ${a}x$"),
    ("(x^2 + {a})^3", "(x^2+{a})^3", "6x(x^2 + {a})^2", "6*x*(x^2+{a})^2", "outer $u^3$, inner $x^2+{a}$"),
    ("\\cos(x^2 + {a})", "cos(x^2+{a})", "-2x\\sin(x^2 + {a})", "-2*x*sin(x^2+{a})", "outer $\\cos$, inner $x^2+{a}$"),
]


@quiz("derivatives")
def chain_rule(rng: random.Random) -> Question:
    a = rng.randint(2, 6)
    f, _fs, df, dfs, note = (s.format(a=a) for s in rng.choice(_CHAIN))
    return Question(
        prompt=f"Differentiate $f(x) = {f}$.",
        kind="expr",
        answer=dfs,
        placeholder="e.g. 2cos(2x)",
        solution=(
            f"Chain rule ({note}): differentiate the outside, keep the inside, then multiply by "
            f"the derivative of the inside.\n\n$$f'(x) = {df}$$"
        ),
    )


@quiz("derivatives")
def slope_at_point(rng: random.Random) -> Question:
    a, b, c = rng.choice([1, 2, 3]), rng.randint(-4, 4), rng.randint(-5, 5)
    x0 = rng.randint(-3, 3)
    slope = 3 * a * x0 ** 2 + 2 * b * x0
    f = _term(a, 3, True) + (_term(b, 2) if b else "") + (_term(c, 0) if c else "")
    df = _term(3 * a, 2, True) + (_term(2 * b, 1) if b else "")
    return Question(
        prompt=f"What is the slope of the tangent to $y = {f}$ at $x = {x0}$?",
        kind="number",
        answer=slope,
        placeholder="slope",
        solution=f"$$y' = {df}, \\qquad y'({x0}) = {slope}.$$",
    )


# ---------------------------------------------------------------------------
# Shared helpers
# ---------------------------------------------------------------------------
from fractions import Fraction  # noqa: E402


def _frac(q: Fraction) -> str:
    """TeX for a fraction, with the sign out front."""
    q = Fraction(q)
    if q.denominator == 1:
        return str(q.numerator)
    sign = "-" if q < 0 else ""
    return f"{sign}\\tfrac{{{abs(q.numerator)}}}{{{q.denominator}}}"


def _signed(n: int, first: bool = False) -> str:
    """'+ 3' / '- 3' style constants."""
    if first:
        return str(n)
    return f"- {abs(n)}" if n < 0 else f"+ {n}"


def _nz(rng: random.Random, lo: int, hi: int) -> int:
    while True:
        v = rng.randint(lo, hi)
        if v:
            return v


# ---------------------------------------------------------------------------
# Limits
# ---------------------------------------------------------------------------

@quiz("limits")
def limit_by_factoring(rng: random.Random) -> Question:
    a, b = _nz(rng, -5, 5), _nz(rng, -5, 5)
    while b == -a:
        b = _nz(rng, -5, 5)
    # (x - a)(x + b) = x^2 + (b - a)x - ab
    lin, const = b - a, -a * b
    num = "x^2" + (f" {_signed(lin)}x" if lin not in (0, 1, -1) else (" + x" if lin == 1 else " - x" if lin == -1 else "")) \
        + (f" {_signed(const)}" if const else "")
    den = f"x {_signed(-a)}"
    return Question(
        prompt=f"Evaluate $\\displaystyle\\lim_{{x\\to {a}}} \\frac{{{num}}}{{{den}}}$.",
        kind="number", answer=a + b, placeholder="limit",
        solution=(f"Plugging in gives $\\tfrac00$, so factor: ${num} = (x {_signed(-a)})(x {_signed(b)})$. "
                  f"Cancel the common factor (allowed since $x \\ne {a}$ in the limit):\n\n"
                  f"$$\\lim_{{x\\to {a}}} (x {_signed(b)}) = {a} {_signed(b)} = {a + b}.$$"),
    )


@quiz("limits")
def limit_at_infinity(rng: random.Random) -> Question:
    p, s = _nz(rng, -6, 6), rng.randint(1, 7)
    q, r, t = rng.randint(-9, 9), rng.randint(-9, 9), _nz(rng, -9, 9)
    num = f"{p}x^2 {_signed(q)}x {_signed(r)}"
    den = f"{s}x^2 {_signed(t)}"
    ans = Fraction(p, s)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\lim_{{x\\to\\infty}} \\frac{{{num}}}{{{den}}}$.",
        kind="number", answer=ans, placeholder="e.g. 3/2",
        solution=(f"Divide top and bottom by $x^2$, the highest power. Every term with $1/x$ or $1/x^2$ vanishes, "
                  f"leaving the ratio of leading coefficients:\n\n$$\\frac{{{p}}}{{{s}}} = {_frac(ans)}.$$"),
    )


@quiz("limits")
def limit_sin_ratio(rng: random.Random) -> Question:
    k, m = rng.randint(2, 9), rng.randint(2, 9)
    ans = Fraction(k, m)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\lim_{{x\\to 0}} \\frac{{\\sin({k}x)}}{{{m}x}}$.",
        kind="number", answer=ans, placeholder="e.g. 3/2",
        solution=(f"Rewrite to use $\\lim_{{u\\to0}} \\frac{{\\sin u}}{{u}} = 1$ with $u = {k}x$:\n\n"
                  f"$$\\frac{{\\sin({k}x)}}{{{m}x}} = \\frac{{{k}}}{{{m}}}\\cdot\\frac{{\\sin({k}x)}}{{{k}x}} "
                  f"\\;\\to\\; \\frac{{{k}}}{{{m}}}\\cdot 1 = {_frac(ans)}.$$"),
    )


# ---------------------------------------------------------------------------
# Integrals
# ---------------------------------------------------------------------------

@quiz("integrals")
def definite_polynomial(rng: random.Random) -> Question:
    p, q = rng.choice([3, 6, -3]), rng.randint(-4, 4)
    a, b = sorted(rng.sample(range(-2, 4), 2))
    F = lambda x: Fraction(p, 3) * x ** 3 + q * x  # noqa: E731
    val = F(b) - F(a)
    poly = f"{p}x^2" + (f" {_signed(q)}" if q else "")
    Ftex = (f"{p // 3}x^3" if p % 3 == 0 else f"\\tfrac{{{p}}}{{3}}x^3") + (f" {_signed(q)}x" if q else "")
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_{{{a}}}^{{{b}}} ({poly})\\,dx$.",
        kind="number", answer=val, placeholder="value",
        solution=(f"An antiderivative is $F(x) = {Ftex}$. By the Fundamental Theorem,\n\n"
                  f"$$F({b}) - F({a}) = {_frac(F(b))} - ({_frac(F(a))}) = {_frac(val)}.$$"),
    )


_LONE_X = re.compile(r"(?<![a-z])x(?![a-z])")

_FTC = [
    ("t^3 + {k}t", "x^3 + {k}*x", "x^3 + {k}x"),
    ("\\cos({k}t)", "cos({k}*x)", "\\cos({k}x)"),
    ("e^{{{k}t}}", "exp({k}*x)", "e^{{{k}x}}"),
    ("\\sqrt{{t + {k}}}", "sqrt(x + {k})", "\\sqrt{{x + {k}}}"),
]


@quiz("integrals")
def ftc_derivative(rng: random.Random) -> Question:
    k = rng.randint(2, 6)
    g_t, g_sym, g_x = (s.format(k=k) for s in rng.choice(_FTC))
    if rng.random() < 0.5:
        return Question(
            prompt=f"Find $\\displaystyle\\frac{{d}}{{dx}} \\int_{{1}}^{{x}} \\left({g_t}\\right)dt$.",
            kind="expr", answer=g_sym, placeholder="in terms of x",
            solution=(f"By the Fundamental Theorem of Calculus (part 1), differentiating an integral with variable "
                      f"upper limit returns the integrand at that limit:\n\n$$\\frac{{d}}{{dx}}\\int_1^x {g_t}\\,dt = {g_x}.$$"),
        )
    # Upper limit x^2: chain rule
    inner_sym = _LONE_X.sub("(x^2)", g_sym)
    inner_tex = _LONE_X.sub("x^2", g_x).replace("x^2^3", "x^6")
    return Question(
        prompt=f"Find $\\displaystyle\\frac{{d}}{{dx}} \\int_{{0}}^{{x^2}} \\left({g_t}\\right)dt$.",
        kind="expr", answer=f"2*x*({inner_sym})", placeholder="in terms of x",
        solution=(f"Let $G(u) = \\int_0^u {g_t}\\,dt$, so $G'(u)$ is the integrand at $u$. We want $\\frac{{d}}{{dx}}G(x^2)$, "
                  f"which by the chain rule is $G'(x^2)\\cdot 2x$:\n\n$$2x\\,\\big({inner_tex}\\big).$$"),
    )


@quiz("integrals")
def riemann_sum(rng: random.Random) -> Question:
    c = rng.randint(0, 3)
    b = rng.choice([2, 4])
    n = rng.choice([2, 4])
    side = rng.choice(["left", "right"])
    dx = Fraction(b, n)
    xs = [dx * (k if side == "left" else k + 1) for k in range(n)]
    f = lambda x: x * x + c  # noqa: E731
    total = sum(f(x) for x in xs) * dx
    fx = f"x^2 {_signed(c)}" if c else "x^2"
    pts = ", ".join(_frac(x) for x in xs)
    return Question(
        prompt=(f"Compute the **{side}** Riemann sum for $f(x) = {fx}$ on $[0, {b}]$ with $n = {n}$ "
                f"equal subintervals."),
        kind="number", answer=total, placeholder="sum",
        solution=(f"Width $\\Delta x = \\tfrac{{{b}}}{{{n}}} = {_frac(dx)}$. Sample at the {side} endpoints $x = {pts}$:\n\n"
                  f"$$\\Delta x\\sum f(x_k) = {_frac(dx)}\\,\\big({' + '.join(_frac(f(x)) for x in xs)}\\big) = {_frac(total)}.$$"),
    )


# ---------------------------------------------------------------------------
# Integration techniques
# ---------------------------------------------------------------------------

@quiz("integration-techniques")
def substitution(rng: random.Random) -> Question:
    k = rng.choice([1, 2, 3, 4, 6])
    outer = rng.choice([("\\cos", "cos", "\\sin", "sin"), ("e^", "exp", "e^", "exp"), ("\\sin", "sin", "-\\cos", "-cos")])
    o_tex, o_sym, F_tex, F_sym = outer
    coef = 2 * k  # integrand k·2x·f(x^2)
    if o_sym == "exp":
        integrand_tex, integrand = f"{coef}x\\,e^{{x^2}}", f"{coef}*x*exp(x^2)"
        F_tex_full, accept = f"{k}e^{{x^2}}", f"{k}*exp(x^2)"
    else:
        integrand_tex, integrand = f"{coef}x\\,{o_tex}(x^2)", f"{coef}*x*{o_sym}(x^2)"
        sign = "-" if F_sym.startswith("-") else ""
        F_tex_full = f"{sign}{'' if k == 1 else k}{F_tex.lstrip('-')}(x^2)"
        accept = f"{sign}{k}*{F_sym.lstrip('-')}(x^2)"
    return Question(
        prompt=f"Find $\\displaystyle\\int {integrand_tex}\\,dx$. (Leave out $+\\,C$ if you like.)",
        kind="antideriv", answer=integrand, accept=accept, placeholder="antiderivative",
        solution=(f"Substitute $u = x^2$, so $du = 2x\\,dx$ and the integral becomes "
                  f"$\\int {k}\\,{'e^u' if o_sym == 'exp' else o_tex + '(u)'}\\,du$. Integrate and substitute back:\n\n"
                  f"$$\\int {integrand_tex}\\,dx = {F_tex_full} + C.$$"),
    )


@quiz("integration-techniques")
def by_parts(rng: random.Random) -> Question:
    a = rng.randint(2, 5)
    kind = rng.choice(["exp", "sin", "cos"])
    if kind == "exp":
        tex, integrand = f"x e^{{{a}x}}", f"x*exp({a}*x)"
        F = f"\\frac{{x}}{{{a}}}e^{{{a}x}} - \\frac{{1}}{{{a * a}}}e^{{{a}x}}"
        accept, dv, v = f"x*exp({a}*x)/{a} - exp({a}*x)/{a * a}", f"e^{{{a}x}}\\,dx", f"\\tfrac1{{{a}}}e^{{{a}x}}"
    elif kind == "sin":
        tex, integrand = f"x\\sin({a}x)", f"x*sin({a}*x)"
        F = f"-\\frac{{x}}{{{a}}}\\cos({a}x) + \\frac{{1}}{{{a * a}}}\\sin({a}x)"
        accept, dv, v = f"-x*cos({a}*x)/{a} + sin({a}*x)/{a * a}", f"\\sin({a}x)\\,dx", f"-\\tfrac1{{{a}}}\\cos({a}x)"
    else:
        tex, integrand = f"x\\cos({a}x)", f"x*cos({a}*x)"
        F = f"\\frac{{x}}{{{a}}}\\sin({a}x) + \\frac{{1}}{{{a * a}}}\\cos({a}x)"
        accept, dv, v = f"x*sin({a}*x)/{a} + cos({a}*x)/{a * a}", f"\\cos({a}x)\\,dx", f"\\tfrac1{{{a}}}\\sin({a}x)"
    return Question(
        prompt=f"Find $\\displaystyle\\int {tex}\\,dx$.",
        kind="antideriv", answer=integrand, accept=accept, placeholder="antiderivative",
        solution=(f"By parts with $u = x$ (it gets simpler when differentiated) and $dv = {dv}$, so $du = dx$, $v = {v}$. "
                  f"Then $\\int u\\,dv = uv - \\int v\\,du$ gives\n\n$$\\int {tex}\\,dx = {F} + C.$$"),
    )


@quiz("integration-techniques")
def partial_fractions(rng: random.Random) -> Question:
    a, b = rng.sample([-4, -3, -2, -1, 1, 2, 3, 4, 5], 2)
    p, q = rng.randint(1, 4), rng.randint(-6, 6)
    A = Fraction(p * a + q, a - b)
    B = Fraction(p * b + q, b - a)
    num = f"{'' if p == 1 else p}x {_signed(q)}" if q else f"{'' if p == 1 else p}x"
    return Question(
        prompt=(f"Write $\\dfrac{{{num}}}{{(x {_signed(-a)})(x {_signed(-b)})}} = \\dfrac{{A}}{{x {_signed(-a)}}} + "
                f"\\dfrac{{B}}{{x {_signed(-b)}}}$. Give $(A, B)$."),
        kind="vector", answer=(float(A), float(B)), placeholder="(A, B)",
        solution=(f"Multiply through: ${num} = A(x {_signed(-b)}) + B(x {_signed(-a)})$. "
                  f"Cover-up: put $x = {a}$ to get $A = \\frac{{{p * a + q}}}{{{a - b}}} = {_frac(A)}$; "
                  f"put $x = {b}$ to get $B = \\frac{{{p * b + q}}}{{{b - a}}} = {_frac(B)}$."),
    )


# ---------------------------------------------------------------------------
# Differential equations
# ---------------------------------------------------------------------------

@quiz("differential-equations")
def exponential_ivp(rng: random.Random) -> Question:
    k = _nz(rng, -3, 3)
    y0 = _nz(rng, -5, 6)
    ky = "y" if k == 1 else "-y" if k == -1 else f"{k}y"
    kx = "x" if k == 1 else "-x" if k == -1 else f"{k}x"
    return Question(
        prompt=f"Solve $y' = {ky}$ with $y(0) = {y0}$. Give $y$ as a function of $x$.",
        kind="expr", answer=f"{y0}*exp({k}*x)", placeholder="e.g. 3e^(2x)",
        solution=(f"Separate: $\\frac{{dy}}{{y}} = {k}\\,dx$, so $\\ln|y| = {kx} + c$ and $y = Ce^{{{kx}}}$. "
                  f"The initial condition gives $C = y(0) = {y0}$:\n\n$$y = {y0}e^{{{kx}}}.$$"),
    )


@quiz("differential-equations")
def euler_steps(rng: random.Random) -> Question:
    a, b = rng.randint(1, 2), rng.choice([0, 1])
    y0 = rng.randint(1, 3)
    h = Fraction(1, 2)
    f = lambda x, y: a * x + b * y  # noqa: E731
    x, y, rows = Fraction(0), Fraction(y0), []
    for _ in range(2):
        slope = f(x, y)
        ny = y + h * slope
        rows.append(f"$y \\leftarrow {_frac(y)} + \\tfrac12({_frac(slope)}) = {_frac(ny)}$ at $x = {_frac(x + h)}$")
        x, y = x + h, ny
    rhs = (f"{'' if a == 1 else a}x" + (" + y" if b else ""))
    return Question(
        prompt=(f"Use Euler's method with step $h = \\tfrac12$ on $y' = {rhs}$, $y(0) = {y0}$. "
                f"Estimate $y(1)$."),
        kind="number", answer=y, placeholder="estimate",
        solution="Each step: $y_{n+1} = y_n + h\\,f(x_n, y_n)$.\n\n1. " + rows[0] + "\n2. " + rows[1]
                 + f"\n\nSo $y(1) \\approx {_frac(y)}$.",
    )


@quiz("differential-equations")
def which_solves(rng: random.Random) -> Question:
    a = rng.choice([-4, -2, 2, 4, 6])
    half = a // 2
    good = f"e^{{{half}x^2}}"
    wrong = [f"e^{{{-half}x^2}}", f"e^{{{a}x}}", f"{half}x^2", f"e^{{{a}x^2}}"]
    opts = rng.sample(wrong, 3) + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"Which function solves $y' = {a}xy$?",
        kind="choice", answer=opts.index(good), choices=[f"$y = {o}$" for o in opts],
        solution=(f"Separable: $\\frac{{dy}}{{y}} = {a}x\\,dx \\Rightarrow \\ln|y| = {half}x^2 + c$, so "
                  f"$y = Ce^{{{half}x^2}}$. Check: $\\frac{{d}}{{dx}}e^{{{half}x^2}} = {a}x\\,e^{{{half}x^2}} = {a}xy$. ✓"),
    )


# ---------------------------------------------------------------------------
# Sequences & series
# ---------------------------------------------------------------------------

@quiz("series")
def geometric_sum(rng: random.Random) -> Question:
    a = rng.randint(1, 9)
    num, den = rng.choice([(1, 2), (1, 3), (2, 3), (1, 4), (3, 4), (-1, 2), (-1, 3), (2, 5)])
    r = Fraction(num, den)
    total = a / (1 - r)
    return Question(
        prompt=f"Find $\\displaystyle\\sum_{{n=0}}^{{\\infty}} {a}\\left({_frac(r)}\\right)^n$.",
        kind="number", answer=total, placeholder="sum",
        solution=(f"Geometric with first term ${a}$ and ratio $r = {_frac(r)}$; since $|r| < 1$ it converges to\n\n"
                  f"$$\\frac{{a}}{{1 - r}} = \\frac{{{a}}}{{1 - ({_frac(r)})}} = {_frac(total)}.$$"),
    )


@quiz("series")
def maclaurin_coefficient(rng: random.Random) -> Question:
    c = rng.choice([2, 3, -2, -1])
    k = rng.randint(2, 4)
    from math import factorial
    coef = Fraction(c ** k, factorial(k))
    return Question(
        prompt=f"What is the coefficient of $x^{{{k}}}$ in the Maclaurin series of $e^{{{c}x}}$?",
        kind="number", answer=coef, placeholder="e.g. 4/3",
        solution=(f"Substitute $u = {c}x$ into $e^u = \\sum \\frac{{u^n}}{{n!}}$. The $x^{{{k}}}$ term is "
                  f"$\\frac{{({c}x)^{{{k}}}}}{{{k}!}} = \\frac{{{c ** k}}}{{{factorial(k)}}}x^{{{k}}}$, so the coefficient is "
                  f"${_frac(coef)}$."),
    )


_CONVERGENT = [
    ("\\sum \\frac{1}{n^2}", "a $p$-series with $p = 2 > 1$"),
    ("\\sum \\left(\\frac{2}{3}\\right)^n", "geometric with $|r| = \\frac23 < 1$"),
    ("\\sum \\frac{1}{n!}", "the ratio test gives $\\frac{1}{n+1} \\to 0 < 1$"),
    ("\\sum \\frac{(-1)^n}{n}", "alternating, with terms decreasing to $0$"),
    ("\\sum \\frac{1}{n^3 + 1}", "comparison with $\\sum \\frac{1}{n^3}$"),
]
_DIVERGENT = [
    "\\sum \\frac{1}{n}", "\\sum \\frac{1}{\\sqrt n}", "\\sum \\frac{n}{n+1}", "\\sum (-1)^n",
    "\\sum \\left(\\frac{3}{2}\\right)^n", "\\sum \\frac{1}{2n + 1}",
]


@quiz("series")
def which_converges(rng: random.Random) -> Question:
    good, why = rng.choice(_CONVERGENT)
    opts = rng.sample(_DIVERGENT, 3) + [good]
    rng.shuffle(opts)
    return Question(
        prompt="Exactly one of these series converges. Which one?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"${good}$ converges: {why}. The others diverge: the terms don't tend to $0$, or they behave "
                  "like the harmonic series $\\sum \\frac1n$ (or $\\sum\\frac{1}{\\sqrt n}$, a $p$-series with $p \\le 1$)."),
    )
