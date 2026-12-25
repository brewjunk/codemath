from __future__ import annotations

import math
import random
from fractions import Fraction as F

from . import Question, quiz


def _ftex(x: F) -> str:
    x = F(x)
    return str(x.numerator) if x.denominator == 1 else f"\\tfrac{{{x.numerator}}}{{{x.denominator}}}"


def _dice_count(pred) -> int:
    return sum(1 for a in range(1, 7) for b in range(1, 7) if pred(a, b))


# ---------------------------------------------------------------- probability basics

@quiz("probability-basics")
def dice_sum(rng: random.Random) -> Question:
    s = rng.randint(2, 12)
    n = _dice_count(lambda a, b: a + b == s)
    p = F(n, 36)
    return Question(
        prompt=f"Two fair dice are rolled. What is the probability that the total is ${s}$?",
        kind="number", answer=p, placeholder="fraction, e.g. 1/6",
        solution=(f"There are $36$ equally likely ordered outcomes. The pairs that sum to ${s}$ are "
                  f"{', '.join(f'$({a},{s - a})$' for a in range(1, 7) if 1 <= s - a <= 6)}: that's ${n}$ of them. "
                  f"So $P = \\frac{{{n}}}{{36}} = {_ftex(p)}$."),
    )


@quiz("probability-basics")
def inclusion_exclusion(rng: random.Random) -> Question:
    a, b = rng.randint(2, 7) / 10, rng.randint(2, 7) / 10
    lo, hi = max(0, round(a + b - 1, 1)), min(a, b)
    both = rng.choice([x / 10 for x in range(int(round(lo * 10)) + (1 if lo == 0 else 0), int(round(hi * 10)) + 1)] or [hi])
    ask = rng.choice(["union", "neither"])
    union = round(a + b - both, 2)
    ans = union if ask == "union" else round(1 - union, 2)
    q = "$A$ or $B$ (or both) happens" if ask == "union" else "**neither** $A$ nor $B$ happens"
    return Question(
        prompt=f"$P(A) = {a:g}$, $P(B) = {b:g}$ and $P(A \\cap B) = {both:g}$. What is the probability that {q}?",
        kind="number", answer=ans, placeholder="decimal",
        solution=(f"Inclusion–exclusion: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = {a:g} + {b:g} - {both:g} = {union:g}$."
                  + ("" if ask == "union" else f" Neither is the complement: $1 - {union:g} = {ans:g}$.")),
    )


@quiz("probability-basics")
def at_least_one(rng: random.Random) -> Question:
    kind = rng.choice(["six", "head"])
    n = rng.randint(2, 5) if kind == "six" else rng.randint(3, 8)
    q = F(5, 6) if kind == "six" else F(1, 2)
    ans = 1 - q ** n
    what = f"at least one six in ${n}$ rolls of a fair die" if kind == "six" else f"at least one head in ${n}$ fair coin flips"
    return Question(
        prompt=f"What is the probability of getting {what}? (A fraction or a decimal to 3 s.f.)",
        kind="number", answer=ans, placeholder="probability",
        solution=(f"Use the complement. $P(\\text{{none}}) = \\left({_ftex(q)}\\right)^{{{n}}} = {_ftex(q ** n)}$, since the trials are independent. "
                  f"So $P(\\text{{at least one}}) = 1 - {_ftex(q ** n)} = {_ftex(ans)} \\approx {float(ans):.3f}$."),
    )


@quiz("probability-basics")
def draw_without_replacement(rng: random.Random) -> Question:
    red, blue = rng.randint(2, 6), rng.randint(2, 6)
    tot = red + blue
    ans = F(red, tot) * F(red - 1, tot - 1)
    return Question(
        prompt=(f"A bag has ${red}$ red and ${blue}$ blue balls. Two are drawn **without** replacement. "
                "What is the probability that both are red?"),
        kind="number", answer=ans, placeholder="fraction",
        solution=(f"$P(\\text{{1st red}}) = \\frac{{{red}}}{{{tot}}}$. Then one red is gone, so $P(\\text{{2nd red}} \\mid \\text{{1st red}}) = \\frac{{{red - 1}}}{{{tot - 1}}}$. "
                  f"Multiply: $\\frac{{{red}}}{{{tot}}}\\cdot\\frac{{{red - 1}}}{{{tot - 1}}} = {_ftex(ans)}$. "
                  f"(Equivalently $\\binom{{{red}}}{{2}}/\\binom{{{tot}}}{{2}}$.)"),
    )


