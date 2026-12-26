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
    num = _terms((p, "x^2"), (q, "x"), (r, ""))
    den = _terms((s, "x^2"), (t, ""))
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
    while p * a + q == 0 or p * b + q == 0:  # a cancelling factor makes the decomposition trivial
        q = rng.randint(-6, 6)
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
    kdx = "dx" if k == 1 else "-dx" if k == -1 else f"{k}\\,dx"
    return Question(
        prompt=f"Solve $y' = {ky}$ with $y(0) = {y0}$. Give $y$ as a function of $x$.",
        kind="expr", answer=f"{y0}*exp({k}*x)", placeholder="e.g. 3e^(2x)",
        solution=(f"Separate: $\\frac{{dy}}{{y}} = {kdx}$, so $\\ln|y| = {kx} + c$ and $y = Ce^{{{kx}}}$. "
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



def _terms(*pairs) -> str:
    """Clean TeX for a sum of coef*symbol terms: _terms((3, "x^2"), (-1, "xy"), (0, "y"), (5, "")) -> 3x^2 - xy + 5."""
    out = ""
    for c, sym in pairs:
        if c == 0:
            continue
        mag = abs(c)
        body = (str(mag) if mag != 1 or not sym else "") + sym
        out += (" - " if c < 0 else " + ") if out else ("-" if c < 0 else "")
        out += body
    return out or "0"


def _ex(r: int, var: str = "t") -> str:
    """Exponent TeX for e^{r t}: 1 -> t, -1 -> -t."""
    return var if r == 1 else f"-{var}" if r == -1 else f"{r}{var}"

# ---------------------------------------------------------------------------
# Applications of derivatives
# ---------------------------------------------------------------------------

@quiz("applications-derivatives")
def stationary_point(rng: random.Random) -> Question:
    # f(x) = 2x^3 + B x^2 + C x with f'(x) = 6(x - p)(x - q), integer stationary points p < q
    p = rng.randint(-4, 2)
    q = p + rng.randint(1, 4)
    B, C = -3 * (p + q), 6 * p * q
    ask = rng.choice(["max", "min"])
    ans = p if ask == "max" else q
    fac = lambda r: "x" if r == 0 else f"(x {'-' if r > 0 else '+'} {abs(r)})"
    return Question(
        prompt=f"$f(x) = {_terms((2, 'x^3'), (B, 'x^2'), (C, 'x'))}$. At which $x$ does $f$ have a local **{'maximum' if ask == 'max' else 'minimum'}**?",
        kind="number", answer=ans, placeholder="x",
        solution=(f"$f'(x) = {_terms((6, 'x^2'), (2 * B, 'x'), (C, ''))} = 6{fac(p)}{fac(q)}$, so the stationary points are $x = {p}$ and $x = {q}$. "
                  f"$f''(x) = {_terms((12, 'x'), (2 * B, ''))}$, so $f''({p}) = {12 * p + 2 * B} < 0$ (a max) and $f''({q}) = {12 * q + 2 * B} > 0$ (a min). "
                  f"The local {ask} is at $x = {ans}$."),
    )


@quiz("applications-derivatives")
def optimise_fence(rng: random.Random) -> Question:
    kind = rng.choice(["river", "product"])
    if kind == "river":
        L = rng.choice([40, 60, 80, 100, 120, 200])
        # fence 3 sides of a rectangle against a river: 2x + y = L, area x y = x(L - 2x), max at x = L/4
        area = Fraction(L, 4) * (L - 2 * Fraction(L, 4))
        return Question(
            prompt=f"A farmer has {L} m of fence to enclose a rectangle against a straight river (no fence needed on the river side). What is the largest possible area, in m²?",
            kind="number", answer=area, placeholder="m²",
            solution=(f"Let the sides perpendicular to the river be $x$, so the parallel side is ${L} - 2x$. "
                      f"$A(x) = x({L} - 2x)$, so $A'(x) = {L} - 4x = 0$ gives $x = {_frac(Fraction(L, 4))}$. "
                      f"Then $A = {_frac(Fraction(L, 4))}\\cdot{_frac(L - 2 * Fraction(L, 4))} = {_frac(area)}$ m². ($A'' = -4 < 0$, so it's a max.)"),
        )
    S = rng.choice([10, 12, 16, 20, 24, 30])
    return Question(
        prompt=f"Two positive numbers sum to {S}. What is the largest possible value of their product?",
        kind="number", answer=Fraction(S * S, 4), placeholder="product",
        solution=(f"$P(x) = x({S} - x)$, so $P'(x) = {S} - 2x = 0$ gives $x = {_frac(Fraction(S, 2))}$. "
                  f"The maximum product is $({_frac(Fraction(S, 2))})^2 = {_frac(Fraction(S * S, 4))}$."),
    )


@quiz("applications-derivatives")
def newton_step(rng: random.Random) -> Question:
    a = rng.choice([2, 3, 5, 6, 7, 10])
    x0 = rng.choice([1, 2, 3])
    x1 = Fraction(x0) - Fraction(x0 * x0 - a, 2 * x0)
    return Question(
        prompt=f"Apply one step of Newton's method to $f(x) = x^2 - {a}$, starting from $x_0 = {x0}$. What is $x_1$? (Give an exact fraction.)",
        kind="number", answer=x1, placeholder="x₁",
        solution=(f"$x_1 = x_0 - \\frac{{f(x_0)}}{{f'(x_0)}} = {x0} - \\frac{{{x0 * x0 - a}}}{{{2 * x0}}} = {_frac(x1)}$ "
                  f"$\\approx {float(x1):.5f}$. (The true root is $\\sqrt{{{a}}} \\approx {a ** .5:.5f}$.)"),
    )


@quiz("applications-derivatives")
def lhopital(rng: random.Random) -> Question:
    a, b = rng.randint(2, 7), rng.randint(2, 7)
    kind = rng.choice(["sin", "exp", "poly"])
    if kind == "sin":
        ans = Fraction(a, b)
        return Question(
            prompt=f"Use L'Hôpital's rule to find $\\displaystyle\\lim_{{x\\to0}} \\frac{{\\sin {a}x}}{{{b}x}}$.",
            kind="number", answer=ans, placeholder="limit",
            solution=f"The limit has the form $\\frac00$. Differentiate the top and bottom: $\\lim \\frac{{{a}\\cos {a}x}}{{{b}}} = {_frac(ans)}$.",
        )
    if kind == "exp":
        ans = Fraction(a, b)
        return Question(
            prompt=f"Use L'Hôpital's rule to find $\\displaystyle\\lim_{{x\\to0}} \\frac{{e^{{{a}x}} - 1}}{{{b}x}}$.",
            kind="number", answer=ans, placeholder="limit",
            solution=f"The limit has the form $\\frac00$. Differentiate the top and bottom: $\\lim \\frac{{{a}e^{{{a}x}}}}{{{b}}} = {_frac(ans)}$.",
        )
    ans = Fraction(3 * a * a, 2 * a)
    return Question(
        prompt=f"Find $\\displaystyle\\lim_{{x\\to{a}}} \\frac{{x^3 - {a ** 3}}}{{x^2 - {a * a}}}$.",
        kind="number", answer=ans, placeholder="limit",
        solution=f"The limit has the form $\\frac00$. L'Hôpital: $\\lim \\frac{{3x^2}}{{2x}} = \\frac{{3\\cdot{a * a}}}{{2\\cdot{a}}} = {_frac(ans)}$.",
    )


# ---------------------------------------------------------------------------
# Second-order ODEs
# ---------------------------------------------------------------------------

def _char_poly_tex(b: int, c: int, var: str = "y") -> str:
    return _terms((1, var + "''"), (b, var + "'"), (c, var)) + " = 0"


@quiz("second-order-odes")
def ode2_classify(rng: random.Random) -> Question:
    case = rng.choice(["real", "repeated", "complex"])
    if case == "real":
        r1, r2 = rng.sample([-4, -3, -2, -1, 1, 2, 3], 2)
        b, c = -(r1 + r2), r1 * r2
        why = f"$\\Delta = {b * b - 4 * c} > 0$: distinct real roots $r = {r1}, {r2}$, so $y = Ae^{{{_ex(r1)}}} + Be^{{{_ex(r2)}}}$."
    elif case == "repeated":
        r = rng.choice([-3, -2, -1, 1, 2, 3])
        b, c = -2 * r, r * r
        why = f"$\\Delta = 0$: a repeated root $r = {r}$, so $y = (A + Bt)e^{{{_ex(r)}}}$."
    else:
        al, be = rng.choice([-2, -1, 0, 1]), rng.randint(1, 3)
        b, c = -2 * al, al * al + be * be
        bt = "t" if be == 1 else f"{be}t"
        env = "" if al == 0 else f"e^{{{_ex(al)}}}"
        why = f"$\\Delta = {b * b - 4 * c} < 0$: complex roots $r = {al} \\pm {'' if be == 1 else be}i$, so $y = {env}(A\\cos {bt} + B\\sin {bt})$."
    choices = ["Two distinct real roots: sum of two exponentials", "A repeated real root: (A + Bt)eʳᵗ", "Complex roots: oscillation (sines and cosines)"]
    return Question(
        prompt=f"What form does the general solution of ${_char_poly_tex(b, c)}$ take?",
        kind="choice", answer=["real", "repeated", "complex"].index(case), choices=choices,
        solution=f"The characteristic equation is ${_terms((1, 'r^2'), (b, 'r'), (c, ''))} = 0$. {why}",
    )


@quiz("second-order-odes")
def ode2_ivp(rng: random.Random) -> Question:
    r1, r2 = rng.sample([-3, -2, -1, 1, 2, 3], 2)
    A, B = rng.randint(-3, 3), rng.randint(-3, 3)
    while A == 0 and B == 0:   # avoid the trivial problem y = 0
        A, B = rng.randint(-3, 3), rng.randint(-3, 3)
    y0, v0 = A + B, A * r1 + B * r2
    b, c = -(r1 + r2), r1 * r2
    return Question(
        prompt=(f"Solve ${_char_poly_tex(b, c)}$ with $y(0) = {y0}$ and $y'(0) = {v0}$. "
                f"The solution has the form $y = Ae^{{{_ex(r1)}}} + Be^{{{_ex(r2)}}}$. Enter $(A, B)$."),
        kind="vector", answer=[A, B], placeholder="A, B",
        solution=(f"$y(0) = A + B = {y0}$ and $y'(0) = {_terms((r1, 'A'), (r2, 'B'))} = {v0}$. "
                  f"Solving this pair of equations gives $A = {A}$, $B = {B}$."),
    )


@quiz("second-order-odes")
def ode2_particular(rng: random.Random) -> Question:
    b, c = rng.choice([(0, 4), (3, 2), (2, 5), (0, 9), (1, 6), (4, 3)])
    kind = rng.choice(["const", "exp"])
    if kind == "const":
        K = c * rng.randint(1, 5) * rng.choice([1, -1])
        ans = Fraction(K, c)
        return Question(
            prompt=f"Find a constant particular solution $y_p$ of ${_terms((1, chr(121) + chr(39) * 2), (b, chr(121) + chr(39)), (c, 'y'))} = {K}$.",
            kind="number", answer=ans, placeholder="y_p",
            solution=f"Try $y_p = C$: then $y_p' = y_p'' = 0$, so ${c}C = {K}$ and $C = {_frac(ans)}$.",
        )
    k = rng.choice([1, 2, 3])
    M = rng.randint(1, 4) * (k * k + b * k + c)
    ans = Fraction(M, k * k + b * k + c)
    return Question(
        prompt=f"Find $C$ so that $y_p = Ce^{{{_ex(k)}}}$ solves ${_terms((1, chr(121) + chr(39) * 2), (b, chr(121) + chr(39)), (c, 'y'))} = {M}e^{{{_ex(k)}}}$.",
        kind="number", answer=ans, placeholder="C",
        solution=(f"Substitute: each derivative brings down a factor ${k}$, so $({k * k} + {b * k} + {c})Ce^{{{_ex(k)}}} = {k * k + b * k + c}Ce^{{{_ex(k)}}} = {M}e^{{{_ex(k)}}}$, "
                  f"so $C = {_frac(ans)}$."),
    )


# ---------------------------------------------------------------------------
# Partial derivatives
# ---------------------------------------------------------------------------

@quiz("partial-derivatives")
def partial_poly(rng: random.Random) -> Question:
    a, b, c = _nz(rng, -4, 5), _nz(rng, -4, 5), rng.randint(1, 6)
    p, q = rng.randint(2, 3), rng.randint(1, 2)
    wrt = rng.choice(["x", "y"])
    pw = lambda v, n: "" if n == 0 else v if n == 1 else f"{v}^{n}"
    f_tex = _terms((a, pw("x", p) + pw("y", q)), (b, "x" + pw("y", q + 1)), (c, "x"))
    if wrt == "x":
        ans = f"{a * p}*x^{p - 1}*y^{q} + ({b})*y^{q + 1} + {c}"
        sol = f"Treat $y$ as a constant: $\\frac{{\\partial f}}{{\\partial x}} = {_terms((a * p, pw('x', p - 1) + pw('y', q)), (b, pw('y', q + 1)), (c, ''))}$."
    else:
        ans = f"{a * q}*x^{p}*y^{q - 1} + ({b * (q + 1)})*x*y^{q}"
        sol = f"Treat $x$ as a constant: $\\frac{{\\partial f}}{{\\partial y}} = {_terms((a * q, pw('x', p) + pw('y', q - 1)), (b * (q + 1), 'x' + pw('y', q)))}$. The ${_terms((c, 'x'))}$ term is constant, so it vanishes."
    return Question(
        prompt=f"Find $\\dfrac{{\\partial f}}{{\\partial {wrt}}}$ for $f(x, y) = {f_tex}$.",
        kind="expr", answer=ans, placeholder="in x and y",
        solution=sol,
    )


@quiz("partial-derivatives")
def gradient_at_point(rng: random.Random) -> Question:
    a, b, c = _nz(rng, -3, 4), _nz(rng, -3, 4), _nz(rng, -3, 4)
    x0, y0 = rng.choice([(x, y) for x in range(-2, 3) for y in range(-2, 3) if (x, y) != (0, 0)])
    # f = a x^2 + b x y + c y^2
    g = [2 * a * x0 + b * y0, b * x0 + 2 * c * y0]
    return Question(
        prompt=f"Find $\\nabla f({x0}, {y0})$ for $f(x, y) = {_terms((a, 'x^2'), (b, 'xy'), (c, 'y^2'))}$.",
        kind="vector", answer=g, placeholder="fx, fy",
        solution=(f"$f_x = {_terms((2 * a, 'x'), (b, 'y'))}$ and $f_y = {_terms((b, 'x'), (2 * c, 'y'))}$. "
                  f"At $({x0}, {y0})$: $\\nabla f = ({g[0]}, {g[1]})$."),
    )


@quiz("partial-derivatives")
def classify_critical(rng: random.Random) -> Question:
    a, c = rng.choice([1, 2, 3, -1, -2]), rng.choice([1, 2, 3, -1, -2])
    b = rng.choice([0, 0, 1, -1, 2])
    # f = a x^2 + 2b xy + c y^2 ; Hessian [[2a, 2b], [2b, 2c]]; D = 4(ac - b^2)
    D = 4 * (a * c - b * b)
    if D == 0:
        c += 1 if c > 0 else -1
        D = 4 * (a * c - b * b)
    kind = 2 if D < 0 else (0 if a > 0 else 1)
    names = ["Local minimum", "Local maximum", "Saddle point"]
    return Question(
        prompt=(f"$f(x, y) = {_terms((a, 'x^2'), (2 * b, 'xy'), (c, 'y^2'))}$ has a critical point at the origin. "
                "Classify it."),
        kind="choice", answer=kind, choices=names,
        solution=(f"$f_{{xx}} = {2 * a}$, $f_{{yy}} = {2 * c}$, $f_{{xy}} = {2 * b}$, so $D = f_{{xx}}f_{{yy}} - f_{{xy}}^2 = {D}$. "
                  + ("$D < 0$: saddle point." if D < 0 else f"$D > 0$ and $f_{{xx}} {'> 0' if a > 0 else '< 0'}$: {names[kind].lower()}.")),
    )


@quiz("integration-techniques")
def trig_substitution(rng: random.Random) -> Question:
    a = rng.choice([1, 2, 3, 4, 5])
    a2 = a * a
    if rng.random() < 0.5:
        return Question(
            prompt=f"Find $\\displaystyle\\int \\frac{{dx}}{{{a2} + x^2}}$.",
            kind="antideriv", answer=f"1/({a2} + x^2)", accept=f"arctan(x/{a})/{a}", placeholder="e.g. arctan(x/2)/2",
            solution=(f"Let $x = {a}\\tan\\theta$, so $dx = {a}\\sec^2\\theta\\,d\\theta$ and ${a2} + x^2 = {a2}\\sec^2\\theta$. "
                      f"The integral becomes $\\int \\frac{{{a}\\sec^2\\theta}}{{{a2}\\sec^2\\theta}}d\\theta = \\frac{{\\theta}}{{{a}}} + C$, "
                      f"which is $\\frac1{{{a}}}\\arctan\\frac{{x}}{{{a}}} + C$."),
        )
    return Question(
        prompt=f"Find $\\displaystyle\\int \\frac{{dx}}{{\\sqrt{{{a2} - x^2}}}}$.",
        kind="antideriv", answer=f"1/sqrt({a2} - x^2)", accept=f"arcsin(x/{a})", placeholder="e.g. arcsin(x/2)",
        solution=(f"Let $x = {a}\\sin\\theta$, so $dx = {a}\\cos\\theta\\,d\\theta$ and $\\sqrt{{{a2} - x^2}} = {a}\\cos\\theta$. "
                  f"The integral becomes $\\int d\\theta = \\theta + C$, which is $\\arcsin\\frac{{x}}{{{a}}} + C$."),
    )


_SERIES = [
    ("\\sum \\frac{1}{n^2}", True, "a $p$-series with $p = 2 > 1$"),
    ("\\sum \\frac{1}{\\sqrt n}", False, "a $p$-series with $p = \\tfrac12 \\le 1$"),
    ("\\sum \\frac{n}{n + 1}", False, "the terms tend to $1 \\ne 0$ (divergence test)"),
    ("\\sum \\frac{2^n}{n!}", True, "ratio test: $\\frac{a_{n+1}}{a_n} = \\frac{2}{n+1} \\to 0 < 1$"),
    ("\\sum \\frac{n!}{2^n}", False, "the terms grow without bound (ratio $\\frac{n+1}{2} \\to \\infty$)"),
    ("\\sum \\frac{(-1)^n}{n}", True, "the alternating series test ($\\frac1n$ decreases to 0), though only conditionally"),
    ("\\sum \\frac{1}{n \\ln n}", False, "integral test: $\\int \\frac{dx}{x\\ln x} = \\ln(\\ln x) \\to \\infty$"),
    ("\\sum \\frac{3n + 1}{n^3 + 2}", True, "limit comparison with $\\frac1{n^2}$ (ratio $\\to 3$)"),
    ("\\sum \\frac{n + 4}{n^2 + 1}", False, "limit comparison with $\\frac1n$ (ratio $\\to 1$), and $\\sum\\frac1n$ diverges"),
    ("\\sum \\left(\\frac{n}{2n + 1}\\right)^n", True, "root test: $\\sqrt[n]{a_n} = \\frac{n}{2n+1} \\to \\frac12 < 1$"),
    ("\\sum \\frac{n^2}{3^n}", True, "ratio test: $\\frac{a_{n+1}}{a_n} \\to \\frac13 < 1$"),
    ("\\sum \\sin\\frac{1}{n}", False, "limit comparison with $\\frac1n$, since $\\frac{\\sin(1/n)}{1/n} \\to 1$"),
    ("\\sum \\left(\\tfrac{3}{2}\\right)^n", False, "geometric with $r = \\tfrac32 \\ge 1$"),
    ("\\sum \\frac{\\cos^2 n}{n^2}", True, "comparison: $0 \\le \\frac{\\cos^2 n}{n^2} \\le \\frac1{n^2}$"),
]


@quiz("series")
def converge_or_diverge(rng: random.Random) -> Question:
    tex, conv, why = rng.choice(_SERIES)
    return Question(
        prompt=f"Does ${tex}$ (summed from $n = 1$, or $n = 2$ where needed) converge or diverge?",
        kind="choice", answer=0 if conv else 1, choices=["Converges", "Diverges"],
        solution=f"It **{'converges' if conv else 'diverges'}**: {why}.",
    )


# ---------------------------------------------------------------- extra question types for the core topics

@quiz("limits")
def continuity_k(rng: random.Random) -> Question:
    a = _nz(rng, -3, 3)
    m, c = _nz(rng, -3, 3), rng.randint(-4, 4)
    # f(x) = kx + c for x < a, and m x^2 for x >= a; continuous iff k a + c = m a^2
    k = Fraction(m * a * a - c, a)
    csig = f" {_signed(c)}" if c else ""
    return Question(
        prompt=(f"For which $k$ is $f(x) = \\begin{{cases}} kx{csig} & x < {a} \\\\ {_term(m, 2, True)} & x \\ge {a} \\end{{cases}}$ "
                "continuous everywhere?"),
        kind="number", answer=k, placeholder="k",
        solution=(f"Each piece is continuous, so only $x = {a}$ matters. We need the left limit to equal $f({a})$: "
                  f"$k({a}){csig} = {m}\\cdot({a})^2 = {m * a * a}$. So $k = \\frac{{{m * a * a} {_signed(-c)}}}{{{a}}} = {_frac(k)}$."),
    )


@quiz("derivatives")
def quotient_rule(rng: random.Random) -> Question:
    a, b, c = _nz(rng, -4, 4), rng.randint(-5, 5), _nz(rng, -4, 4)
    while a * c - b == 0:
        b = rng.randint(-5, 5)
    x0 = rng.choice([v for v in range(-3, 4) if v + c != 0])
    d = Fraction(a * c - b, (x0 + c) ** 2)
    num = _terms((a, "x"), (b, ""))
    den = _terms((1, "x"), (c, ""))
    return Question(
        prompt=f"Let $f(x) = \\dfrac{{{num}}}{{{den}}}$. Find $f'({x0})$.",
        kind="number", answer=d, placeholder=f"f'({x0})",
        solution=(f"Quotient rule: $f' = \\dfrac{{u'v - uv'}}{{v^2}} = \\dfrac{{{a}({den}) - ({num})\\cdot1}}{{({den})^2}} = \\dfrac{{{a * c - b}}}{{({den})^2}}$. "
                  f"At $x = {x0}$: $\\dfrac{{{a * c - b}}}{{{(x0 + c) ** 2}}} = {_frac(d)}$."),
    )


@quiz("integrals")
def area_between(rng: random.Random) -> Question:
    k = rng.randint(1, 6)
    kind = rng.choice(["line", "parabola"])
    if kind == "line":
        area = Fraction(k ** 3, 6)
        return Question(
            prompt=f"Find the area enclosed between $y = x^2$ and $y = {k if k > 1 else ''}x$.",
            kind="number", answer=area, placeholder="area",
            solution=(f"They meet where $x^2 = {k}x$: at $x = 0$ and $x = {k}$. On $[0, {k}]$ the line is on top, so "
                      f"$A = \\int_0^{{{k}}} ({k}x - x^2)\\,dx = \\left[\\tfrac{{{k}}}{{2}}x^2 - \\tfrac13x^3\\right]_0^{{{k}}} = {_frac(Fraction(k ** 3, 2))} - {_frac(Fraction(k ** 3, 3))} = {_frac(area)}$."),
        )
    area = Fraction(4 * k ** 3, 3)
    return Question(
        prompt=f"Find the area enclosed by the parabola $y = {k * k} - x^2$ and the $x$-axis.",
        kind="number", answer=area, placeholder="area",
        solution=(f"It crosses the axis at $x = \\pm{k}$. $A = \\int_{{-{k}}}^{{{k}}} ({k * k} - x^2)\\,dx = \\left[{k * k}x - \\tfrac13x^3\\right]_{{-{k}}}^{{{k}}} "
                  f"= 2\\left({k ** 3} - {_frac(Fraction(k ** 3, 3))}\\right) = {_frac(area)}$."),
    )


@quiz("differential-equations")
def linear_steady_state(rng: random.Random) -> Question:
    a, b = rng.randint(1, 6), _nz(rng, -12, 12)
    y0 = rng.randint(-5, 5)
    ss = Fraction(b, a)
    bco = "" if b == 1 else "-" if b == -1 else str(b)
    return Question(
        prompt=f"Solve $y' + {a if a > 1 else ''}y = {b}$ with $y(0) = {y0}$. What value does $y(t)$ approach as $t \\to \\infty$?",
        kind="number", answer=ss, placeholder="limit",
        solution=(f"Integrating factor $e^{{{a}t}}$: $(e^{{{a}t}}y)' = {bco}e^{{{a}t}}$, so $y = {_frac(ss)} + Ce^{{-{a}t}}$ with "
                  f"$C = {y0} - {_frac(ss)} = {_frac(y0 - ss)}$. The exponential term decays, so $y \\to {_frac(ss)}$: the steady state, where $y' = 0$."),
    )


# ---------------------------------------------------------------- improper integrals

@quiz("improper-integrals")
def p_integral_tail(rng: random.Random) -> Question:
    p = rng.choice([Fraction(2), Fraction(3), Fraction(4), Fraction(3, 2), Fraction(5, 2), Fraction(5, 4)])
    a = rng.choice([1, 1, 2]) if p.denominator == 1 else 1
    ans = Fraction(1) / ((p - 1) * a ** (p - 1)) if p.denominator == 1 else 1 / (p - 1)
    pt, qt = _frac(p), _frac(p - 1)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_{{{a}}}^{{\\infty}} x^{{-{pt}}}\\,dx$.",
        kind="number", answer=ans, placeholder="a number or fraction", accept=str(ans),
        solution=(f"$\\int_{{{a}}}^b x^{{-{pt}}}\\,dx = \\Big[\\dfrac{{x^{{-{qt}}}}}{{-{qt}}}\\Big]_{{{a}}}^b = \\dfrac{{{a}^{{-{qt}}} - b^{{-{qt}}}}}{{{qt}}}$. "
                  f"As $b \\to \\infty$, $b^{{-{qt}}} \\to 0$ because ${pt} > 1$. That leaves $\\dfrac{{{a}^{{-{qt}}}}}{{{qt}}} = {_frac(ans)}$."),
    )


@quiz("improper-integrals")
def exponential_tail(rng: random.Random) -> Question:
    k, a = rng.randint(1, 6), rng.randint(1, 5)
    ans = Fraction(k, a)
    ke = "" if k == 1 else str(k)
    ae = "" if a == 1 else str(a)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_0^{{\\infty}} {ke}e^{{-{ae}x}}\\,dx$.",
        kind="number", answer=ans, placeholder="a number or fraction", accept=str(ans),
        solution=(f"$\\int_0^b {ke}e^{{-{ae}x}}\\,dx = \\Big[-{_frac(ans) if ans != 1 else ''}e^{{-{ae}x}}\\Big]_0^b = {_frac(ans) if ans != 1 else ''}\\big(1 - e^{{-{ae}b}}\\big)$. "
                  f"As $b \\to \\infty$, $e^{{-{ae}b}} \\to 0$, so the integral is ${_frac(ans)}$."),
    )


