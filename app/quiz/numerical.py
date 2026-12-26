"""Quick-check generators for the Numerical methods section."""
from __future__ import annotations

import math
import random
from fractions import Fraction as F

from . import Question, quiz

_SEP = ",\\ "
_RULE_NAME = {"trapezoid": "The trapezoid rule", "Simpson": "Simpson's rule", "Monte Carlo": "A Monte Carlo estimate"}


def _g(x) -> str:
    return f"{x:,}".replace(",", "{,}")


# ---------------------------------------------------------------- floating-point error

@quiz("floating-point-error")
def exponent_field(rng: random.Random) -> Question:
    k = rng.randint(-6, 12)
    m = rng.choice([F(1), F(3, 2), F(5, 4), F(7, 4), F(9, 8), F(13, 8)])
    x = m * F(2) ** k
    xs = str(x.numerator) if x.denominator == 1 else repr(float(x))
    return Question(
        prompt=f"A double stores $x = {xs}$. What is the value of its 11-bit exponent field (the biased exponent)?",
        kind="number", answer=k + 1023, placeholder="a whole number",
        solution=(f"Normalise: ${xs} = {float(m):g} \\times 2^{{{k}}}$, with the significand in $[1, 2)$. "
                  f"The bias is $1023$, so the field holds ${k} + 1023 = {k + 1023}$."),
    )


@quiz("floating-point-error")
def first_unrepresentable_integer(rng: random.Random) -> Question:
    t, name = rng.choice([(10, "half precision (10 fraction bits)"), (23, "single precision (23 fraction bits)"), (52, "double precision (52 fraction bits)"), (7, "bfloat16 (7 fraction bits)")])
    ans = 2 ** (t + 1) + 1
    return Question(
        prompt=f"In {name}, what is the smallest positive integer that can't be stored exactly?",
        kind="number", answer=ans, placeholder="a whole number",
        solution=(f"With the hidden bit the significand has ${t + 1}$ bits, so every integer up to $2^{{{t + 1}}} = {_g(2 ** (t + 1))}$ is exact. "
                  f"Above that the spacing is $2$, so $2^{{{t + 1}}} + 1 = {_g(ans)}$ is the first one that rounds."),
    )


@quiz("floating-point-error")
def relative_error(rng: random.Random) -> Question:
    true, name = rng.choice([(math.pi, "\\pi"), (math.e, "e"), (math.sqrt(2), "\\sqrt2")])
    digits = rng.choice([2, 3, 4])
    approx = round(true, digits)
    rel = abs(approx - true) / true
    return Question(
        prompt=f"Approximating ${name} = {true:.8f}\\ldots$ by ${approx}$, what is the relative error? (Give at least 3 significant figures.)",
        kind="number", answer=rel, placeholder="e.g. 0.000507",
        solution=f"$\\dfrac{{|{approx} - {true:.8f}|}}{{{true:.8f}}} \\approx {_sci(rel)}$, so about ${digits + 1}$ correct significant figures.",
    )


def _sci(x: float, d: int = 3) -> str:
    m, e = f"{x:.{d - 1}e}".split("e")
    return f"{m} \\times 10^{{{int(e)}}}"


