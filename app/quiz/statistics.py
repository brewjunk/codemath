"""Quick-check generators for the Statistics section."""
from __future__ import annotations

import math
import random
from fractions import Fraction as F

from . import Question, quiz

_APPROX = "\\approx"
_LE = "\\le"


def _fs(x: F) -> str:
    x = F(x)
    if x.denominator == 1:
        return str(x.numerator)
    return ("-" if x < 0 else "") + f"\\tfrac{{{abs(x.numerator)}}}{{{x.denominator}}}"


def _tail(num: int, den: int) -> str:
    """After writing \\frac{num}{den}: '= reduced' if it reduces, then '= decimal' or '≈ decimal'."""
    x = F(num, den)
    out = "" if (x.numerator, x.denominator) == (num, den) else f" = {_fs(x)}"
    if x.denominator != 1:
        d = x.denominator
        while d % 2 == 0: d //= 2
        while d % 5 == 0: d //= 5
        out += f" = {float(x):g}" if d == 1 and len(f"{float(x):g}") < 9 else f" \\approx {float(x):.4g}"
    return out


def _data(rng: random.Random, n: int, lo: int = 1, hi: int = 12) -> list[int]:
    while True:
        xs = [rng.randint(lo, hi) for _ in range(n)]
        if sum(xs) % n == 0 and len(set(xs)) > 2:
            return xs


# ---------------------------------------------------------------- estimation

@quiz("estimation")
def sample_variance(rng: random.Random) -> Question:
    n = rng.choice([4, 5, 6])
    xs = _data(rng, n)
    m = sum(xs) // n
    ss = sum((x - m) ** 2 for x in xs)
    s2 = F(ss, n - 1)
    return Question(
        prompt=f"Find the sample variance $s^2$ (dividing by $n - 1$) of ${', '.join(map(str, xs))}$.",
        kind="number", answer=s2, placeholder="a fraction or decimal",
        solution=(f"$\\bar x = \\frac{{{sum(xs)}}}{{{n}}} = {m}$. The squared deviations add up to "
                  f"${' + '.join(str((x - m) ** 2) for x in xs)} = {ss}$, so $s^2 = \\frac{{{ss}}}{{{n - 1}}}{_tail(ss, n - 1)}$."),
    )


@quiz("estimation")
def mle_bernoulli(rng: random.Random) -> Question:
    n = rng.choice([10, 20, 25, 40, 50])
    k = rng.randint(1, n - 1)
    p = F(k, n)
    return Question(
        prompt=f"A coin shows ${k}$ heads in ${n}$ flips. What is the maximum likelihood estimate of $p = P(\\text{{heads}})$?",
        kind="number", answer=p, placeholder="a fraction or decimal",
        solution=(f"$\\ell(p) = {k}\\log p + {n - k}\\log(1 - p)$. Setting $\\ell'(p) = \\frac{{{k}}}{{p}} - \\frac{{{n - k}}}{{1 - p}} = 0$ gives "
                  f"$\\hat p = \\frac{{{k}}}{{{n}}} = {float(p):g}$."),
    )


@quiz("estimation")
def mle_exponential(rng: random.Random) -> Question:
    n = rng.choice([4, 5])
    xs = [rng.randint(1, 9) for _ in range(n)]
    lam = F(n, sum(xs))
    return Question(
        prompt=f"Waiting times ${', '.join(map(str, xs))}$ are modelled as Exponential($\\lambda$). What is the maximum likelihood estimate $\\hat\\lambda$?",
        kind="number", answer=lam, placeholder="a fraction or decimal",
        solution=(f"$\\ell(\\lambda) = n\\log\\lambda - \\lambda\\sum x_i = {n}\\log\\lambda - {sum(xs)}\\lambda$, so $\\ell'(\\lambda) = \\frac{{{n}}}{{\\lambda}} - {sum(xs)} = 0$ "
                  f"and $\\hat\\lambda = \\frac{{{n}}}{{{sum(xs)}}}{_tail(n, sum(xs))}$: one over the mean waiting time."),
    )