@quiz("improper-integrals")
def unbounded_integrand(rng: random.Random) -> Question:
    p = rng.choice([Fraction(1, 2), Fraction(1, 3), Fraction(2, 3), Fraction(1, 4), Fraction(3, 4)])
    ans = 1 / (1 - p)
    root = {Fraction(1, 2): "\\sqrt{x}", Fraction(1, 3): "\\sqrt[3]{x}", Fraction(1, 4): "\\sqrt[4]{x}",
            Fraction(2, 3): "\\sqrt[3]{x^2}", Fraction(3, 4): "\\sqrt[4]{x^3}"}[p]
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_0^1 \\frac{{dx}}{{{root}}}$.",
        kind="number", answer=ans, placeholder="a number or fraction", accept=str(ans),
        solution=(f"The integrand is $x^{{-{_frac(p)}}}$, which blows up at $0$. Integrate from $a > 0$: "
                  f"$\\int_a^1 x^{{-{_frac(p)}}}\\,dx = \\Big[\\tfrac{{x^{{{_frac(1 - p)}}}}}{{{_frac(1 - p)}}}\\Big]_a^1 = {_frac(ans)}\\big(1 - a^{{{_frac(1 - p)}}}\\big)$. "
                  f"As $a \\to 0^+$ this tends to ${_frac(ans)}$, which is $\\frac{{1}}{{1 - p}}$ with $p = {_frac(p)} < 1$."),
    )