@quiz("floating-point-error")
def condition_number(rng: random.Random) -> Question:
    kind = rng.choice(["sqrt", "exp", "log", "minus", "power"])
    if kind == "sqrt":
        x = rng.randint(2, 50)
        return Question(prompt=f"What is the relative condition number $\\kappa = |x f'(x) / f(x)|$ of $f(x) = \\sqrt{{x}}$ at $x = {x}$?",
                        kind="number", answer=0.5, placeholder="a number",
                        solution="$\\kappa = \\left|\\dfrac{x \\cdot \\frac{1}{2\\sqrt x}}{\\sqrt x}\\right| = \\dfrac12$ for every $x > 0$: square roots are well conditioned.")
    if kind == "exp":
        x = rng.randint(2, 40)
        return Question(prompt=f"What is the relative condition number $\\kappa = |x f'(x) / f(x)|$ of $f(x) = e^x$ at $x = {x}$?",
                        kind="number", answer=x, placeholder="a number",
                        solution=f"$\\kappa = \\left|\\dfrac{{x e^x}}{{e^x}}\\right| = |x| = {x}$. A relative error in $x$ is amplified ${x}$ times.")
    if kind == "log":
        k = rng.randint(1, 5)
        x = math.e ** k
        return Question(prompt=f"What is the relative condition number $\\kappa = |x f'(x) / f(x)|$ of $f(x) = \\ln x$ at $x = e^{{{k}}}$?",
                        kind="number", answer=1 / k, placeholder="a number",
                        solution=f"$\\kappa = \\left|\\dfrac{{x \\cdot \\frac1x}}{{\\ln x}}\\right| = \\dfrac{{1}}{{|\\ln x|}} = \\dfrac{{1}}{{{k}}}$. (Near $x = 1$, where $\\ln x \\to 0$, it blows up.)")
    if kind == "power":
        n = rng.randint(2, 9)
        x = rng.randint(2, 9)
        return Question(prompt=f"What is the relative condition number $\\kappa = |x f'(x) / f(x)|$ of $f(x) = x^{{{n}}}$ at $x = {x}$?",
                        kind="number", answer=n, placeholder="a number",
                        solution=f"$\\kappa = \\left|\\dfrac{{x \\cdot {n}x^{{{n - 1}}}}}{{x^{{{n}}}}}\\right| = {n}$, for every $x \\ne 0$.")
    a = rng.randint(1, 9)
    d = rng.choice([F(1, 10), F(1, 100), F(1, 1000)])
    x = a + d
    k = x / d
    return Question(prompt=f"What is the relative condition number $\\kappa = |x f'(x) / f(x)|$ of $f(x) = x - {a}$ at $x = {float(x):g}$?",
                    kind="number", answer=float(k), placeholder="a number",
                    solution=f"$\\kappa = \\left|\\dfrac{{x}}{{x - {a}}}\\right| = \\dfrac{{{float(x):g}}}{{{float(d):g}}} = {float(k):g}$. Subtracting nearly equal numbers is ill conditioned: that's cancellation.")


@quiz("floating-point-error")
def small_root_stable(rng: random.Random) -> Question:
    k = rng.randint(5, 9)
    c = rng.randint(1, 9)
    b = 10 ** k
    big = (b + math.sqrt(b * b - 4 * c)) / 2
    small = c / big
    return Question(
        prompt=(f"For $x^2 - 10^{{{k}}}x + {c} = 0$, the textbook formula loses the small root to cancellation. Use $x_1x_2 = {c}$ "
                f"with the big root $x_1 \\approx 10^{{{k}}}$ to find the small root $x_2$. (Give at least 3 significant figures.)"),
        kind="number", answer=small, placeholder="e.g. 3e-7",
        solution=(f"The big root is $x_1 = \\frac{{10^{{{k}}} + \\sqrt{{10^{{{2 * k}}} - {4 * c}}}}}{{2}} \\approx 10^{{{k}}}$, a sum with no cancellation. "
                  f"Then $x_2 = {c} / x_1 \\approx {_sci(small)}$."),
    )


@quiz("floating-point-error")
def optimal_step(rng: random.Random) -> Question:
    M = rng.choice([1, 2, 4, 8])
    eps = rng.choice([1e-16, 4e-16, 9e-16])
    h = math.sqrt(2 * eps / M)
    et = f"{eps:.0e}".replace("e-", " \\times 10^{-") + "}"
    half = {1: "\\tfrac12 ", 2: "", 4: "2", 8: "4"}[M]
    halfn = {1: "\\tfrac12", 2: "1", 4: "2", 8: "4"}[M]
    return Question(
        prompt=(f"The forward-difference error is about $E(h) = {half}h + \\frac{{\\varepsilon}}{{h}}$ (truncation plus rounding) with $\\varepsilon = {et}$. "
                "Which $h$ minimises it? (Give at least 3 significant figures.)"),
        kind="number", answer=h, placeholder="e.g. 1e-8",
        solution=(f"Set $E'(h) = {halfn} - \\frac{{\\varepsilon}}{{h^2}} = 0$, so $h = \\sqrt{{\\varepsilon / {halfn}}} \\approx {_sci(h)}$: "
                  "about $\\sqrt{\\varepsilon}$, which is why $h \\approx 10^{-8}$ is the usual choice in double precision."),
    )


# ---------------------------------------------------------------- root finding

def _fstr(x: F) -> str:
    return str(x.numerator) if x.denominator == 1 else f"\\tfrac{{{x.numerator}}}{{{x.denominator}}}"


@quiz("root-finding")
def bisection_steps(rng: random.Random) -> Question:
    L = rng.choice([1, 2, 4, 10])
    k = rng.randint(3, 10)
    n = math.ceil(math.log2(L * 10 ** k) - 1e-12)
    return Question(
        prompt=f"Bisection starts on a bracket of width ${L}$. How many steps until the bracket's width is at most $10^{{-{k}}}$?",
        kind="number", answer=n, placeholder="a whole number",
        solution=(f"After $n$ steps the width is ${L}/2^n$. You need $2^n \\ge {L} \\times 10^{{{k}}}$, so "
                  f"$n \\ge \\log_2({L} \\times 10^{{{k}}}) \\approx {math.log2(L * 10 ** k):.2f}$: that's ${n}$ steps."),
    )