@quiz("estimation")
def biased_variance(rng: random.Random) -> Question:
    n = rng.randint(2, 12)
    s2 = rng.choice([1, 4, 9, 10, 12, 25])
    e = F((n - 1) * s2, n)
    return Question(
        prompt=(f"Samples of size ${n}$ come from a distribution with variance $\\sigma^2 = {s2}$. On average, what is the estimate "
                "$\\hat\\sigma^2 = \\frac1n\\sum (X_i - \\bar X)^2$ (dividing by $n$)?"),
        kind="number", answer=e, placeholder="a fraction or decimal",
        solution=(f"$E\\left[\\sum(X_i - \\bar X)^2\\right] = (n - 1)\\sigma^2$, so dividing by $n$ gives $\\frac{{n-1}}{{n}}\\sigma^2 = \\frac{{{n - 1}}}{{{n}}} \\times {s2} = {_fs(e)}$. "
                  "It's biased low; dividing by $n - 1$ fixes that."),
    )


@quiz("estimation")
def mse_decomposition(rng: random.Random) -> Question:
    b = rng.choice([F(1, 2), F(1), F(2), F(3, 10), F(0)])
    v = rng.choice([F(1, 4), F(1), F(2), F(9, 100), F(3)])
    mse = v + b * b
    return Question(
        prompt=f"An estimator has bias ${_fs(b)}$ and variance ${_fs(v)}$. What is its mean squared error?",
        kind="number", answer=mse, placeholder="a fraction or decimal",
        solution=f"$\\operatorname{{MSE}} = \\operatorname{{Var}} + \\operatorname{{bias}}^2 = {_fs(v)} + ({_fs(b)})^2 = {_fs(mse)}$.",
    )


@quiz("estimation")
def standard_error(rng: random.Random) -> Question:
    sigma = rng.choice([2, 3, 5, 6, 10, 12, 15])
    n = rng.choice([4, 9, 16, 25, 36, 100])
    se = F(sigma) / math.isqrt(n)
    return Question(
        prompt=f"Each measurement has standard deviation $\\sigma = {sigma}$. What is the standard error of the mean of ${n}$ independent measurements?",
        kind="number", answer=se, placeholder="a number",
        solution=f"$\\operatorname{{SE}}(\\bar X) = \\frac{{\\sigma}}{{\\sqrt n}} = \\frac{{{sigma}}}{{\\sqrt{{{n}}}}} = \\frac{{{sigma}}}{{{math.isqrt(n)}}}{_tail(sigma, math.isqrt(n))}$.",
    )


# ---------------------------------------------------------------- confidence intervals

_Z = {80: 1.282, 90: 1.645, 95: 1.96, 99: 2.576}


@quiz("confidence-intervals")
def z_interval_endpoint(rng: random.Random) -> Question:
    n = rng.choice([16, 25, 36, 49, 64, 100])
    sigma = rng.choice([4, 5, 10, 12, 20, 30])
    xbar = rng.randint(20, 300)
    lvl = rng.choice([90, 95, 99])
    se = sigma / math.isqrt(n)
    which = rng.choice(["lower", "upper"])
    ans = xbar - _Z[lvl] * se if which == "lower" else xbar + _Z[lvl] * se
    return Question(
        prompt=f"A sample of ${n}$ has $\\bar x = {xbar}$, and $\\sigma = {sigma}$ is known. What is the {which} end of the ${lvl}\\%$ confidence interval for $\\mu$?",
        kind="number", answer=round(ans, 6), placeholder="a decimal",
        solution=(f"$\\mathrm{{SE}} = {sigma}/\\sqrt{{{n}}} {'=' if (sigma * 1000) % math.isqrt(n) == 0 else _APPROX} {se:.4g}$ and $z^* = {_Z[lvl]}$, so the margin is ${_Z[lvl]} \\times {se:.4g} \\approx {_Z[lvl] * se:.4g}$. "
                  f"The interval is ${xbar} \\pm {_Z[lvl] * se:.4g}$, so the {which} end is ${ans:.4g}$."),
    )


@quiz("confidence-intervals")
def proportion_margin(rng: random.Random) -> Question:
    n = rng.choice([400, 500, 1000, 1600, 2500])
    p = rng.choice([0.2, 0.3, 0.4, 0.5, 0.6, 0.45])
    m = 1.96 * math.sqrt(p * (1 - p) / n)
    return Question(
        prompt=f"In a sample of ${n}$, a proportion $\\hat p = {p}$ say yes. What is the margin of error of the $95\\%$ interval? (Give at least 3 significant figures.)",
        kind="number", answer=m, placeholder="e.g. 0.031",
        solution=f"$1.96\\sqrt{{\\hat p(1 - \\hat p)/n}} = 1.96\\sqrt{{{p} \\times {1 - p:g} / {n}}} = 1.96 \\times {math.sqrt(p * (1 - p) / n):.4g} \\approx {m:.4g}$.",
    )