_IMPROPER = [
    ("\\int_1^\\infty \\frac{dx}{x}", False, "It's the $p$-integral with $p = 1$: $\\int_1^b \\frac{dx}{x} = \\ln b \\to \\infty$."),
    ("\\int_1^\\infty \\frac{dx}{x^{1.01}}", True, "It's a $p$-integral with $p = 1.01 > 1$, so it converges (to $100$)."),
    ("\\int_1^\\infty \\frac{dx}{\\sqrt x}", False, "It's a $p$-integral with $p = \\frac12 \\le 1$, so it diverges."),
    ("\\int_0^1 \\frac{dx}{x}", False, "Near $0$ it's the $p$-integral with $p = 1$: $\\int_a^1 \\frac{dx}{x} = -\\ln a \\to \\infty$."),
    ("\\int_0^1 \\frac{dx}{x^{0.9}}", True, "Near $0$ it's a $p$-integral with $p = 0.9 < 1$, so it converges (to $10$)."),
    ("\\int_1^\\infty \\frac{dx}{x^2 + x}", True, "$\\frac{1}{x^2 + x} < \\frac{1}{x^2}$, and $\\int_1^\\infty \\frac{dx}{x^2}$ converges, so by comparison this converges."),
    ("\\int_1^\\infty \\frac{x}{x^2 + 1}\\,dx", False, "For $x \\ge 1$, $\\frac{x}{x^2 + 1} \\ge \\frac{x}{2x^2} = \\frac{1}{2x}$, and $\\int_1^\\infty \\frac{dx}{2x}$ diverges. So this diverges too (it's $\\frac12\\ln(b^2 + 1) - \\frac12\\ln 2$)."),
    ("\\int_0^\\infty x e^{-x}\\,dx", True, "The exponential beats any power: by parts it equals $1! = 1$."),
    ("\\int_{-1}^1 \\frac{dx}{x^2}", False, "The integrand blows up at $0$, inside the interval, and $\\int_0^1 \\frac{dx}{x^2}$ diverges. So the whole integral diverges."),
    ("\\int_0^\\infty \\cos x\\,dx", False, "$\\int_0^b \\cos x\\,dx = \\sin b$, which keeps oscillating and has no limit. So it diverges, even though it stays bounded."),
]