@quiz("root-finding")
def bisection_midpoint(rng: random.Random) -> Question:
    c = rng.choice([2, 3, 5, 6, 7, 10])
    a = F(math.isqrt(c))
    b = a + 1
    steps, lo, hi = [], a, b
    for _ in range(3):
        m = (lo + hi) / 2
        steps.append((lo, hi, m))
        if (lo * lo - c) * (m * m - c) <= 0:
            hi = m
        else:
            lo = m
    ans = steps[-1][2]
    trail = "; ".join(f"$[{float(l):g}, {float(r):g}]$ gives $c = {float(m):g}$" for l, r, m in steps)
    return Question(
        prompt=f"Run bisection on $f(x) = x^2 - {c}$, starting from $[{int(a)}, {int(b)}]$. What is the third midpoint $c_3$?",
        kind="number", answer=float(ans), placeholder="a decimal",
        solution=f"Keep the half where $f$ changes sign: {trail}. So $c_3 = {float(ans):g}$ (and $\\sqrt{{{c}}} \\approx {math.sqrt(c):.4f}$).",
    )


@quiz("root-finding")
def newton_step(rng: random.Random) -> Question:
    kind = rng.choice(["sq", "cube"])
    if kind == "sq":
        c = rng.choice([2, 3, 5, 7, 10, 11])
        x0 = F(rng.randint(1, 4))
        x1 = x0 - (x0 * x0 - c) / (2 * x0)
        return Question(
            prompt=f"One Newton step for $f(x) = x^2 - {c}$ from $x_0 = {x0}$: what is $x_1$?",
            kind="number", answer=x1, placeholder="a fraction or decimal",
            solution=(f"$x_1 = x_0 - \\dfrac{{x_0^2 - {c}}}{{2x_0}} = {x0} - \\dfrac{{{x0 * x0 - c}}}{{{2 * x0}}} = {_fstr(x1)} "
                      f"\\approx {float(x1):.5f}$, heading for $\\sqrt{{{c}}} \\approx {math.sqrt(c):.5f}$."),
        )
    c = rng.choice([2, 3, 10, 20])
    x0 = F(rng.randint(1, 3))
    x1 = x0 - (x0 ** 3 - c) / (3 * x0 * x0)
    return Question(
        prompt=f"One Newton step for $f(x) = x^3 - {c}$ from $x_0 = {x0}$: what is $x_1$?",
        kind="number", answer=x1, placeholder="a fraction or decimal",
        solution=(f"$f'(x) = 3x^2$, so $x_1 = {x0} - \\dfrac{{{x0 ** 3} - {c}}}{{{3 * x0 * x0}}} = {_fstr(x1)} "
                  f"\\approx {float(x1):.5f}$, heading for $\\sqrt[3]{{{c}}} \\approx {c ** (1 / 3):.5f}$."),
    )


@quiz("root-finding")
def secant_step(rng: random.Random) -> Question:
    c = rng.choice([2, 3, 5, 6, 7])
    x0 = F(math.isqrt(c))
    x1 = x0 + 1
    f = lambda t: t * t - c
    x2 = x1 - f(x1) * (x1 - x0) / (f(x1) - f(x0))
    return Question(
        prompt=f"One secant step for $f(x) = x^2 - {c}$ with $x_0 = {x0}$ and $x_1 = {x1}$: what is $x_2$?",
        kind="number", answer=x2, placeholder="a fraction or decimal",
        solution=(f"$f(x_0) = {f(x0)}$ and $f(x_1) = {f(x1)}$. $x_2 = x_1 - f(x_1)\\dfrac{{x_1 - x_0}}{{f(x_1) - f(x_0)}} = {x1} - {f(x1)} \\cdot \\dfrac{{1}}{{{f(x1) - f(x0)}}} = {_fstr(x2)} "
                  f"\\approx {float(x2):.5f}$."),
    )