# ---------------------------------------------------------------- conditional probability & Bayes

@quiz("conditional-bayes")
def bayes_test(rng: random.Random) -> Question:
    prev = rng.choice([0.001, 0.005, 0.01, 0.02, 0.05, 0.1])
    sens = rng.choice([0.9, 0.95, 0.98, 0.99])
    fpr = rng.choice([0.01, 0.02, 0.05, 0.1])
    tp, fp = prev * sens, (1 - prev) * fpr
    ans = tp / (tp + fp)
    return Question(
        prompt=(f"A condition affects ${prev * 100:g}\\%$ of people. A test detects it ${sens * 100:g}\\%$ of the time when present, "
                f"and gives a false positive ${fpr * 100:g}\\%$ of the time when absent. "
                "Given a positive test, what is the probability the person has the condition? (3 s.f.)"),
        kind="number", answer=ans, placeholder="decimal",
        solution=(f"$P(+) = P(+\\mid D)P(D) + P(+\\mid D^c)P(D^c) = {sens:g}\\times{prev:g} + {fpr:g}\\times{1 - prev:g} = {tp + fp:.5g}$. "
                  f"Bayes: $P(D \\mid +) = \\frac{{{tp:.5g}}}{{{tp + fp:.5g}}} \\approx {ans:.3f}$."
                  + (" Most positives are false: the base rate dominates." if ans < 0.5 else "")),
    )


_COND = [
    ("the total is {s}", "the first die shows an even number", lambda s: (lambda a, b: a + b == s), lambda a, b: a % 2 == 0, (4, 10)),
    ("the total is {s}", "at least one die shows a 3", lambda s: (lambda a, b: a + b == s), lambda a, b: 3 in (a, b), (4, 9)),
    ("the total is at least {s}", "the dice show different numbers", lambda s: (lambda a, b: a + b >= s), lambda a, b: a != b, (7, 11)),
    ("both dice show at most {s}", "the total is even", lambda s: (lambda a, b: a <= s and b <= s), lambda a, b: (a + b) % 2 == 0, (2, 5)),
]


@quiz("conditional-bayes")
def conditional_dice(rng: random.Random) -> Question:
    a_txt, b_txt, a_mk, b_f, (lo, hi) = rng.choice(_COND)
    s = rng.randint(lo, hi)
    a_f = a_mk(s)
    nb = _dice_count(b_f)
    nab = _dice_count(lambda x, y: a_f(x, y) and b_f(x, y))
    ans = F(nab, nb)
    return Question(
        prompt=f"Two fair dice are rolled. Given that {b_txt}, what is the probability that {a_txt.format(s=s)}?",
        kind="number", answer=ans, placeholder="fraction",
        solution=(f"Condition by shrinking the sample space. ${nb}$ of the $36$ outcomes have {b_txt}, and ${nab}$ of those also have "
                  f"{a_txt.format(s=s)}. So $P(A \\mid B) = \\frac{{P(A \\cap B)}}{{P(B)}} = \\frac{{{nab}}}{{{nb}}} = {_ftex(ans)}$."),
    )


@quiz("conditional-bayes")
def independence(rng: random.Random) -> Question:
    pa, pb = F(rng.randint(1, 4), 5), F(rng.randint(1, 4), 5)
    indep = rng.random() < 0.5
    pab = pa * pb if indep else pa * pb + rng.choice([F(-1, 25), F(1, 25), F(2, 25)])
    if pab <= 0 or pab > min(pa, pb) or pa + pb - pab > 1:
        pab, indep = pa * pb, True
    return Question(
        prompt=(f"$P(A) = {_ftex(pa)}$, $P(B) = {_ftex(pb)}$ and $P(A \\cap B) = {_ftex(pab)}$. "
                "Are $A$ and $B$ independent?"),
        kind="choice", choices=["Yes", "No"], answer=0 if indep else 1,
        solution=(f"Independent means $P(A \\cap B) = P(A)P(B)$. Here $P(A)P(B) = {_ftex(pa * pb)}$, "
                  + (f"which equals $P(A \\cap B)$, so **yes**: $P(A \\mid B) = P(A)$." if indep
                     else f"but $P(A \\cap B) = {_ftex(pab)}$, so **no**: knowing $B$ changes the chance of $A$.")),
    )