@quiz("improper-integrals")
def converges_or_diverges(rng: random.Random) -> Question:
    integral, conv, why = rng.choice(_IMPROPER)
    return Question(
        prompt=f"Does $\\displaystyle {integral}$ converge or diverge?",
        kind="choice", answer=0 if conv else 1, choices=["Converges", "Diverges"],
        solution=why,
    )


@quiz("improper-integrals")
def tail_from_a(rng: random.Random) -> Question:
    a = rng.randint(2, 9)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_{{{a}}}^{{\\infty}} \\frac{{dx}}{{x^2}}$.",
        kind="number", answer=Fraction(1, a), placeholder="a fraction", accept=f"1/{a}",
        solution=f"$\\int_{{{a}}}^b x^{{-2}}\\,dx = \\Big[-\\tfrac1x\\Big]_{{{a}}}^b = \\tfrac{{1}}{{{a}}} - \\tfrac1b \\to \\tfrac{{1}}{{{a}}}$ as $b \\to \\infty$.",
    )


# ---------------------------------------------------------------- Taylor's theorem

import math  # noqa: E402


@quiz("series")
def lagrange_bound(rng: random.Random) -> Question:
    fn = rng.choice(["sin", "cos"])
    n = rng.choice([3, 4, 5, 6, 7])
    x = rng.choice([0.5, 1, 0.2, 2])
    b = abs(x) ** (n + 1) / math.factorial(n + 1)
    m, e = f"{b:.4e}".split("e")
    b_tex = f"{b:.4g}" if b >= 1e-3 else f"{m} \\times 10^{{{int(e)}}}"
    fname = "\\sin" if fn == "sin" else "\\cos"
    return Question(
        prompt=(f"Using Taylor's theorem about $0$, what is the Lagrange bound on $\\lvert {fname} x - T_{{{n}}}(x)\\rvert$ at $x = {x:g}$? "
                "(Every derivative of this function is bounded by $1$ in size.)"),
        kind="number", answer=b, placeholder="3 s.f., e.g. 2.6e-3 or 0.0026",
        solution=(f"$\\lvert R_{{{n}}}(x)\\rvert \\le \\dfrac{{M\\lvert x\\rvert^{{{n + 1}}}}}{{{n + 1}!}}$ with $M = 1$: "
                  f"$\\dfrac{{{x:g}^{{{n + 1}}}}}{{{math.factorial(n + 1)}}} \\approx {b_tex}$."),
    )