@quiz("root-finding")
def convergence_order(rng: random.Random) -> Question:
    kind = rng.choice(["linear", "quadratic", "superlinear"])
    e0 = rng.choice([1, 2, 3, 5])
    if kind == "linear":
        r = rng.choice([2, 10])
        errs = [f"{e0}\\times10^{{-1}}"] + [f"{e0}\\times10^{{-{1 + k}}}" if r == 10 else f"{e0 / 2 ** k:g}\\times10^{{-1}}" for k in range(1, 4)]
    elif kind == "quadratic":
        errs = [f"10^{{-{2 ** k}}}" for k in range(4)]
    else:
        errs = ["10^{-1}", "10^{-2}", "10^{-3}", "10^{-5}", "10^{-8}"]
    opts = ["Linear", "Quadratic", "Superlinear but not quadratic (like secant)"]
    ans = {"linear": 0, "quadratic": 1, "superlinear": 2}[kind]
    why = {"linear": "The error shrinks by the same factor each step, so it's linear: a fixed number of digits per step.",
           "quadratic": "The exponent doubles each step ($1, 2, 4, 8$): $|e_{n+1}| \\approx |e_n|^2$, which is quadratic.",
           "superlinear": "The exponents $1, 2, 3, 5, 8$ grow like Fibonacci numbers: each is the sum of the two before, so the ratio tends to $\\varphi \\approx 1.618$. That's the secant method's order."}[kind]
    return Question(
        prompt=f"An iteration's errors are ${_SEP.join(errs)}$. What is its rate of convergence?",
        kind="choice", answer=ans, choices=opts, solution=why,
    )


@quiz("root-finding")
def fixed_point_rate(rng: random.Random) -> Question:
    k = rng.choice([F(1, 2), F(1, 10), F(1, 4), F(9, 10), F(1, 3)])
    d = rng.choice([3, 6, 9])
    n = math.ceil(d / -math.log10(float(k)) - 1e-12)
    return Question(
        prompt=(f"A fixed-point iteration $x_{{n+1}} = g(x_n)$ has $|g'(x^*)| = {_fstr(k)}$ at its fixed point. "
                f"Roughly how many steps does it take to shrink the error by a factor of $10^{{{d}}}$?"),
        kind="number", answer=n, placeholder="a whole number",
        solution=(f"Each step multiplies the error by about ${_fstr(k)}$. You need $({_fstr(k)})^n \\le 10^{{-{d}}}$, so "
                  f"$n \\ge \\dfrac{{{d}}}{{\\log_{{10}} {_fstr(1 / k)}}} \\approx {d / -math.log10(float(k)):.2f}$: that's ${n}$ steps."),
    )


# ---------------------------------------------------------------- numerical integration

_POLYS = [("x^2", lambda x: x * x), ("x^3", lambda x: x ** 3), ("x^4", lambda x: x ** 4), ("x^2 + 1", lambda x: x * x + 1), ("2x^3 - x", lambda x: 2 * x ** 3 - x)]


def _trap(f, a, b, n):
    h = F(b - a, n)
    return h * (f(F(a)) / 2 + sum(f(a + k * h) for k in range(1, n)) + f(F(b)) / 2)


def _simp(f, a, b, n):
    h = F(b - a, n)
    return h / 3 * (f(F(a)) + f(F(b)) + sum(f(a + k * h) * (4 if k % 2 else 2) for k in range(1, n)))


@quiz("numerical-integration")
def trapezoid_value(rng: random.Random) -> Question:
    name, f = rng.choice(_POLYS)
    a, b = 0, rng.choice([1, 2])
    n = rng.choice([2, 4])
    h = F(b - a, n)
    v = _trap(f, a, b, n)
    vals = ", ".join(_fstr(f(a + k * h)) for k in range(n + 1))
    return Question(
        prompt=f"Use the trapezoid rule with $n = {n}$ to approximate $\\int_{a}^{b} {name}\\,dx$.",
        kind="number", answer=v, placeholder="a fraction or decimal",
        solution=(f"$h = {_fstr(h)}$, and the values are ${vals}$. "
                  f"$T_{n} = h\\left[\\tfrac12 f_0 + f_1 + \\dots + \\tfrac12 f_{n}\\right] = {_fstr(v)}$."),
    )


@quiz("numerical-integration")
def simpson_value(rng: random.Random) -> Question:
    name, f = rng.choice(_POLYS + [("x^4", lambda x: x ** 4)])
    a, b = 0, rng.choice([1, 2])
    n = 2
    h = F(b - a, n)
    v = _simp(f, a, b, n)
    exact = {"x^2": F(b ** 3, 3), "x^3": F(b ** 4, 4), "x^4": F(b ** 5, 5), "x^2 + 1": F(b ** 3, 3) + b, "2x^3 - x": F(b ** 4, 2) - F(b * b, 2)}[name]
    note = "Simpson is exact for polynomials up to degree $3$, so this is the exact value." if v == exact else f"The exact value is ${_fstr(exact)}$: Simpson isn't exact for degree $4$."
    return Question(
        prompt=f"Use Simpson's rule with $n = 2$ to approximate $\\int_{a}^{b} {name}\\,dx$.",
        kind="number", answer=v, placeholder="a fraction or decimal",
        solution=(f"$h = {_fstr(h)}$. $S_2 = \\frac{{h}}{{3}}\\left[f({a}) + 4f({_fstr(h)}) + f({b})\\right] = \\frac{{{_fstr(h)}}}{{3}}\\left[{_fstr(f(F(a)))} + 4 \\cdot {_fstr(f(h))} + {_fstr(f(F(b)))}\\right] = {_fstr(v)}$. "
                  + note),
    )