@quiz("conditional-bayes")
def total_probability(rng: random.Random) -> Question:
    p1 = F(rng.randint(1, 4), 5)
    r1, b1, r2, b2 = rng.randint(1, 5), rng.randint(1, 5), rng.randint(1, 5), rng.randint(1, 5)
    pr = p1 * F(r1, r1 + b1) + (1 - p1) * F(r2, r2 + b2)
    ask = rng.choice(["red", "urn1"])
    ans = pr if ask == "red" else p1 * F(r1, r1 + b1) / pr
    q = "What is the probability the ball is red?" if ask == "red" else "Given the ball is red, what is the probability it came from urn 1?"
    return Question(
        prompt=(f"Urn 1 holds ${r1}$ red and ${b1}$ blue balls; urn 2 holds ${r2}$ red and ${b2}$ blue. "
                f"You pick urn 1 with probability ${_ftex(p1)}$ (otherwise urn 2), then draw one ball. {q}"),
        kind="number", answer=ans, placeholder="fraction",
        solution=(f"Total probability: $P(R) = {_ftex(p1)}\\cdot\\frac{{{r1}}}{{{r1 + b1}}} + {_ftex(1 - p1)}\\cdot\\frac{{{r2}}}{{{r2 + b2}}} = {_ftex(pr)}$."
                  + ("" if ask == "red" else f" Bayes: $P(U_1 \\mid R) = \\frac{{{_ftex(p1 * F(r1, r1 + b1))}}}{{{_ftex(pr)}}} = {_ftex(ans)}$.")),
    )


# ---------------------------------------------------------------- random variables

def _table(rng: random.Random):
    xs = sorted(rng.sample(range(-3, 9), rng.randint(3, 4)))
    w = [rng.randint(1, 4) for _ in xs]
    t = sum(w)
    return xs, [F(v, t) for v in w]


def _table_tex(xs, ps) -> str:
    return ("$$\\begin{array}{c|" + "c" * len(xs) + "} x & " + " & ".join(map(str, xs))
            + " \\\\ \\hline P(X = x) & " + " & ".join(_ftex(p) for p in ps) + " \\end{array}$$")


@quiz("random-variables")
def expected_value(rng: random.Random) -> Question:
    xs, ps = _table(rng)
    e = sum(x * p for x, p in zip(xs, ps))
    return Question(
        prompt=f"$X$ has this distribution. Find $E[X]$.\n\n{_table_tex(xs, ps)}",
        kind="number", answer=e, placeholder="E[X]",
        solution=(f"$E[X] = \\sum x\\,P(X = x) = " + " + ".join(f"({x})({_ftex(p)})" for x, p in zip(xs, ps)) + f" = {_ftex(e)}$."),
    )


@quiz("random-variables")
def variance(rng: random.Random) -> Question:
    xs, ps = _table(rng)
    e = sum(x * p for x, p in zip(xs, ps))
    e2 = sum(x * x * p for x, p in zip(xs, ps))
    v = e2 - e * e
    return Question(
        prompt=f"$X$ has this distribution. Find $\\operatorname{{Var}}(X)$.\n\n{_table_tex(xs, ps)}",
        kind="number", answer=v, placeholder="Var(X)",
        solution=(f"$E[X] = {_ftex(e)}$ and $E[X^2] = " + " + ".join(f"{x * x}\\cdot{_ftex(p)}" for x, p in zip(xs, ps))
                  + f" = {_ftex(e2)}$. So $\\operatorname{{Var}}(X) = E[X^2] - E[X]^2 = {_ftex(e2)} - \\left({_ftex(e)}\\right)^2 = {_ftex(v)}$."),
    )