@quiz("series")
def terms_for_e(rng: random.Random) -> Question:
    d = rng.choice([3, 4, 5, 6, 8, 10])
    tol = 0.5 * 10 ** (-d)
    n = 0
    while 3 / math.factorial(n + 1) >= tol:
        n += 1
    f_lo = f"{math.factorial(n):,}".replace(",", "{,}")
    f_hi = f"{math.factorial(n + 1):,}".replace(",", "{,}")
    return Question(
        prompt=(f"Using $e \\approx \\sum_{{k=0}}^{{n}} \\tfrac{{1}}{{k!}}$ and the remainder bound $\\dfrac{{3}}{{(n+1)!}}$ (since $e^\\xi < 3$ on $[0, 1]$), "
                f"what is the smallest $n$ that guarantees an error below $5 \\times 10^{{{-d - 1}}}$ (so $e$ to ${d}$ decimal places)?"),
        kind="number", answer=n, placeholder="a whole number",
        solution=(f"Need $(n + 1)! > \\dfrac{{3}}{{5 \\times 10^{{{-d - 1}}}}} = 6 \\times 10^{{{d}}}$. "
                  f"${n}! = {f_lo}$ is too small but ${n + 1}! = {f_hi}$ works, so $n = {n}$."),
    )


_AROUND = [   # (f tex, a, f(a), f'(a), f''(a) as Fractions, approximate-at x)
    ("\\sqrt x", 4, Fraction(2), Fraction(1, 4), Fraction(-1, 32)),
    ("\\sqrt x", 9, Fraction(3), Fraction(1, 6), Fraction(-1, 108)),
    ("\\tfrac1x", 2, Fraction(1, 2), Fraction(-1, 4), Fraction(1, 4)),
    ("\\ln x", 1, Fraction(0), Fraction(1), Fraction(-1)),
    ("x^3", 2, Fraction(8), Fraction(12), Fraction(12)),
    ("\\sqrt[3]{x}", 8, Fraction(2), Fraction(1, 12), Fraction(-1, 144)),
]


@quiz("series")
def taylor_about_a(rng: random.Random) -> Question:
    f, a, f0, f1, f2 = rng.choice(_AROUND)
    hstep = rng.choice([Fraction(1, 10), Fraction(-1, 10), Fraction(1, 5), Fraction(1, 2)])
    x = a + hstep
    deg = rng.choice([1, 2])
    val = f0 + f1 * hstep + (f2 / 2 * hstep ** 2 if deg == 2 else 0)
    t2 = f" + \\frac{{f''(a)}}{{2}}(x - a)^2" if deg == 2 else ""
    pieces = f"f({a}) = {_frac(f0)},\\ f'({a}) = {_frac(f1)}" + (f",\\ f''({a}) = {_frac(f2)}" if deg == 2 else "")
    return Question(
        prompt=f"Use the degree-${deg}$ Taylor polynomial of $f(x) = {f}$ about $a = {a}$ to estimate $f({float(x):g})$.",
        kind="number", answer=val, placeholder="4 s.f. or a fraction",
        solution=(f"${pieces}$. With $x - a = {_frac(hstep)}$: $T_{{{deg}}} = f(a) + f'(a)(x - a){t2} = {float(val):.6g}$."),
    )


# ---------------------------------------------------------------- implicit, inverse, a^x, linear approximation, MVT

_IMPLICIT = [   # (curve TeX with {c}, dy/dx sympy, dy/dx TeX, how)
    ("x^2 + y^2 = {c}", "-x/y", "-\\dfrac{x}{y}", "2x + 2y\\,y' = 0"),
    ("xy = {c}", "-y/x", "-\\dfrac{y}{x}", "y + x\\,y' = 0"),
    ("x^2 - y^2 = {c}", "x/y", "\\dfrac{x}{y}", "2x - 2y\\,y' = 0"),
    ("y^2 = {c}x", "{c}/(2*y)", "\\dfrac{{c}}{2y}", "2y\\,y' = {c}"),
    ("x^3 + y^3 = {c}", "-x^2/y^2", "-\\dfrac{x^2}{y^2}", "3x^2 + 3y^2\\,y' = 0"),
]


@quiz("derivatives")
def implicit_derivative(rng: random.Random) -> Question:
    c = rng.randint(2, 9)
    curve, ans, atex, how = rng.choice(_IMPLICIT)
    curve, ans, atex, how = (t.replace("{c}", str(c)) for t in (curve, ans, atex, how))
    return Question(
        prompt=f"Find $\\dfrac{{dy}}{{dx}}$ for the curve ${curve}$, in terms of $x$ and $y$.",
        kind="expr", answer=ans, placeholder="e.g. -x/y",
        solution=f"Differentiate both sides with respect to $x$, using the chain rule on $y$: ${how}$. Solve for $y'$: $\\dfrac{{dy}}{{dx}} = {atex}$.",
    )


@quiz("derivatives")
def implicit_slope_at_point(rng: random.Random) -> Question:
    pts = [(3, 4), (4, 3), (5, 12), (12, 5), (6, 8), (8, 6), (1, 2), (2, 1), (-3, 4), (3, -4)]
    x0, y0 = rng.choice(pts)
    r2 = x0 * x0 + y0 * y0
    m = Fraction(-x0, y0)
    return Question(
        prompt=f"What is the slope of the tangent to the circle $x^2 + y^2 = {r2}$ at the point $({x0}, {y0})$?",
        kind="number", answer=m, placeholder="a fraction",
        solution=f"Implicitly, $2x + 2y\\,y' = 0$, so $y' = -\\dfrac{{x}}{{y}}$. At $({x0}, {y0})$ that's ${_frac(m)}$, perpendicular to the radius.",
    )


@quiz("derivatives")
def exponential_base(rng: random.Random) -> Question:
    a = rng.choice([2, 3, 5, 10])
    k = rng.choice([1, 2, 3, -1])
    which = rng.choice(["exp", "log"])
    if which == "exp":
        ftex = f"{a}^{{{'' if k == 1 else '-' if k == -1 else k}x}}"
        coef = "" if k == 1 else "-" if k == -1 else f"{k}"
        return Question(
            prompt=f"Differentiate $f(x) = {ftex}$.",
            kind="expr", answer=f"({k})*log({a})*{a}^({k}*x)", placeholder="e.g. ln(2)*2^x",
            solution=(f"Write ${a}^{{{coef}x}} = e^{{{coef}x\\ln {a}}}$ and use the chain rule: "
                      f"$f'(x) = {coef}\\ln {a}\\cdot {ftex}$. It is not ${coef}x\\cdot {a}^{{{coef}x - 1}}$: the power rule needs a constant power."),
        )
    return Question(
        prompt=f"Differentiate $f(x) = \\log_{{{a}}} x$.",
        kind="expr", answer=f"1/(x*log({a}))", placeholder="e.g. ln(2)*2^x",
        solution=f"$\\log_{{{a}}} x = \\dfrac{{\\ln x}}{{\\ln {a}}}$, so $f'(x) = \\dfrac{{1}}{{x\\ln {a}}}$.",
    )