@quiz("confidence-intervals")
def sample_size_for_margin(rng: random.Random) -> Question:
    kind = rng.choice(["mean", "prop"])
    lvl = rng.choice([90, 95, 99])
    z = _Z[lvl]
    if kind == "mean":
        sigma = rng.choice([5, 10, 15, 20])
        E = rng.choice([1, 2, 2.5, 5])
        n = math.ceil((z * sigma / E) ** 2 - 1e-9)
        return Question(
            prompt=f"With $\\sigma = {sigma}$, how many observations give a ${lvl}\\%$ interval for the mean with margin of error at most ${E:g}$?",
            kind="number", answer=n, placeholder="a whole number",
            solution=f"$n \\ge (z^*\\sigma/E)^2 = ({z} \\times {sigma} / {E:g})^2 = {(z * sigma / E) ** 2:.2f}$, so round up to $n = {n}$.",
        )
    E = rng.choice([0.01, 0.02, 0.03, 0.05])
    n = math.ceil((z * 0.5 / E) ** 2 - 1e-9)
    return Question(
        prompt=f"Planning a poll with no idea of $p$, how many people give a ${lvl}\\%$ margin of error at most ${E:g}$? (Use the worst case $p = 0.5$.)",
        kind="number", answer=n, placeholder="a whole number",
        solution=f"$n \\ge (z^* \\times 0.5 / E)^2 = ({z} \\times 0.5 / {E:g})^2 = {(z * 0.5 / E) ** 2:.2f}$, so round up to $n = {n}$.",
    )


@quiz("confidence-intervals")
def width_scaling(rng: random.Random) -> Question:
    w = rng.choice([2, 4, 6, 8, 12])
    k = rng.choice([4, 9, 16, 25, F(1, 4)])
    ans = F(w) / math.isqrt(k) if isinstance(k, int) else F(w) * 2
    desc = f"${k}$ times as many observations" if isinstance(k, int) else "a quarter as many observations"
    return Question(
        prompt=f"A confidence interval has width ${w}$. Keeping everything else the same, what width do you expect with {desc}?",
        kind="number", answer=ans, placeholder="a number",
        solution=(f"The width is proportional to $1/\\sqrt n$. Multiplying $n$ by ${_fs(F(k))}$ multiplies the width by $1/\\sqrt{{{_fs(F(k))}}} = {_fs(F(1, math.isqrt(k)) if isinstance(k, int) else F(2))}$, "
                  f"giving ${_fs(ans)}$."),
    )


@quiz("confidence-intervals")
def ci_meaning(rng: random.Random) -> Question:
    opts = ["If we repeated the sampling many times, about 95% of the intervals built this way would contain $\\mu$",
            "There is a 95% probability that $\\mu$ lies in this particular interval",
            "95% of the data lie inside the interval",
            "If we repeated the sampling, 95% of sample means would fall in this interval"]
    order = list(range(4))
    rng.shuffle(order)
    lo = rng.randint(10, 40)
    return Question(
        prompt=f"A study reports a 95% confidence interval for a mean of $[{lo}.2,\\ {lo + 6}.8]$. Which statement is correct?",
        kind="choice", answer=order.index(0), choices=[opts[k] for k in order],
        solution=("The 95% is a property of the procedure. $\\mu$ is fixed, so this particular interval either contains it or doesn't. "
                  "The interval is about $\\mu$, not about individual data points, and future sample means centre on $\\mu$, not on this interval."),
    )


@quiz("confidence-intervals")
def t_interval(rng: random.Random) -> Question:
    n, t = rng.choice([(5, 2.776), (10, 2.262), (30, 2.045)])
    s = rng.choice([1.5, 2, 3, 4.5, 6])
    xbar = rng.randint(10, 90)
    half = t * s / math.sqrt(n)
    return Question(
        prompt=f"A sample of ${n}$ has $\\bar x = {xbar}$ and $s = {s:g}$ ($\\sigma$ unknown). Using $t^*_{{{n - 1}}} = {t}$, what is the margin of error of the 95% interval? (Give at least 3 significant figures.)",
        kind="number", answer=half, placeholder="a decimal",
        solution=f"$t^*\\frac{{s}}{{\\sqrt n}} = {t} \\times \\frac{{{s:g}}}{{\\sqrt{{{n}}}}} = {t} \\times {s / math.sqrt(n):.4g} \\approx {half:.4g}$. The interval is ${xbar} \\pm {half:.3g}$.",
    )