@quiz("random-variables")
def linear_transform(rng: random.Random) -> Question:
    m, v = rng.randint(-4, 8), rng.randint(1, 9)
    a, b = rng.choice([-3, -2, 2, 3, 4, 5]), rng.randint(-10, 10)
    ask = rng.choice(["mean", "var"])
    ans = a * m + b if ask == "mean" else a * a * v
    sym = "E" if ask == "mean" else "\\operatorname{Var}"
    return Question(
        prompt=f"$E[X] = {m}$ and $\\operatorname{{Var}}(X) = {v}$. Let $Y = {a}X {'+' if b >= 0 else '-'} {abs(b)}$. Find ${sym}(Y)$.",
        kind="number", answer=ans, placeholder=f"{'E' if ask == 'mean' else 'Var'}(Y)",
        solution=(f"$E[aX + b] = aE[X] + b = {a}\\cdot{m} {'+' if b >= 0 else '-'} {abs(b)} = {a * m + b}$. "
                  f"$\\operatorname{{Var}}(aX + b) = a^2\\operatorname{{Var}}(X) = {a * a}\\cdot{v} = {a * a * v}$: the shift $b$ doesn't change the spread, "
                  f"and the sign of $a$ disappears when squared."),
    )


@quiz("random-variables")
def linearity_indicators(rng: random.Random) -> Question:
    kind = rng.choice(["sixes", "fixed", "pairs"])
    if kind == "sixes":
        n = rng.choice([6, 12, 18, 30, 60])
        return Question(
            prompt=f"A fair die is rolled ${n}$ times. What is the expected number of sixes?",
            kind="number", answer=F(n, 6), placeholder="expected count",
            solution=(f"Let $I_k = 1$ if roll $k$ is a six. $E[I_k] = \\tfrac16$, and by linearity of expectation "
                      f"$E\\left[\\sum I_k\\right] = {n}\\cdot\\tfrac16 = {_ftex(F(n, 6))}$."))
    if kind == "fixed":
        n = rng.randint(4, 50)
        return Question(
            prompt=f"${n}$ people put their hats in a pile and each takes one back at random. What is the expected number who get their own hat?",
            kind="number", answer=1, placeholder="expected count",
            solution=(f"Let $I_k = 1$ if person $k$ gets their own hat: $E[I_k] = \\tfrac{{1}}{{{n}}}$. "
                      f"Linearity works even though the $I_k$ are dependent: $E = {n}\\cdot\\tfrac{{1}}{{{n}}} = 1$, whatever $n$ is."))
    n = rng.randint(4, 12)
    ans = F(n * (n - 1), 2 * 365)
    return Question(
        prompt=f"${n}$ people are in a room (365 equally likely birthdays). What is the expected number of **pairs** of people sharing a birthday?",
        kind="number", answer=ans, placeholder="fraction or decimal",
        solution=(f"There are $\\binom{{{n}}}{{2}} = {n * (n - 1) // 2}$ pairs, and each matches with probability $\\tfrac{{1}}{{365}}$. "
                  f"By linearity, $E = {n * (n - 1) // 2}/365 = {_ftex(ans)} \\approx {float(ans):.3f}$."),
    )


# ---------------------------------------------------------------- distributions

@quiz("distributions")
def binomial_pmf(rng: random.Random) -> Question:
    n = rng.randint(3, 8)
    k = rng.randint(0, n)
    p = rng.choice([F(1, 2), F(1, 3), F(1, 4), F(1, 5), F(2, 3)])
    ans = math.comb(n, k) * p ** k * (1 - p) ** (n - k)
    return Question(
        prompt=(f"$X \\sim \\text{{Binomial}}(n = {n},\\ p = {_ftex(p)})$. Find $P(X = {k})$. "
                "(A fraction or a decimal to 3 s.f.)"),
        kind="number", answer=ans, placeholder="probability",
        solution=(f"$P(X = k) = \\binom nk p^k(1-p)^{{n-k}} = \\binom{{{n}}}{{{k}}}\\left({_ftex(p)}\\right)^{{{k}}}\\left({_ftex(1 - p)}\\right)^{{{n - k}}} "
                  f"= {math.comb(n, k)}\\cdot{_ftex(p ** k)}\\cdot{_ftex((1 - p) ** (n - k))} = {_ftex(ans)} \\approx {float(ans):.4f}$."),
    )