@quiz("derivatives")
def inverse_derivative(rng: random.Random) -> Question:
    p = rng.choice([1, 2, 3, 5])
    x0 = rng.choice([0, 1, 2, -1])
    q = rng.randint(-3, 3)
    fx0 = x0 ** 3 + p * x0 + q
    d = 3 * x0 * x0 + p
    ftex = f"x^3 + {'' if p == 1 else p}x" + (f" + {q}" if q > 0 else f" - {-q}" if q < 0 else "")
    return Question(
        prompt=f"$f(x) = {ftex}$ is increasing, so it has an inverse $g$. What is $g'({fx0})$?",
        kind="number", answer=Fraction(1, d), placeholder="a fraction",
        solution=(f"$f({x0}) = {fx0}$, so $g({fx0}) = {x0}$. Then $g'({fx0}) = \\dfrac{{1}}{{f'({x0})}}$, and $f'(x) = 3x^2 + {p}$ gives "
                  f"$f'({x0}) = {d}$. So $g'({fx0}) = {_frac(Fraction(1, d))}$."),
    )


@quiz("derivatives")
def linear_approximation(rng: random.Random) -> Question:
    kind = rng.choice(["sqrt", "cbrt", "recip"])
    if kind == "sqrt":
        a = rng.choice([4, 9, 16, 25, 36, 49, 64, 81, 100])
        dx = rng.choice([1, -1, 2, -2]) * Fraction(1, 10) * rng.choice([1, 2, 5])
        r = int(a ** 0.5)
        val = r + dx / (2 * r)
        return Question(
            prompt=f"Use the linear approximation of $\\sqrt x$ at $a = {a}$ to estimate $\\sqrt{{{float(a + dx):g}}}$.",
            kind="number", answer=val, placeholder="4 s.f. or better",
            solution=(f"$f(a) = {r}$ and $f'(a) = \\dfrac{{1}}{{2\\sqrt{{{a}}}}} = {_frac(Fraction(1, 2 * r))}$. So "
                      f"$\\sqrt{{{float(a + dx):g}}} \\approx {r} + {_frac(Fraction(1, 2 * r))}({float(dx):g}) = {float(val):.6g}$ (true value ${(a + float(dx)) ** 0.5:.6g}$)."),
        )
    if kind == "cbrt":
        r = rng.choice([2, 3, 4, 5])
        a = r ** 3
        dx = rng.choice([1, -1, 2, -2])
        val = r + Fraction(dx, 3 * r * r)
        return Question(
            prompt=f"Use the linear approximation of $\\sqrt[3]{{x}}$ at $a = {a}$ to estimate $\\sqrt[3]{{{a + dx}}}$.",
            kind="number", answer=val, placeholder="4 s.f. or a fraction",
            solution=(f"$f'(x) = \\tfrac13x^{{-2/3}}$, so $f'({a}) = \\dfrac{{1}}{{3 \\cdot {r * r}}} = {_frac(Fraction(1, 3 * r * r))}$. "
                      f"So $\\sqrt[3]{{{a + dx}}} \\approx {r} + {_frac(Fraction(1, 3 * r * r))}({dx}) = {float(val):.6g}$ (true value ${(a + dx) ** (1 / 3):.6g}$)."),
        )
    a = rng.choice([2, 4, 5, 10])
    dx = rng.choice([Fraction(1, 10), Fraction(-1, 10), Fraction(1, 5)])
    val = Fraction(1, a) - dx / (a * a)
    return Question(
        prompt=f"Use the linear approximation of $\\tfrac1x$ at $a = {a}$ to estimate $\\dfrac{{1}}{{{float(a + dx):g}}}$.",
        kind="number", answer=val, placeholder="4 s.f. or a fraction",
        solution=(f"$f'(x) = -\\dfrac{{1}}{{x^2}}$, so $f'({a}) = {_frac(Fraction(-1, a * a))}$. "
                  f"So $\\dfrac{{1}}{{{float(a + dx):g}}} \\approx {_frac(Fraction(1, a))} - {_frac(Fraction(1, a * a))}({float(dx):g}) = {float(val):.6g}$ (true value ${1 / (a + float(dx)):.6g}$)."),
    )


@quiz("applications-derivatives")
def mvt_point(rng: random.Random) -> Question:
    kind = rng.choice(["quad", "quad", "cube"])
    if kind == "quad":
        b = rng.randint(-4, 4)
        p, q = sorted(rng.sample(range(-3, 6), 2))
        c = Fraction(p + q, 2)
        ftex = "x^2" + (f" + {b}x" if b > 0 else f" - {-b}x" if b < 0 else "")
        slope = (q * q + b * q - p * p - b * p) // (q - p)
        dq = f"{q} - ({p})" if p < 0 else f"{q} - {p}"
        fc = "2c" + (f" + {b}" if b > 0 else f" - {-b}" if b < 0 else "")
        return Question(
            prompt=f"By the mean value theorem, $f(x) = {ftex}$ has a point $c$ in $({p}, {q})$ with $f'(c)$ equal to the slope of the secant. Find $c$.",
            kind="number", answer=c, placeholder="a number",
            solution=(f"Secant slope: $\\dfrac{{f({q}) - f({p})}}{{{dq}}} = {slope}$. Solve $f'(c) = {fc} = {slope}$: "
                      f"$c = {_frac(c)}$, the midpoint (always true for a quadratic)."),
        )
    bb = rng.choice([3, 6, 9, 12])
    c2 = Fraction(bb * bb, 3)
    import math as _m
    c = _m.sqrt(float(c2))
    return Question(
        prompt=f"Find the point $c$ in $(0, {bb})$ promised by the mean value theorem for $f(x) = x^3$ on $[0, {bb}]$.",
        kind="number", answer=c, placeholder="3 s.f. or better",
        solution=(f"Secant slope: $\\dfrac{{{bb}^3 - 0}}{{{bb}}} = {bb * bb}$. Solve $3c^2 = {bb * bb}$: $c^2 = {_frac(c2)}$, so "
                  f"$c = \\dfrac{{{bb}}}{{\\sqrt3}} \\approx {c:.4f}$ (not the midpoint: $x^3$ bends unevenly)."),
    )


@quiz("applications-derivatives")
def mvt_bound(rng: random.Random) -> Question:
    M = rng.choice([2, 3, 5, Fraction(1, 2)])
    d = rng.choice([Fraction(1, 10), Fraction(1, 4), 2, 3])
    f0 = rng.randint(-5, 5)
    a, b = 1, 1 + d
    best = f0 + M * d
    return Question(
        prompt=(f"$f$ is differentiable with $\\lvert f'(x)\\rvert \\le {_frac(Fraction(M))}$ for all $x$, and $f({a}) = {f0}$. "
                f"What is the largest value $f({float(b):g})$ could possibly have?"),
        kind="number", answer=best, placeholder="a number",
        solution=(f"By the MVT, $f({float(b):g}) - f({a}) = f'(c)\\,({float(d):g})$ for some $c$, and $\\lvert f'(c)\\rvert \\le {_frac(Fraction(M))}$. "
                  f"So $f({float(b):g}) \\le {f0} + {_frac(Fraction(M))} \\cdot {float(d):g} = {float(best):g}$, achieved by a line of slope ${_frac(Fraction(M))}$."),
    )


# ---------------------------------------------------------------- applications of integrals

def _lin_tex(m: int, c: int) -> str:
    mx = "" if m == 0 else "x" if m == 1 else "-x" if m == -1 else f"{m}x"
    if not mx:
        return str(c)
    return mx + (f" + {c}" if c > 0 else f" - {-c}" if c < 0 else "")