# ---------------------------------------------------------------- hypothesis testing

_PHI = {1: 0.8413, 1.5: 0.9332, 2: 0.9772, 2.5: 0.9938, 3: 0.9987}


@quiz("hypothesis-testing")
def z_statistic(rng: random.Random) -> Question:
    n = rng.choice([16, 25, 64, 100])          # sqrt(n) of 4, 5, 8 or 10 keeps x-bar a terminating decimal
    sigma = rng.choice([4, 5, 10, 12, 20, 30])
    se = F(sigma, math.isqrt(n))
    z = F(rng.choice([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), 2)
    mu0 = rng.randint(20, 300)
    xbar = mu0 + z * se
    return Question(
        prompt=f"Testing $H_0: \\mu = {mu0}$ with $\\sigma = {sigma}$, a sample of ${n}$ gives $\\bar x = {float(xbar):g}$. What is the $z$ statistic?",
        kind="number", answer=z, placeholder="a decimal",
        solution=f"$z = \\dfrac{{\\bar x - \\mu_0}}{{\\sigma/\\sqrt n}} = \\dfrac{{{float(xbar):g} - {mu0}}}{{{sigma}/{math.isqrt(n)}}} = \\dfrac{{{float(xbar - mu0):g}}}{{{float(se):g}}} = {float(z):g}$.",
    )


@quiz("hypothesis-testing")
def p_from_z(rng: random.Random) -> Question:
    z = rng.choice(list(_PHI))
    sgn = rng.choice([1, -1])
    side = rng.choice(["two", "right", "left"])
    zz = sgn * z
    tail = round(1 - _PHI[z], 4)
    if side == "two":
        p = 2 * tail
        how = f"$p = 2(1 - \\Phi({z:g})) = 2(1 - {_PHI[z]}) = {p:.4f}$."
    elif side == "right":
        p = tail if zz > 0 else round(_PHI[z], 4)
        how = f"$p = P(Z \\ge {zz:g}) = " + (f"1 - \\Phi({z:g}) = {p:.4f}$." if zz > 0 else f"\\Phi({z:g}) = {p:.4f}$ (the statistic is on the wrong side for this alternative).")
    else:
        p = tail if zz < 0 else round(_PHI[z], 4)
        how = f"$p = P(Z \\le {zz:g}) = " + (f"1 - \\Phi({z:g}) = {p:.4f}$." if zz < 0 else f"\\Phi({z:g}) = {p:.4f}$ (the statistic is on the wrong side for this alternative).")
    alt = {"two": "\\mu \\ne \\mu_0", "right": "\\mu > \\mu_0", "left": "\\mu < \\mu_0"}[side]
    table = ", ".join(f"\\Phi({k:g}) = {v}" for k, v in _PHI.items())
    return Question(
        prompt=f"A z-test of $H_1: {alt}$ gives $z = {zz:g}$. What is the p-value? Use ${table}$.",
        kind="number", answer=round(p, 4), placeholder="e.g. 0.0456",
        solution=how,
    )


@quiz("hypothesis-testing")
def reject_or_not(rng: random.Random) -> Question:
    p = rng.choice([0.003, 0.012, 0.031, 0.049, 0.051, 0.08, 0.2, 0.0004])
    a = rng.choice([0.05, 0.01, 0.1])
    rej = p <= a
    return Question(
        prompt=f"A test gives $p = {p}$. At significance level $\\alpha = {a}$, what do you conclude?",
        kind="choice", answer=0 if rej else 1, choices=["Reject $H_0$", "Don't reject $H_0$"],
        solution=(f"Reject exactly when $p \\le \\alpha$. Here ${p} {_LE if rej else '>'} {a}$, so "
                  + ("reject $H_0$." if rej else "the data aren't surprising enough to reject $H_0$. That isn't evidence that $H_0$ is true.")),
    )


_ERRS = [
    ("A spam filter sends a genuine email to the spam folder ($H_0$: the email is genuine).", 0),
    ("A drug that really works fails to show a significant effect in a small trial.", 1),
    ("An A/B test declares the new button better, but it actually makes no difference.", 0),
    ("A performance test misses a real slowdown because the benchmark is noisy.", 1),
    ("An intrusion detector raises an alarm on normal traffic.", 0),
    ("A test for a disease comes back negative for someone who has it ($H_0$: healthy).", 1),
]


@quiz("hypothesis-testing")
def error_type(rng: random.Random) -> Question:
    s, t = rng.choice(_ERRS)
    return Question(
        prompt=s + " Which kind of error is this?",
        kind="choice", answer=t, choices=["Type I (false positive)", "Type II (false negative)"],
        solution=("Rejecting a true $H_0$ is a type I error: a false alarm." if t == 0 else "Failing to reject a false $H_0$ is a type II error: a missed effect."),
    )


@quiz("hypothesis-testing")
def chi_square_die(rng: random.Random) -> Question:
    n = rng.choice([60, 120])
    E = n // 6
    while True:
        O = [E + rng.randint(-E // 2, E // 2) for _ in range(5)]
        last = n - sum(O)
        if 1 <= last <= 2 * E:
            O.append(last)
            break
    chi = F(sum((o - E) ** 2 for o in O), E)
    return Question(
        prompt=f"A die is rolled ${n}$ times, giving counts ${', '.join(map(str, O))}$ for faces 1 to 6. What is the $\\chi^2$ statistic for the hypothesis that it's fair?",
        kind="number", answer=chi, placeholder="a decimal",
        solution=(f"Each expected count is ${n}/6 = {E}$. $\\chi^2 = \\sum\\frac{{(O - E)^2}}{{E}} = \\frac{{{' + '.join(str((o - E) ** 2) for o in O)}}}{{{E}}} = {_fs(chi)}"
                  + (f" = {float(chi):g}" if chi.denominator != 1 and len(f"{float(chi):g}") < 8 else "") + f"$, on $5$ degrees of freedom. The 5% critical value is $11.07$, so "
                  + ("this is evidence the die is unfair." if chi > F(1107, 100) else "there's no evidence against fairness.")),
    )


@quiz("hypothesis-testing")
def multiple_testing(rng: random.Random) -> Question:
    m = rng.choice([5, 10, 20, 50])
    a = rng.choice([0.05, 0.01])
    p = 1 - (1 - a) ** m
    return Question(
        prompt=f"You run ${m}$ independent tests at $\\alpha = {a}$, and every null hypothesis is true. What is the probability of at least one false positive? (Give at least 3 significant figures.)",
        kind="number", answer=p, placeholder="a decimal",
        solution=(f"$1 - (1 - {a})^{{{m}}} = 1 - {1 - a:g}^{{{m}}} \\approx {p:.4f}$. A Bonferroni correction tests each at $\\alpha/m = {a / m:g}$ "
                  "to keep the overall false-positive rate at most $\\alpha$."),
    )


# ---------------------------------------------------------------- regression & classification

def _xy(rng: random.Random) -> tuple[list[int], list[int]]:
    while True:
        n = rng.randint(4, 5)
        xs = sorted(rng.sample(range(0, 9), n))
        b, a = rng.choice([1, 2, -1, 3]), rng.randint(0, 5)
        ys = [a + b * x + rng.randint(-2, 2) for x in xs]
        sxx = sum((x - F(sum(xs), n)) ** 2 for x in xs)
        if sxx and len(set(ys)) > 1 and sum(xs) % n == 0:
            return xs, ys


def _ls(xs, ys):
    n = len(xs)
    mx, my = F(sum(xs), n), F(sum(ys), n)
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    syy = sum((y - my) ** 2 for y in ys)
    b = sxy / sxx
    return mx, my, sxx, sxy, syy, b, my - b * mx


def _pairs(xs, ys) -> str:
    return ",\\ ".join(f"({x}, {y})" for x, y in zip(xs, ys))


@quiz("regression")
def ls_slope(rng: random.Random) -> Question:
    xs, ys = _xy(rng)
    mx, my, sxx, sxy, _syy, b, _a = _ls(xs, ys)
    return Question(
        prompt=f"Find the slope $b$ of the least-squares line $\\hat y = a + bx$ through the points ${_pairs(xs, ys)}$.",
        kind="number", answer=b, placeholder="a fraction or decimal",
        solution=(f"$\\bar x = {_fs(mx)}$ and $\\bar y = {_fs(my)}$. Then $S_{{xx}} = \\sum(x - \\bar x)^2 = {_fs(sxx)}$ and "
                  f"$S_{{xy}} = \\sum(x - \\bar x)(y - \\bar y) = {_fs(sxy)}$, so $b = S_{{xy}}/S_{{xx}} = {_fs(b)}$."),
    )


@quiz("regression")
def ls_intercept(rng: random.Random) -> Question:
    xs, ys = _xy(rng)
    mx, my, _sxx, _sxy, _syy, b, a = _ls(xs, ys)
    bs = f"({_fs(b)})" if b < 0 else _fs(b)
    return Question(
        prompt=(f"The least-squares line through ${_pairs(xs, ys)}$ has slope $b = {_fs(b)}$. "
                "What is its intercept $a$?"),
        kind="number", answer=a, placeholder="a fraction or decimal",
        solution=f"The line passes through $(\\bar x, \\bar y) = ({_fs(mx)}, {_fs(my)})$, so $a = \\bar y - b\\bar x = {_fs(my)} - {bs} \\cdot {_fs(mx)} = {_fs(a)}$.",
    )


@quiz("regression")
def r_squared(rng: random.Random) -> Question:
    xs, ys = _xy(rng)
    _mx, _my, sxx, sxy, syy, b, a = _ls(xs, ys)
    sse = sum((y - a - b * x) ** 2 for x, y in zip(xs, ys))
    r2 = 1 - sse / syy
    return Question(
        prompt=(f"For the points ${_pairs(xs, ys)}$, the least-squares line has $\\text{{SSE}} = {_fs(sse)}$, and "
                f"$S_{{yy}} = \\sum(y - \\bar y)^2 = {_fs(syy)}$. What is $R^2$?"),
        kind="number", answer=r2, placeholder="3 s.f. or a fraction",
        solution=(f"$R^2 = 1 - \\text{{SSE}}/S_{{yy}} = 1 - {_fs(sse)}/{_fs(syy)} = {_fs(r2)} {_APPROX} {float(r2):.4f}$. "
                  f"(Check: $r^2 = S_{{xy}}^2/(S_{{xx}}S_{{yy}}) = {_fs(sxy * sxy / (sxx * syy))}$, the same.)"),
    )


@quiz("regression")
def logistic_probability(rng: random.Random) -> Question:
    w0 = rng.choice([-4, -3, -2, -1])
    w1 = rng.choice([F(1, 2), 1, F(3, 2), 2, F(4, 5)])
    x = rng.randint(0, 8)
    z = w0 + w1 * x
    p = 1 / (1 + math.exp(-float(z)))
    return Question(
        prompt=f"A logistic model has $P(y = 1 \\mid x) = \\operatorname{{sig}}({w0} + {_fs(F(w1))}x)$. What is the predicted probability at $x = {x}$?",
        kind="number", answer=p, placeholder="3 s.f., e.g. 0.731",
        solution=(f"$z = {w0} + {_fs(F(w1))} \\cdot {x} = {_fs(F(z))}$, so $p = \\operatorname{{sig}}(z) = \\dfrac{{1}}{{1 + e^{{-z}}}} {_APPROX} {p:.4f}$. "
                  + (f"{'Above' if p > 0.5 else 'Below'} $\\tfrac12$, so the model predicts class ${1 if p > 0.5 else 0}$." if z != 0 else "Exactly $\\tfrac12$: the point is on the decision boundary.")),
    )


@quiz("regression")
def logistic_boundary(rng: random.Random) -> Question:
    w0 = rng.choice([-6, -5, -4, -3, -2])
    w1 = rng.choice([F(1, 2), 1, 2, F(3, 2), 3])
    xb = F(-w0) / F(w1)
    return Question(
        prompt=f"At what value of $x$ does the logistic model $P(y = 1) = \\operatorname{{sig}}({w0} + {_fs(F(w1))}x)$ switch its prediction from class $0$ to class $1$?",
        kind="number", answer=xb, placeholder="a number",
        solution=f"The boundary is where $p = \\tfrac12$, i.e. where $z = 0$: ${w0} + {_fs(F(w1))}x = 0$, so $x = {_fs(xb)}$.",
    )


@quiz("regression")
def odds_multiplier(rng: random.Random) -> Question:
    w1 = rng.choice([0.3, 0.5, 0.7, 1.0, -0.4, 1.2])
    k = rng.choice([1, 2, 3])
    m = math.exp(w1 * k)
    return Question(
        prompt=(f"In a logistic model the coefficient of feature $x$ is ${w1:g}$. If $x$ increases by ${k}$ (other features fixed), "
                "by what factor are the odds $p/(1 - p)$ multiplied?"),
        kind="number", answer=m, placeholder="3 s.f.",
        solution=(f"The log-odds is linear: it changes by ${w1:g} \\times {k} = {w1 * k:g}$. So the odds are multiplied by "
                  f"$e^{{{w1 * k:g}}} {_APPROX} {m:.4f}$."),
    )


@quiz("regression")
def logistic_gradient(rng: random.Random) -> Question:
    p = rng.choice([F(1, 5), F(3, 10), F(7, 10), F(9, 10), F(1, 2), F(2, 5)])
    y = rng.randint(0, 1)
    x = rng.choice([1, 2, 3, -1, -2, 4])
    g = (p - y) * x
    return Question(
        prompt=(f"For one training example with feature $x = {x}$ and label $y = {y}$, a logistic model currently predicts $p = {_fs(p)}$. "
                "What is the gradient of the cross-entropy loss with respect to the weight $w$ on $x$?"),
        kind="number", answer=g, placeholder="a number",
        solution=(f"$\\dfrac{{\\partial L}}{{\\partial w}} = (p - y)\\,x = ({_fs(p)} - {y}) \\cdot {x} = {_fs(g)}$. "
                  f"Gradient descent subtracts $\\eta$ times this from $w$, which moves $p$ towards the label $y = {y}$."),
    )


# ---------------------------------------------------------------- Bayesian inference

def _beta_prior(rng: random.Random) -> tuple[int, int]:
    return rng.choice([(1, 1), (2, 2), (3, 3), (5, 5), (2, 8), (8, 2), (10, 10), (1, 3)])


@quiz("bayesian-inference")
def beta_posterior_params(rng: random.Random) -> Question:
    a, b = _beta_prior(rng)
    n = rng.randint(5, 30)
    h = rng.randint(0, n)
    return Question(
        prompt=f"A coin's bias $p$ has prior $\\text{{Beta}}({a}, {b})$. You see ${h}$ head{'' if h == 1 else 's'} in ${n}$ flips. The posterior is $\\text{{Beta}}(\\alpha, \\beta)$. Give $(\\alpha, \\beta)$.",
        kind="vector", answer=(a + h, b + n - h), placeholder="(alpha, beta)",
        solution=(f"The Beta prior is conjugate to the binomial likelihood: add heads to $\\alpha$ and tails to $\\beta$. "
                  f"$\\text{{Beta}}({a} + {h},\\ {b} + {n - h}) = \\text{{Beta}}({a + h}, {b + n - h})$."),
    )


@quiz("bayesian-inference")
def posterior_mean(rng: random.Random) -> Question:
    a, b = _beta_prior(rng)
    n = rng.randint(4, 20)
    h = rng.randint(0, n)
    m = F(a + h, a + b + n)
    return Question(
        prompt=f"Prior $\\text{{Beta}}({a}, {b})$, then ${h}$ head{'' if h == 1 else 's'} and ${n - h}$ tail{'' if n - h == 1 else 's'}. What is the posterior mean of $p$?",
        kind="number", answer=m, placeholder="a fraction",
        solution=(f"The posterior is $\\text{{Beta}}({a + h}, {b + n - h})$, with mean $\\dfrac{{\\alpha}}{{\\alpha + \\beta}} = \\dfrac{{{a + h}}}{{{a + b + n}}}"
                  f"{'' if m.denominator == a + b + n else ' = ' + _fs(m)}$. It lies between the prior mean ${_fs(F(a, a + b))}$ and the data's ${_fs(F(h, n))}$."),
    )


@quiz("bayesian-inference")
def map_estimate(rng: random.Random) -> Question:
    a, b = rng.choice([(2, 2), (3, 3), (2, 5), (5, 2), (4, 4), (3, 2)])
    n = rng.randint(4, 16)
    h = rng.randint(0, n)
    A, B = a + h, b + n - h
    mode = F(A - 1, A + B - 2)
    return Question(
        prompt=f"With prior $\\text{{Beta}}({a}, {b})$ and data of ${h}$ head{'' if h == 1 else 's'} in ${n}$ flips, what is the MAP (posterior mode) estimate of $p$?",
        kind="number", answer=mode, placeholder="a fraction",
        solution=(f"Posterior $\\text{{Beta}}({A}, {B})$. Its mode is $\\dfrac{{\\alpha - 1}}{{\\alpha + \\beta - 2}} = \\dfrac{{{A - 1}}}{{{A + B - 2}}}"
                  f"{'' if mode.denominator == A + B - 2 else ' = ' + _fs(mode)}$. (The MLE would be ${_fs(F(h, n))}$.)"),
    )


@quiz("bayesian-inference")
def rule_of_succession(rng: random.Random) -> Question:
    n = rng.randint(3, 50)
    h = rng.choice([0, n, rng.randint(1, n - 1)])
    pr = F(h + 1, n + 2)
    return Question(
        prompt=(f"An event happened ${h}$ times in ${n}$ independent trials. Starting from a uniform prior on its probability, "
                "what is the probability it happens on the next trial?"),
        kind="number", answer=pr, placeholder="a fraction",
        solution=(f"Uniform prior $= \\text{{Beta}}(1, 1)$, so the posterior is $\\text{{Beta}}({h + 1}, {n - h + 1})$. The predictive probability is its mean, "
                  f"$\\dfrac{{h + 1}}{{n + 2}} = {_fs(pr)}$ (Laplace's rule of succession)" + (", which isn't $0$ even though it has never happened." if h == 0 else ".")),
    )


@quiz("bayesian-inference")
def discrete_prior_update(rng: random.Random) -> Question:
    q = rng.choice([F(1, 2), F(1, 3), F(1, 4), F(2, 3)])        # prior that the coin is biased
    pb = rng.choice([F(3, 4), F(2, 3), F(4, 5), F(9, 10)])      # P(heads | biased)
    k = rng.randint(1, 4)                                          # k heads in a row
    lb, lf = pb ** k, F(1, 2) ** k
    post = lb * q / (lb * q + lf * (1 - q))
    return Question(
        prompt=(f"A coin is either fair or biased with $P(\\text{{heads}}) = {_fs(pb)}$. Your prior probability that it's biased is ${_fs(q)}$. "
                f"It lands heads ${k}$ time{'s' if k > 1 else ''} in a row. What is the posterior probability that it's biased?"),
        kind="number", answer=post, placeholder="a fraction or 3 s.f.",
        solution=(f"Likelihoods: $({_fs(pb)})^{{{k}}} = {_fs(lb)}$ if biased and $(\\tfrac12)^{{{k}}} = {_fs(lf)}$ if fair. "
                  f"Posterior $= \\dfrac{{{_fs(lb)} \\cdot {_fs(q)}}}{{{_fs(lb)} \\cdot {_fs(q)} + {_fs(lf)} \\cdot {_fs(1 - q)}}} = {_fs(post)} {_APPROX} {float(post):.4f}$."),
    )


@quiz("bayesian-inference")
def prior_weight(rng: random.Random) -> Question:
    a, b = rng.choice([(5, 5), (10, 10), (2, 6), (3, 1), (20, 20)])
    n = rng.choice([5, 10, 20, 40, 60])
    w = F(n, a + b + n)
    return Question(
        prompt=(f"With prior $\\text{{Beta}}({a}, {b})$ and ${n}$ flips, the posterior mean is a weighted average "
                f"$(1 - w)\\cdot\\text{{prior mean}} + w\\cdot\\tfrac hn$. What is the weight $w$ on the data?"),
        kind="number", answer=w, placeholder="a fraction",
        solution=(f"$\\dfrac{{\\alpha + h}}{{\\alpha + \\beta + n}} = \\dfrac{{\\alpha + \\beta}}{{\\alpha + \\beta + n}}\\cdot\\dfrac{{\\alpha}}{{\\alpha + \\beta}} + "
                  f"\\dfrac{{n}}{{\\alpha + \\beta + n}}\\cdot\\dfrac hn$, so $w = \\dfrac{{{n}}}{{{a + b} + {n}}} = {_fs(w)}$. The prior counts like ${a + b}$ extra flips."),
    )
