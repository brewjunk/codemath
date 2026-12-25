from __future__ import annotations

import random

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