@quiz("applications-integrals")
def area_parabola_line(rng: random.Random) -> Question:
    r1, r2 = sorted(rng.sample(range(-3, 5), 2))
    m, c = r1 + r2, -r1 * r2          # x^2 = m x + c has roots r1, r2
    area = Fraction((r2 - r1) ** 3, 6)
    fac = lambda r: "x" if r == 0 else f"(x - {r})" if r > 0 else f"(x + {-r})"
    width = f"{r2} - {r1}" if r1 >= 0 else f"{r2} + {-r1}"
    return Question(
        prompt=f"Find the area of the region between $y = x^2$ and $y = {_lin_tex(m, c)}$.",
        kind="number", answer=area, placeholder="a fraction",
        solution=(f"Crossings: $x^2 = {_lin_tex(m, c)}$ gives ${fac(r1)}{fac(r2)} = 0$, so $x = {r1}$ and $x = {r2}$. The line is on top between them, so the area is "
                  f"$\\int_{{{r1}}}^{{{r2}}}\\big({_lin_tex(m, c)} - x^2\\big)\\,dx = \\dfrac{{({width})^3}}{{6}} = {_frac(area)}$."),
    )


@quiz("applications-integrals")
def average_value(rng: random.Random) -> Question:
    k = rng.choice([1, 2, 3])
    a, b = 0, rng.choice([1, 2, 3, 4])
    coef = rng.choice([1, 2, 3, 6])
    I = Fraction(coef * b ** (k + 1), k + 1)
    avg = I / (b - a)
    ftex = ("" if coef == 1 else str(coef)) + ("x" if k == 1 else f"x^{k}")
    return Question(
        prompt=f"What is the average value of $f(x) = {ftex}$ on $[{a}, {b}]$?",
        kind="number", answer=avg, placeholder="a fraction",
        solution=(f"$\\bar f = \\dfrac{{1}}{{{b} - {a}}}\\int_{{{a}}}^{{{b}}} {ftex}\\,dx = \\dfrac{{1}}{{{b}}}\\cdot {_frac(I)} = {_frac(avg)}$."),
    )


@quiz("applications-integrals")
def volume_disc(rng: random.Random) -> Question:
    kind = rng.choice(["sqrt", "line", "power"])
    b = rng.choice([1, 2, 3, 4])
    if kind == "sqrt":
        ftex, integrand, c = "\\sqrt{x}", "x", Fraction(b * b, 2)
    elif kind == "line":
        k = rng.choice([1, 2, 3])
        ftex, integrand, c = f"{'' if k == 1 else k}x", f"{k * k}x^2", Fraction(k * k * b ** 3, 3)
    else:
        ftex, integrand, c = "x^2", "x^4", Fraction(b ** 5, 5)
    return Question(
        prompt=f"The region under $y = {ftex}$ for $0 \\le x \\le {b}$ is rotated about the $x$-axis. Its volume is $c\\pi$: give $c$.",
        kind="number", answer=c, placeholder="the coefficient of π",
        solution=f"Disc method: $V = \\pi\\int_0^{{{b}}} \\big({ftex}\\big)^2\\,dx = \\pi\\int_0^{{{b}}} {integrand}\\,dx = {_frac(c)}\\pi$.",
    )


@quiz("applications-integrals")
def signed_vs_area(rng: random.Random) -> Question:
    r = rng.choice([1, 2, 3])
    want_area = rng.random() < 0.6
    # f(x) = x^2 - r^2 on [0, 2r]: negative on [0, r], positive on [r, 2r]
    neg = Fraction(2 * r ** 3, 3)                         # area below the axis on [0, r]
    pos = Fraction(8 * r ** 3, 3) - 2 * r ** 3 - (Fraction(r ** 3, 3) - r ** 3)   # ∫_r^{2r}
    signed = pos - neg
    ans = pos + neg if want_area else signed
    return Question(
        prompt=(f"For $f(x) = x^2 - {r * r}$ on $[0, {2 * r}]$, find " +
                ("the total area between the curve and the $x$-axis." if want_area else "$\\int_0^{" + str(2 * r) + "} f(x)\\,dx$.")),
        kind="number", answer=ans, placeholder="a fraction",
        solution=(f"$f$ is negative on $[0, {r}]$ and positive on $[{r}, {2 * r}]$. $\\int_0^{{{r}}} f = -{_frac(neg)}$ and $\\int_{{{r}}}^{{{2 * r}}} f = {_frac(pos)}$. "
                  + (f"The area adds the sizes: ${_frac(neg)} + {_frac(pos)} = {_frac(ans)}$." if want_area else f"The integral is the signed total: $-{_frac(neg)} + {_frac(pos)} = {_frac(ans)}$.")),
    )


@quiz("applications-integrals")
def mean_value_point(rng: random.Random) -> Question:
    b = rng.choice([1, 2, 3, 4, 6])
    # f(x) = x^2 on [0, b]: average b^2/3, so c = b/sqrt(3)
    c = b / 3 ** 0.5
    return Question(
        prompt=f"$f(x) = x^2$ on $[0, {b}]$. Find the point $c$ in the interval where $f(c)$ equals the average value of $f$.",
        kind="number", answer=c, placeholder="3 s.f. or better",
        solution=(f"$\\bar f = \\dfrac{{1}}{{{b}}}\\int_0^{{{b}}} x^2\\,dx = \\dfrac{{{b}^2}}{{3}} = {_frac(Fraction(b * b, 3))}$. "
                  f"Solve $c^2 = {_frac(Fraction(b * b, 3))}$: $c = \\dfrac{{{b}}}{{\\sqrt3}} \\approx {c:.4f}$."),
    )


# ---------------------------------------------------------------- parametric & polar curves

def _cubic_tex(a: int, b: int, c: int, v: str = "t") -> str:
    """TeX for a v^3 + b v^2 + c v (zero terms dropped)."""
    out = ""
    for coef, p in ((a, 3), (b, 2), (c, 1)):
        if coef == 0:
            continue
        mag = "" if abs(coef) == 1 else str(abs(coef))
        term = f"{mag}{v}" + (f"^{p}" if p > 1 else "")
        out += (("-" if coef < 0 else "") + term) if not out else ((" - " if coef < 0 else " + ") + term)
    return out or "0"


@quiz("parametric-polar")
def param_slope(rng: random.Random) -> Question:
    while True:
        xa, xb, xc = 0, rng.randint(1, 3), rng.randint(-4, 4)
        ya, yb, yc = rng.choice([0, 1]), rng.randint(-3, 3), rng.randint(-4, 4)
        t0 = rng.randint(-2, 3)
        dx = 3 * xa * t0 * t0 + 2 * xb * t0 + xc
        dy = 3 * ya * t0 * t0 + 2 * yb * t0 + yc
        if dx != 0 and (ya or yb or yc):
            break
    ans = Fraction(dy, dx)
    return Question(
        prompt=f"A curve is given by $x = {_cubic_tex(xa, xb, xc)}$, $y = {_cubic_tex(ya, yb, yc)}$. Find $\\dfrac{{dy}}{{dx}}$ at $t = {t0}$.",
        kind="number", answer=ans, placeholder="a fraction",
        solution=(f"$\\dot x = {_dquad(xa, xb, xc)}$ and $\\dot y = {_dquad(ya, yb, yc)}$. "
                  f"At $t = {t0}$: $\\dot x = {dx}$, $\\dot y = {dy}$, so $\\dfrac{{dy}}{{dx}} = \\dfrac{{\\dot y}}{{\\dot x}} = {_frac(ans)}$."),
    )


def _dquad(a: int, b: int, c: int) -> str:
    """TeX for d/dt (a t^3 + b t^2 + c t) = 3a t^2 + 2b t + c."""
    lead = _cubic_tex(0, 3 * a, 2 * b)
    if lead == "0":
        return str(c)
    return lead + (f" + {c}" if c > 0 else f" - {-c}" if c < 0 else "")


_ARC_T = [(3, 2), (8, 3), (15, 4), (24, 5)]   # T^2 and sqrt(1 + T^2)