@quiz("numerical-integration")
def error_after_refining(rng: random.Random) -> Question:
    m = rng.choice(["trapezoid", "Simpson", "Monte Carlo"])
    k = rng.choice([2, 4]) if m != "Monte Carlo" else rng.choice([4, 16, 100])
    E = rng.choice([F(8, 100), F(16, 1000), F(32, 10000), F(64, 1000)])
    p = {"trapezoid": 2, "Simpson": 4, "Monte Carlo": F(1, 2)}[m]
    ans = float(E) / k ** float(p)
    pt = "1/2" if m == "Monte Carlo" else str(p)
    return Question(
        prompt=(f"{_RULE_NAME[m]} with $n$ {'panels' if m != 'Monte Carlo' else 'samples'} has error about ${float(E):g}$"
                f"{' (standard error)' if m == 'Monte Carlo' else ''}. What error do you expect with ${k}n$ instead? (Give at least 3 significant figures.)"),
        kind="number", answer=ans, placeholder="a decimal",
        solution=(f"The error is $O(n^{{-{pt}}})$, so multiplying $n$ by ${k}$ divides it by ${k}^{{{pt}}} = {k ** float(p):g}$: "
                  f"${float(E):g} / {k ** float(p):g} = {ans:.4g}$."),
    )


@quiz("numerical-integration")
def mc_sample_size(rng: random.Random) -> Question:
    sigma = rng.choice([F(1, 2), F(2), F(3), F(5), F(1, 5)])
    se = rng.choice([F(1, 100), F(1, 1000), F(1, 50)])
    n = math.ceil((sigma / se) ** 2)
    return Question(
        prompt=f"A Monte Carlo estimate has $\\sigma = {_fstr(sigma)}$ per sample. How many samples make its standard error $\\sigma/\\sqrt n$ at most ${float(se):g}$?",
        kind="number", answer=n, placeholder="a whole number",
        solution=f"Need $\\sqrt n \\ge \\sigma / \\mathrm{{SE}} = {float(sigma / se):g}$, so $n \\ge {float(sigma / se):g}^2 = {_g(n)}$.",
    )


@quiz("numerical-integration")
def trapezoid_bound(rng: random.Random) -> Question:
    a, b = 0, rng.choice([1, 2, 3])
    M = rng.choice([1, 2, 6, 12])
    n = rng.choice([4, 10, 20, 100])
    bound = F((b - a) ** 3 * M, 12 * n * n)
    return Question(
        prompt=(f"On $[{a}, {b}]$, $|f''(x)| \\le {M}$. Using $|E| \\le \\dfrac{{(b - a)^3}}{{12n^2}}\\max|f''|$, what is the error bound for the trapezoid rule with $n = {n}$? "
                "(Give at least 3 significant figures.)"),
        kind="number", answer=bound, placeholder="a fraction or decimal",
        solution=(f"$\\dfrac{{(b - a)\\,h^2}}{{12}}M$ with $h = (b - a)/n$ is $\\dfrac{{{b - a}^3 \\cdot {M}}}{{12 \\cdot {n}^2}} = {_fstr(bound)} \\approx {_sci(float(bound), 4) if bound < F(1, 1000) else format(float(bound), '.4g')}$."),
    )


@quiz("numerical-integration")
def which_order(rng: random.Random) -> Question:
    pairs = [("the trapezoid rule", 4, 0), ("Simpson's rule", 16, 1), ("Monte Carlo", 1.41, 2)]
    name, ratio, ans = rng.choice(pairs)
    p_tex = ["2", "4", "\\tfrac12"][ans]
    return Question(
        prompt=f"Doubling $n$ divides a quadrature method's error by about ${ratio:g}$. What is its order of convergence?",
        kind="choice", answer=ans, choices=["$O(n^{-2})$, like the trapezoid rule", "$O(n^{-4})$, like Simpson's rule", "$O(n^{-1/2})$, like Monte Carlo"],
        solution=f"$2^p \\approx {ratio:g}$ gives $p = {p_tex}$: the error behaves like that of {name}.",
    )