@quiz("distributions")
def poisson_pmf(rng: random.Random) -> Question:
    lam, k = rng.randint(1, 6), rng.randint(0, 5)
    ans = math.exp(-lam) * lam ** k / math.factorial(k)
    return Question(
        prompt=(f"A server receives on average ${lam}$ requests per second, modelled as $\\text{{Poisson}}(\\lambda = {lam})$. "
                f"What is the probability of exactly ${k}$ requests in a given second? (3 s.f.)"),
        kind="number", answer=ans, placeholder="decimal",
        solution=(f"$P(X = k) = \\frac{{e^{{-\\lambda}}\\lambda^k}}{{k!}} = \\frac{{e^{{-{lam}}}\\cdot{lam}^{{{k}}}}}{{{k}!}} "
                  f"= \\frac{{{lam ** k}}}{{{math.factorial(k)}}}e^{{-{lam}}} \\approx {ans:.4f}$."),
    )


@quiz("distributions")
def geometric(rng: random.Random) -> Question:
    p = rng.choice([F(1, 2), F(1, 3), F(1, 4), F(1, 5), F(1, 6), F(1, 10)])
    ask = rng.choice(["mean", "pmf", "tail"])
    if ask == "mean":
        return Question(
            prompt=f"Each attempt succeeds independently with probability ${_ftex(p)}$. What is the expected number of attempts up to and including the first success?",
            kind="number", answer=1 / p, placeholder="E[X]",
            solution=f"The number of trials is $\\text{{Geometric}}(p)$, with $E[X] = \\frac1p = {_ftex(1 / p)}$.")
    k = rng.randint(2, 5)
    if ask == "pmf":
        ans = (1 - p) ** (k - 1) * p
        return Question(
            prompt=f"Each attempt succeeds independently with probability ${_ftex(p)}$. What is the probability that the first success is on attempt ${k}$?",
            kind="number", answer=ans, placeholder="fraction",
            solution=f"You need ${k - 1}$ failures, then a success: $(1-p)^{{{k - 1}}}p = \\left({_ftex(1 - p)}\\right)^{{{k - 1}}}\\cdot{_ftex(p)} = {_ftex(ans)}$.")
    ans = (1 - p) ** k
    return Question(
        prompt=f"Each attempt succeeds independently with probability ${_ftex(p)}$. What is the probability that the first ${k}$ attempts all fail?",
        kind="number", answer=ans, placeholder="fraction",
        solution=f"$P(X > {k}) = (1-p)^{{{k}}} = \\left({_ftex(1 - p)}\\right)^{{{k}}} = {_ftex(ans)}$.")


_RULE = [(1, "68%"), (2, "95%"), (3, "99.7%")]


@quiz("distributions")
def normal_rule(rng: random.Random) -> Question:
    mu, sd = rng.choice([(100, 15), (50, 10), (170, 8), (500, 100), (20, 4)])
    j, pct = rng.choice(_RULE)
    lo, hi = mu - j * sd, mu + j * sd
    choices = ["about 50%", "about 68%", "about 95%", "about 99.7%"]
    return Question(
        prompt=f"$X \\sim \\mathcal N(\\mu = {mu},\\ \\sigma = {sd})$. Roughly what fraction of values lie between ${lo}$ and ${hi}$?",
        kind="choice", choices=choices, answer=choices.index(f"about {pct}"),
        solution=(f"The interval is $\\mu \\pm {j}\\sigma$, since $z = \\frac{{{hi} - {mu}}}{{{sd}}} = {j}$. "
                  f"The 68–95–99.7 rule says about **{pct}** of a normal distribution lies within ${j}\\sigma$ of the mean."),
    )


@quiz("distributions")
def clt_standard_error(rng: random.Random) -> Question:
    sd = rng.choice([2, 3, 4, 5, 6, 10, 12, 20])
    n = rng.choice([4, 9, 16, 25, 36, 100])
    ans = F(sd) / int(math.isqrt(n))
    return Question(
        prompt=(f"Individual measurements have standard deviation $\\sigma = {sd}$. You average ${n}$ independent measurements. "
                "What is the standard deviation of the sample mean?"),
        kind="number", answer=ans, placeholder="σ / √n",
        solution=(f"$\\operatorname{{Var}}(\\bar X) = \\frac{{\\sigma^2}}{{n}}$, so its standard deviation is "
                  f"$\\frac{{\\sigma}}{{\\sqrt n}} = \\frac{{{sd}}}{{{math.isqrt(n)}}} = {_ftex(ans)}$. By the central limit theorem, $\\bar X$ is also approximately normal."),
    )