@quiz("parametric-polar")
def param_arc_length(rng: random.Random) -> Question:
    if rng.random() < 0.5:
        a, b, h = rng.choice([(3, 4, 5), (5, 12, 13), (6, 8, 10), (8, 15, 17), (1, 0, 1), (0, 2, 2)])
        T = rng.randint(1, 5)
        c, d = rng.randint(-3, 3), rng.randint(-3, 3)
        xt = _cubic_tex(0, 0, a) + (f" + {c}" if c > 0 else f" - {-c}" if c < 0 else "") if a else str(c)
        yt = _cubic_tex(0, 0, b) + (f" + {d}" if d > 0 else f" - {-d}" if d < 0 else "") if b else str(d)
        return Question(
            prompt=f"Find the arc length of $x = {xt}$, $y = {yt}$ for $0 \\le t \\le {T}$.",
            kind="number", answer=h * T, placeholder="a number",
            solution=(f"$\\dot x = {a}$ and $\\dot y = {b}$, so the speed is $\\sqrt{{{a}^2 + {b}^2}} = {h}$, constant (it's a straight line). "
                      f"$L = \\int_0^{{{T}}} {h}\\,dt = {h * T}$."),
        )
    T2, s = rng.choice(_ARC_T)
    ans = Fraction(2 * (s ** 3 - 1), 3)
    return Question(
        prompt=f"Find the arc length of $x = t^2$, $y = \\tfrac23t^3$ for $0 \\le t \\le \\sqrt{{{T2}}}$.",
        kind="number", answer=ans, placeholder="a fraction",
        solution=(f"$\\dot x = 2t$, $\\dot y = 2t^2$, so the speed is $\\sqrt{{4t^2 + 4t^4}} = 2t\\sqrt{{1 + t^2}}$ (as $t \\ge 0$). "
                  f"Substitute $u = 1 + t^2$: $L = \\int_1^{{{T2 + 1}}} \\sqrt u\\,du = \\tfrac23\\big[u^{{3/2}}\\big]_1^{{{T2 + 1}}} = \\tfrac23({s ** 3} - 1) = {_frac(ans)}$."),
    )


@quiz("parametric-polar")
def horizontal_tangent(rng: random.Random) -> Question:
    k = rng.randint(1, 4)
    p = rng.randint(1, 3)
    ask_x = rng.random() < 0.5
    ans = p * k * k if ask_x else k
    pdot = "" if p == 1 else f"{p} \\cdot "
    return Question(
        prompt=(f"The curve $x = {'' if p == 1 else p}t^2$, $y = t^3 - {3 * k * k}t$ has a horizontal tangent at some $t > 0$. "
                + ("What is the $x$-coordinate of that point?" if ask_x else "What is that $t$?")),
        kind="number", answer=ans, placeholder="a number",
        solution=(f"Horizontal means $\\dot y = 0$ with $\\dot x \\ne 0$. $\\dot y = 3t^2 - {3 * k * k} = 0$ gives $t = \\pm{k}$, and $\\dot x = {2 * p}t \\ne 0$ there. "
                  f"So $t = {k}$" + (f", and $x = {pdot}{k}^2 = {p * k * k}$." if ask_x else ".")),
    )


@quiz("parametric-polar")
def polar_r_from_xy(rng: random.Random) -> Question:
    a, b, c = rng.choice([(3, 4, 5), (5, 12, 13), (6, 8, 10), (8, 15, 17), (7, 24, 25), (9, 12, 15)])
    sx, sy = rng.choice([1, -1]), rng.choice([1, -1])
    x, y = (sx * a, sy * b) if rng.random() < 0.5 else (sx * b, sy * a)
    quad = {(1, 1): "first", (-1, 1): "second", (-1, -1): "third", (1, -1): "fourth"}[(1 if x > 0 else -1, 1 if y > 0 else -1)]
    return Question(
        prompt=f"Convert the point $(x, y) = ({x}, {y})$ to polar form $(r, \\theta)$ with $r > 0$. What is $r$?",
        kind="number", answer=c, placeholder="a number",
        solution=(f"$r = \\sqrt{{x^2 + y^2}} = \\sqrt{{{x * x} + {y * y}}} = {c}$. "
                  f"For $\\theta$, the point is in the {quad} quadrant, so use $\\operatorname{{atan2}}({y}, {x})$ rather than $\\arctan(y/x)$ alone."),
    )


@quiz("parametric-polar")
def rose_petals(rng: random.Random) -> Question:
    k = rng.randint(2, 9)
    trig = rng.choice(["\\cos", "\\sin"])
    a = rng.choice([1, 2, 3])
    ans = k if k % 2 else 2 * k
    return Question(
        prompt=f"How many petals does the rose $r = {'' if a == 1 else a}{trig} {k}\\theta$ have?",
        kind="number", answer=ans, placeholder="a whole number",
        solution=(f"For $r = a{trig} k\\theta$ there are $k$ petals when $k$ is odd and $2k$ when $k$ is even. Here $k = {k}$ is {'odd' if k % 2 else 'even'}, so ${ans}$ petals. "
                  + ("(For odd $k$ the negative-$r$ half retraces the same petals.)" if k % 2 else "(For even $k$ the negative-$r$ loops land between the others.)")),
    )


@quiz("parametric-polar")
def limacon_area(rng: random.Random) -> Question:
    b = rng.randint(1, 4)
    a = rng.randint(b, b + 3)
    trig = rng.choice(["\\cos", "\\sin"])
    ans = Fraction(a * a) + Fraction(b * b, 2)
    bb = "" if b == 1 else str(b * b)
    return Question(
        prompt=f"Find the area enclosed by $r = {a} + {'' if b == 1 else b}{trig}\\theta$, $0 \\le \\theta \\le 2\\pi$. The answer is $c\\pi$: give $c$.",
        kind="number", answer=ans, placeholder="the coefficient of π",
        solution=(f"$A = \\tfrac12\\int_0^{{2\\pi}}({a} + {'' if b == 1 else b}{trig}\\theta)^2\\,d\\theta = \\tfrac12\\int_0^{{2\\pi}}\\big({a * a} + {2 * a * b}{trig}\\theta + {bb}{trig}^2\\theta\\big)\\,d\\theta$. "
                  f"Over a full turn ${trig}\\theta$ integrates to $0$ and ${trig}^2\\theta$ to $\\pi$, so $A = \\tfrac12({2 * a * a}\\pi + {b * b}\\pi) = {_frac(ans)}\\pi$. "
                  f"(Since ${a} \\ge {b}$, $r \\ge 0$ throughout, so nothing is counted twice.)"),
    )


@quiz("parametric-polar")
def bezier_start_velocity(rng: random.Random) -> Question:
    P0 = (rng.randint(-3, 3), rng.randint(-3, 3))
    P1 = (rng.randint(-3, 4), rng.randint(-3, 4))
    while P1 == P0:
        P1 = (rng.randint(-3, 4), rng.randint(-3, 4))
    P2 = (rng.randint(-3, 4), rng.randint(-3, 4))
    P3 = (rng.randint(-3, 4), rng.randint(-3, 4))
    end = rng.random() < 0.4
    while end and P3 == P2:
        P3 = (rng.randint(-3, 4), rng.randint(-3, 4))
    v = (3 * (P3[0] - P2[0]), 3 * (P3[1] - P2[1])) if end else (3 * (P1[0] - P0[0]), 3 * (P1[1] - P0[1]))
    pt = lambda p: f"({p[0]}, {p[1]})"
    return Question(
        prompt=(f"A cubic Bézier curve has control points $P_0 = {pt(P0)}$, $P_1 = {pt(P1)}$, $P_2 = {pt(P2)}$, $P_3 = {pt(P3)}$. "
                f"What is its velocity $\\mathbf B'(t)$ at $t = {1 if end else 0}$?"),
        kind="vector", answer=list(v), placeholder="(x, y)",
        solution=(f"Differentiating $\\mathbf B(t) = (1 - t)^3P_0 + 3(1 - t)^2tP_1 + 3(1 - t)t^2P_2 + t^3P_3$ gives "
                  + (f"$\\mathbf B'(1) = 3(P_3 - P_2) = 3{pt((P3[0] - P2[0], P3[1] - P2[1]))} = {pt(v)}$." if end else
                     f"$\\mathbf B'(0) = 3(P_1 - P_0) = 3{pt((P1[0] - P0[0], P1[1] - P0[1]))} = {pt(v)}$.")
                  + " The curve leaves (or arrives) along the first (or last) edge of the control polygon."),
    )
