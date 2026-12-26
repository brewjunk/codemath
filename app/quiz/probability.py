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
    a, b = rng.choice([-3, -2, 2, 3, 4, 5]), rng.choice([b for b in range(-10, 11) if b])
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


# ---------------------------------------------------------------- continuous random variables

_PHI = {0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 2: 0.9772, 2.5: 0.9938, 3: 0.9987}


@quiz("continuous-random-variables")
def uniform_interval(rng: random.Random) -> Question:
    a = rng.randint(0, 5)
    b = a + rng.randint(4, 12)
    c, d = sorted(rng.sample(range(a, b + 1), 2))
    ans = F(d - c, b - a)
    return Question(
        prompt=f"$X$ is uniform on $[{a}, {b}]$. What is $P({c} < X < {d})$?",
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=(f"The density is $\\frac{{1}}{{{b - a}}}$ on the interval, so the probability is the length times the height: "
                  f"$\\frac{{{d} - {c}}}{{{b - a}}} = {_ftex(ans)}$."),
    )


@quiz("continuous-random-variables")
def exponential_survival(rng: random.Random) -> Question:
    mean = rng.choice([2, 4, 5, 8, 10, 20])
    t = rng.choice([1, 2, 3, 5, 10])
    ans = math.exp(-t / mean)
    return Question(
        prompt=(f"The time until the next request arrives is exponential with mean ${mean}$ seconds. "
                f"What is the probability that you wait more than ${t}$ seconds? Give 3 significant figures."),
        kind="number", answer=ans, placeholder="e.g. 0.368",
        solution=(f"The rate is $\\lambda = \\frac{{1}}{{{mean}}}$, and $P(X > t) = e^{{-\\lambda t}}$. "
                  f"So $P(X > {t}) = e^{{-{t}/{mean}}} \\approx {ans:.3f}$."),
    )


@quiz("continuous-random-variables")
def memoryless(rng: random.Random) -> Question:
    lam = rng.choice([F(1, 2), F(1, 4), F(1, 5), F(1, 10)])
    s, t = rng.choice([2, 3, 5, 10]), rng.choice([1, 2, 4, 5])
    ans = math.exp(-float(lam) * t)
    return Question(
        prompt=(f"$X$ is exponential with rate $\\lambda = {_ftex(lam)}$. Given that $X > {s}$, what is the probability that $X > {s + t}$? "
                f"Give 3 significant figures."),
        kind="number", answer=ans, placeholder="e.g. 0.607",
        solution=(f"The exponential is memoryless: $P(X > {s + t} \\mid X > {s}) = \\frac{{e^{{-\\lambda\\cdot{s + t}}}}}{{e^{{-\\lambda\\cdot{s}}}}} = e^{{-\\lambda\\cdot{t}}}$. "
                  f"With $\\lambda = {_ftex(lam)}$ that's $e^{{-{_ftex(lam * t)}}} \\approx {ans:.3f}$. The ${s}$ units already waited don't matter."),
    )


@quiz("continuous-random-variables")
def density_constant(rng: random.Random) -> Question:
    n, k = rng.choice([1, 2, 3]), rng.choice([1, 2, 3])
    c = F(n + 1, k ** (n + 1))
    xn = "x" if n == 1 else f"x^{n}"
    return Question(
        prompt=f"$f(x) = c\\,{xn}$ on $[0, {k}]$ (and $0$ elsewhere) is a probability density. Find $c$.",
        kind="number", answer=c, placeholder="a fraction", accept=str(c),
        solution=(f"The total area must be $1$: $\\int_0^{{{k}}} c\\,{xn}\\,dx = c\\cdot\\frac{{{k}^{{{n + 1}}}}}{{{n + 1}}} = c\\cdot{_ftex(F(k ** (n + 1), n + 1))} = 1$. "
                  f"So $c = {_ftex(c)}$."),
    )


@quiz("continuous-random-variables")
def density_mean(rng: random.Random) -> Question:
    n = rng.randint(1, 5)
    c = n + 1
    ans = F(n + 1, n + 2)
    xn = "x" if n == 1 else f"x^{n}"
    return Question(
        prompt=f"$X$ has density $f(x) = {c}{xn}$ on $[0, 1]$. What is $E[X]$?",
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=(f"$E[X] = \\int_0^1 x\\cdot{c}{xn}\\,dx = {c}\\int_0^1 x^{{{n + 1}}}\\,dx = \\frac{{{c}}}{{{n + 2}}}$. "
                  f"The density piles up near $1$, so the mean is above $\\frac12$."),
    )


@quiz("continuous-random-variables")
def normal_table(rng: random.Random) -> Question:
    mu, sd = rng.choice([(100, 15), (70, 10), (50, 5), (500, 100), (20, 4)])
    kind = rng.choice(["below", "above", "between"])
    z1 = rng.choice([0.5, 1, 1.5, 2])
    table = ", ".join(f"\\Phi({z:g}) = {_PHI[z]}" for z in sorted(_PHI))
    if kind == "below":
        x = mu + z1 * sd; ans = _PHI[z1]
        q, sol = f"P(X < {x:g})", f"$z = \\frac{{{x:g} - {mu}}}{{{sd}}} = {z1:g}$, so $P = \\Phi({z1:g}) = {ans}$."
    elif kind == "above":
        x = mu + z1 * sd; ans = round(1 - _PHI[z1], 4)
        q, sol = f"P(X > {x:g})", f"$z = {z1:g}$, so $P = 1 - \\Phi({z1:g}) = 1 - {_PHI[z1]} = {ans}$."
    else:
        z2 = rng.choice([v for v in (0.5, 1, 1.5, 2) if v != z1])
        lo, hi = mu - z1 * sd, mu + z2 * sd; ans = round(_PHI[z2] - (1 - _PHI[z1]), 4)
        q = f"P({lo:g} < X < {hi:g})"
        sol = (f"The $z$ values are $-{z1:g}$ and ${z2:g}$. $P = \\Phi({z2:g}) - \\Phi(-{z1:g}) = {_PHI[z2]} - (1 - {_PHI[z1]}) = {ans}$, "
               f"using $\\Phi(-z) = 1 - \\Phi(z)$.")
    return Question(
        prompt=f"$X \\sim \\mathcal N({mu}, {sd}^2)$. Find ${q}$. Use ${table}$.",
        kind="number", answer=ans, placeholder="e.g. 0.8413", accept=str(ans),
        solution=sol,
    )


# ---------------------------------------------------------------- joint distributions

def _joint_table(rng: random.Random, independent: bool | None = None):
    """A 2×2 joint table for X, Y ∈ {0, 1} with entries in twentieths. Returns {(x, y): F}."""
    if independent:
        px1, py1 = F(rng.randint(1, 3), 4), F(rng.randint(1, 4), 5)
        return {(x, y): (px1 if x else 1 - px1) * (py1 if y else 1 - py1) for x in (0, 1) for y in (0, 1)}
    while True:
        cuts = sorted(rng.sample(range(1, 20), 3))
        w = [cuts[0], cuts[1] - cuts[0], cuts[2] - cuts[1], 20 - cuts[2]]
        t = {(0, 0): F(w[0], 20), (0, 1): F(w[1], 20), (1, 0): F(w[2], 20), (1, 1): F(w[3], 20)}
        px1, py1 = t[1, 0] + t[1, 1], t[0, 1] + t[1, 1]
        if independent is None or t[1, 1] != px1 * py1:
            return t


def _joint_tex(t) -> str:
    c = lambda v: f"{float(v):g}"
    return (f"\\begin{{array}}{{c|cc}} & Y = 0 & Y = 1 \\\\ \\hline X = 0 & {c(t[0, 0])} & {c(t[0, 1])} \\\\ "
            f"X = 1 & {c(t[1, 0])} & {c(t[1, 1])} \\end{{array}}")


@quiz("joint-distributions")
def joint_marginal(rng: random.Random) -> Question:
    t = _joint_table(rng)
    var, val = rng.choice(["X", "Y"]), rng.choice([0, 1])
    cells = [(val, y) for y in (0, 1)] if var == "X" else [(x, val) for x in (0, 1)]
    ans = sum(t[c] for c in cells)
    return Question(
        prompt=f"The joint pmf of $X$ and $Y$ is $${_joint_tex(t)}$$ What is $P({var} = {val})$?",
        kind="number", answer=ans, placeholder="e.g. 0.45", accept=f"{float(ans):g}",
        solution=f"Add the {'row' if var == 'X' else 'column'} for ${var} = {val}$: ${' + '.join(f'{float(t[c]):g}' for c in cells)} = {float(ans):g}$.",
    )


@quiz("joint-distributions")
def joint_conditional(rng: random.Random) -> Question:
    t = _joint_table(rng)
    x = rng.choice([0, 1])
    row = t[x, 0] + t[x, 1]
    ans = t[x, 1] / row
    return Question(
        prompt=f"The joint pmf of $X$ and $Y$ is $${_joint_tex(t)}$$ What is $P(Y = 1 \\mid X = {x})$?",
        kind="number", answer=ans, placeholder="a fraction or decimal", accept=str(ans),
        solution=(f"$P(X = {x}) = {float(t[x, 0]):g} + {float(t[x, 1]):g} = {float(row):g}$. "
                  f"So $P(Y = 1 \\mid X = {x}) = \\frac{{{float(t[x, 1]):g}}}{{{float(row):g}}} = {_ftex(ans)}$."),
    )


@quiz("joint-distributions")
def joint_covariance(rng: random.Random) -> Question:
    t = _joint_table(rng)
    px1, py1 = t[1, 0] + t[1, 1], t[0, 1] + t[1, 1]
    ans = t[1, 1] - px1 * py1
    return Question(
        prompt=f"The joint pmf of $X$ and $Y$ is $${_joint_tex(t)}$$ What is $\\operatorname{{Cov}}(X, Y)$?",
        kind="number", answer=ans, placeholder="e.g. 0.06", accept=f"{float(ans):g}",
        solution=(f"$E[X] = P(X = 1) = {float(px1):g}$ and $E[Y] = P(Y = 1) = {float(py1):g}$. "
                  f"Only $(1, 1)$ contributes to $E[XY]$, so $E[XY] = {float(t[1, 1]):g}$. "
                  f"$\\operatorname{{Cov}} = {float(t[1, 1]):g} - {float(px1):g}\\times{float(py1):g} = {float(ans):g}$."),
    )


@quiz("joint-distributions")
def joint_independent(rng: random.Random) -> Question:
    indep = rng.random() < 0.5
    t = _joint_table(rng, independent=indep)
    px1, py1 = t[1, 0] + t[1, 1], t[0, 1] + t[1, 1]
    why = (f"Every cell equals the product of its marginals; for example $P(X = 1)P(Y = 1) = {float(px1):g}\\times{float(py1):g} = {float(t[1, 1]):g}$."
           if indep else
           f"$P(X = 1)P(Y = 1) = {float(px1):g}\\times{float(py1):g} = {float(px1 * py1):g}$, but $p(1, 1) = {float(t[1, 1]):g}$. One mismatched cell is enough.")
    return Question(
        prompt=f"The joint pmf of $X$ and $Y$ is $${_joint_tex(t)}$$ Are $X$ and $Y$ independent?",
        kind="choice", answer=0 if indep else 1, choices=["Yes, independent", "No, dependent"],
        solution=why,
    )


@quiz("joint-distributions")
def variance_of_sum(rng: random.Random) -> Question:
    vx, vy = rng.randint(1, 9), rng.randint(1, 9)
    rho = rng.choice([F(-1, 2), F(1, 2), F(1, 4), F(-1, 4), F(0)])
    sx, sy = math.sqrt(vx), math.sqrt(vy)
    cov = float(rho) * sx * sy
    sign = rng.choice([1, -1])
    ans = vx + vy + 2 * sign * cov
    op = "+" if sign > 0 else "-"
    return Question(
        prompt=(f"$\\operatorname{{Var}}(X) = {vx}$, $\\operatorname{{Var}}(Y) = {vy}$ and the correlation is $\\rho = {_ftex(rho) if rho >= 0 else '-' + _ftex(-rho)}$. "
                f"Find $\\operatorname{{Var}}(X {op} Y)$. Give 3 significant figures if it isn't whole."),
        kind="number", answer=ans, placeholder="a number",
        solution=(f"$\\operatorname{{Cov}}(X, Y) = \\rho\\,\\sigma_X\\sigma_Y = {float(rho):g}\\times\\sqrt{{{vx}}}\\times\\sqrt{{{vy}}} \\approx {cov:.4g}$. "
                  f"Then $\\operatorname{{Var}}(X {op} Y) = \\operatorname{{Var}}X + \\operatorname{{Var}}Y {op} 2\\operatorname{{Cov}}(X, Y) = {vx} + {vy} {op} 2({cov:.4g}) \\approx {ans:.4g}$."),
    )


# ---------------------------------------------------------------- limit theorems

@quiz("limit-theorems")
def markov_bound(rng: random.Random) -> Question:
    mean = rng.choice([2, 5, 10, 20, 50, 100])
    a = mean * rng.choice([2, 3, 4, 5, 8, 10])
    ans = F(mean, a)
    return Question(
        prompt=f"A non-negative random variable has mean ${mean}$. What upper bound does Markov's inequality give for $P(X \\ge {a})$?",
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=f"$P(X \\ge a) \\le \\frac{{E[X]}}{{a}} = \\frac{{{mean}}}{{{a}}} = {_ftex(ans)}$.",
    )


@quiz("limit-theorems")
def chebyshev_bound(rng: random.Random) -> Question:
    mu, sd = rng.choice([(50, 5), (100, 10), (20, 2), (70, 8), (0, 3)])
    k = rng.choice([2, 3, 4, 5])
    ans = F(1, k * k)
    return Question(
        prompt=f"$X$ has mean ${mu}$ and standard deviation ${sd}$. What upper bound does Chebyshev's inequality give for $P(|X - {mu}| \\ge {k * sd})$?",
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=f"${k * sd}$ is $k = {k}$ standard deviations, so $P(|X - \\mu| \\ge k\\sigma) \\le \\frac{{1}}{{k^2}} = {_ftex(ans)}$.",
    )


@quiz("limit-theorems")
def variance_of_mean(rng: random.Random) -> Question:
    var, n = rng.choice([4, 9, 16, 25, 36, 100]), rng.choice([4, 9, 16, 25, 100])
    ans = math.sqrt(var / n)
    return Question(
        prompt=(f"Each of $n = {n}$ independent measurements has variance ${var}$. What is the standard deviation of their average? "
                f"Give 3 significant figures if it isn't whole."),
        kind="number", answer=ans, placeholder="a number",
        solution=(f"$\\operatorname{{Var}}(\\bar X) = \\frac{{\\sigma^2}}{{n}} = \\frac{{{var}}}{{{n}}}$, so the standard deviation is "
                  f"$\\frac{{\\sigma}}{{\\sqrt n}} = \\frac{{{math.isqrt(var)}}}{{{math.isqrt(n)}}} = {ans:.4g}$."),
    )


@quiz("limit-theorems")
def chebyshev_sample_size(rng: random.Random) -> Question:
    eps, delta = rng.choice([F(1, 10), F(1, 20), F(1, 5)]), rng.choice([F(1, 10), F(1, 20), F(1, 4)])
    raw = F(1, 4) / (eps * eps * delta)
    n = math.ceil(raw)
    tail = "." if raw == n else f", so round up to $n = {n}$."
    return Question(
        prompt=(f"You flip a coin with unknown bias $p$, $n$ times. Using Chebyshev and $p(1 - p) \\le \\frac14$, how large must $n$ be to guarantee "
                f"$P(|\\bar X_n - p| \\ge {float(eps):g}) \\le {float(delta):g}$?"),
        kind="number", answer=n, placeholder="a whole number",
        solution=(f"Chebyshev gives $P(|\\bar X_n - p| \\ge \\varepsilon) \\le \\frac{{p(1-p)}}{{n\\varepsilon^2}} \\le \\frac{{1}}{{4n\\varepsilon^2}}$. "
                  f"Set $\\frac{{1}}{{4n({float(eps):g})^2}} \\le {float(delta):g}$: $n \\ge \\frac{{1}}{{4\\times{float(eps * eps):g}\\times{float(delta):g}}} = {float(raw):g}$" + tail),
    )


@quiz("limit-theorems")
def hoeffding_value(rng: random.Random) -> Question:
    n, eps = rng.choice([(200, 0.05), (500, 0.05), (1000, 0.05), (100, 0.1), (200, 0.1), (500, 0.1), (1000, 0.03)])
    ans = 2 * math.exp(-2 * n * eps * eps)
    return Question(
        prompt=(f"$n = {n}$ independent coin flips, each $0$ or $1$. What bound does Hoeffding's inequality give for $P(|\\bar X_n - p| \\ge {eps:g})$? "
                f"Give 3 significant figures."),
        kind="number", answer=ans, placeholder="e.g. 0.271",
        solution=f"$2e^{{-2n\\varepsilon^2}} = 2e^{{-2\\times{n}\\times{eps * eps:g}}} = 2e^{{-{2 * n * eps * eps:g}}} \\approx {ans:.3g}$.",
    )


# ---------------------------------------------------------------- probability in algorithms

@quiz("randomised-algorithms")
def expected_collisions(rng: random.Random) -> Question:
    n, m = rng.choice([10, 20, 30, 50, 100]), rng.choice([50, 100, 200, 1000])
    ans = F(n * (n - 1), 2 * m)
    return Question(
        prompt=f"${n}$ keys are hashed uniformly and independently into ${m}$ buckets. What is the expected number of pairs of keys that collide?",
        kind="number", answer=ans, placeholder="a number or fraction", accept=f"{float(ans):g}",
        solution=(f"There are $\\binom{{{n}}}{{2}} = {n * (n - 1) // 2}$ pairs, and each collides with probability $\\frac{{1}}{{{m}}}$. "
                  f"By linearity, the expected number is $\\frac{{{n * (n - 1) // 2}}}{{{m}}} = {float(ans):g}$."),
    )


@quiz("randomised-algorithms")
def birthday_no_collision(rng: random.Random) -> Question:
    k, m = rng.choice([(10, 365), (23, 365), (30, 365), (40, 365), (100, 10000), (1000, 10 ** 6), (50, 1000)])
    ans = math.exp(-k * (k - 1) / (2 * m))
    return Question(
        prompt=(f"${k}$ keys are hashed uniformly into $m = {m}$ buckets. Using $P(\\text{{no collision}}) \\approx e^{{-k(k-1)/2m}}$, "
                f"estimate the probability that there's **no** collision. Give 3 significant figures."),
        kind="number", answer=ans, placeholder="e.g. 0.500",
        solution=f"$\\frac{{k(k-1)}}{{2m}} = \\frac{{{k}\\cdot{k - 1}}}{{{2 * m}}} \\approx {k * (k - 1) / (2 * m):.4g}$, so $P \\approx e^{{-{k * (k - 1) / (2 * m):.4g}}} \\approx {ans:.3g}$.",
    )


@quiz("randomised-algorithms")
def coupon_collector(rng: random.Random) -> Question:
    m = rng.randint(2, 8)
    Hm = sum(F(1, i) for i in range(1, m + 1))
    ans = m * Hm
    terms = " + ".join("1" if i == 1 else "\\tfrac1{%d}" % i for i in range(1, m + 1))
    return Question(
        prompt=f"Keys are hashed uniformly into ${m}$ buckets. What is the expected number of keys until every bucket has been hit? Give an exact fraction.",
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=(f"It's $mH_m = {m}\\left({terms}\\right) = {m}\\cdot{_ftex(Hm)} = {_ftex(ans)}$ "
                  f"$\\approx {float(ans):.4g}$. Each new bucket is a geometric wait, and the waits add."),
    )


@quiz("randomised-algorithms")
def quicksort_pair(rng: random.Random) -> Question:
    n = rng.randint(8, 20)
    i = rng.randint(1, n - 2)
    j = rng.randint(i + 2, n)
    ans = F(2, j - i + 1)
    return Question(
        prompt=(f"Randomised quicksort sorts ${n}$ distinct numbers. What is the probability that the ${i}$th smallest and the ${j}$th smallest "
                f"are ever compared?"),
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=(f"They're compared exactly when the first pivot chosen from the ${j - i + 1}$ values ranked ${i}$ to ${j}$ is one of the two. "
                  f"Every value in that range is equally likely to be first, so $P = \\frac{{2}}{{{j - i + 1}}} = {_ftex(ans)}$."),
    )


@quiz("randomised-algorithms")
def amplification(rng: random.Random) -> Question:
    d, t = rng.choice([F(1, 2), F(1, 3), F(1, 4)]), rng.randint(2, 6)
    ans = d ** t
    return Question(
        prompt=(f"A Monte Carlo test wrongly says \"prime\" for a composite with probability at most ${_ftex(d)}$ per run, independently. "
                f"The input is composite. What is the largest possible probability that all ${t}$ runs say \"prime\"?"),
        kind="number", answer=ans, placeholder="a fraction", accept=str(ans),
        solution=f"It's wrong only if all ${t}$ independent runs are wrong: $\\left({_ftex(d)}\\right)^{{{t}}} = {_ftex(ans)}$.",
    )


@quiz("randomised-algorithms")
def empty_buckets(rng: random.Random) -> Question:
    m = rng.choice([10, 50, 100, 1000])
    n = m * rng.choice([1, 2, 3])
    ans = m * (1 - 1 / m) ** n
    return Question(
        prompt=f"${n}$ keys are hashed uniformly into ${m}$ buckets. What is the expected number of empty buckets? Give 3 significant figures.",
        kind="number", answer=ans, placeholder="a number",
        solution=(f"Each bucket misses every key with probability $(1 - \\frac{{1}}{{{m}}})^{{{n}}}$, so by linearity the expected count is "
                  f"${m}(1 - \\frac{{1}}{{{m}}})^{{{n}}} \\approx {ans:.4g}$. That's close to $m\\,e^{{-n/m}} = {m * math.exp(-n / m):.4g}$."),
    )


# ---------------------------------------------------------------- entropy & information

_DYADIC = [(F(1, 2), F(1, 2)), (F(1, 2), F(1, 4), F(1, 4)), (F(1, 2), F(1, 4), F(1, 8), F(1, 8)), (F(1, 4),) * 4,
           (F(1, 4), F(1, 4), F(1, 2)), (F(1, 8),) * 8, (F(1, 2), F(1, 8), F(1, 8), F(1, 8), F(1, 8)), (F(1, 4), F(1, 4), F(1, 4), F(1, 8), F(1, 8))]


def _log2f(x: F) -> int:
    """log2 of a power-of-two fraction."""
    return x.numerator.bit_length() - 1 - (x.denominator.bit_length() - 1)


@quiz("entropy")
def entropy_dyadic(rng: random.Random) -> Question:
    p = list(rng.choice(_DYADIC)); rng.shuffle(p)
    Hv = sum(-x * _log2f(x) for x in p)
    terms = " + ".join(f"{_ftex(x)}({-_log2f(x)})" for x in p)
    return Question(
        prompt=f"A random variable takes {len(p)} values with probabilities ${', '.join(_ftex(x) for x in p)}$. What is its entropy in bits?",
        kind="number", answer=Hv, placeholder="bits",
        solution=f"$H = -\\sum p\\log_2 p = \\sum p\\cdot(-\\log_2 p) = {terms} = {_ftex(Hv)}$ bits.",
    )


@quiz("entropy")
def binary_entropy(rng: random.Random) -> Question:
    p = rng.choice([0.1, 0.2, 0.25, 0.3, 0.4, 0.05, 0.75, 0.6])
    Hv = -(p * math.log2(p) + (1 - p) * math.log2(1 - p))
    return Question(
        prompt=f"A biased coin lands heads with probability ${p:g}$. What is the entropy of one flip, in bits?",
        kind="number", answer=Hv, placeholder="bits (3 s.f.)",
        solution=(f"$H = -{p:g}\\log_2 {p:g} - {1 - p:g}\\log_2 {1 - p:g} \\approx {-p * math.log2(p):.4f} + {-(1 - p) * math.log2(1 - p):.4f} = {Hv:.4f}$ bits, "
                  "below the fair coin's $1$ bit."),
    )


@quiz("entropy")
def password_bits(rng: random.Random) -> Question:
    alpha, name = rng.choice([(10, "digits"), (26, "lowercase letters"), (52, "upper- and lowercase letters"), (62, "letters and digits"), (2048, "words from a 2048-word list")])
    k = rng.choice([4, 6, 8, 10, 12]) if alpha < 2048 else rng.choice([3, 4, 5, 6])
    bits = k * math.log2(alpha)
    return Question(
        prompt=(f"A passphrase is ${k}$ words, each chosen uniformly at random from a list of 2048. How many bits of entropy does it have?" if alpha == 2048 else
                f"A password is ${k}$ characters, each chosen uniformly at random from the {alpha} {name}. How many bits of entropy does it have?"),
        kind="number", answer=bits, placeholder="bits (3 s.f.)",
        solution=(f"There are ${alpha}^{{{k}}}$ equally likely passwords, so $H = \\log_2 {alpha}^{{{k}}} = {k}\\log_2 {alpha} \\approx {bits:.4g}$ bits. "
                  "Each extra bit doubles the attacker's work."),
    )


@quiz("entropy")
def kl_divergence(rng: random.Random) -> Question:
    q1 = rng.choice([F(1, 4), F(3, 4), F(1, 8), F(7, 8), F(1, 3), F(2, 3)])
    p = (F(1, 2), F(1, 2)); q = (q1, 1 - q1)
    D = sum(float(pi) * math.log2(float(pi / qi)) for pi, qi in zip(p, q))
    return Question(
        prompt=f"The truth is a fair coin, $p = (\\tfrac12, \\tfrac12)$, but the model is $q = ({_ftex(q[0])}, {_ftex(q[1])})$. What is $D_{{\\mathrm{{KL}}}}(p\\,\\Vert\\,q)$ in bits?",
        kind="number", answer=D, placeholder="bits (3 s.f.)",
        solution=(f"$D = \\tfrac12\\log_2\\frac{{1/2}}{{{_ftex(q[0])}}} + \\tfrac12\\log_2\\frac{{1/2}}{{{_ftex(q[1])}}} "
                  f"\\approx \\tfrac12({math.log2(0.5 / float(q[0])):.4f}) + \\tfrac12({math.log2(0.5 / float(q[1])):.4f}) = {D:.4f}$ bits."),
    )


@quiz("entropy")
def cross_entropy_loss(rng: random.Random) -> Question:
    qc = rng.choice([0.9, 0.8, 0.5, 0.25, 0.1, 0.6, 0.99, 0.05])
    loss = -math.log(qc)
    return Question(
        prompt=(f"A classifier gives the correct class probability ${qc:g}$. With a one-hot label, what is the cross-entropy loss for this example, "
                "in nats (natural log)?"),
        kind="number", answer=loss, placeholder="nats (3 s.f.)",
        solution=(f"With a one-hot $p$, $H(p, q) = -\\sum p\\ln q = -\\ln q(\\text{{correct}}) = -\\ln {qc:g} \\approx {loss:.4f}$. "
                  "Confident right answers cost almost nothing; confident wrong ones cost a lot."),
    )


def _huffman_lengths(counts: list[int]) -> list[int]:
    import heapq
    heap = [(c, i, (i,)) for i, c in enumerate(counts)]
    heapq.heapify(heap)
    depth = [0] * len(counts)
    k = len(counts)
    while len(heap) > 1:
        a, b = heapq.heappop(heap), heapq.heappop(heap)
        for s in a[2] + b[2]:
            depth[s] += 1
        heapq.heappush(heap, (a[0] + b[0], k, a[2] + b[2])); k += 1
    return depth


@quiz("entropy")
def huffman_average_length(rng: random.Random) -> Question:
    n = rng.randint(4, 5)
    counts = sorted([rng.randint(1, 9) for _ in range(n)], reverse=True)
    letters = "ABCDE"[:n]
    lens = _huffman_lengths(counts)
    total = sum(counts)
    L = F(sum(c * l for c, l in zip(counts, lens)), total)
    return Question(
        prompt=(f"A message has letter counts {', '.join(f'{a}: {c}' for a, c in zip(letters, counts))}. "
                "What is the average length, in bits per letter, of a Huffman code for it?"),
        kind="number", answer=L, placeholder="a fraction or decimal",
        solution=(f"Repeatedly merge the two smallest counts. The resulting code lengths are {', '.join(f'{a}: {l}' for a, l in zip(letters, lens))}. "
                  f"The total is ${' + '.join(f'{c}({l})' for c, l in zip(counts, lens))} = {sum(c * l for c, l in zip(counts, lens))}$ bits for ${total}$ letters, "
                  f"so $L = {_ftex(L)} \\approx {float(L):.3f}$. (Ties can change individual codes, never this total.)"),
    )


@quiz("entropy")
def kraft_check(rng: random.Random) -> Question:
    sets = [([1, 2, 3, 3], True), ([1, 2, 2, 3], False), ([2, 2, 2, 2], True), ([1, 1, 2], False), ([2, 2, 3, 3, 3], True),
            ([1, 3, 3, 3, 3], True), ([2, 2, 2, 3, 2], False), ([1, 2, 3, 4, 4], True), ([1, 2, 3, 3, 4], False)]
    lens, ok = rng.choice(sets)
    sm = sum(F(1, 2 ** l) for l in lens)
    return Question(
        prompt=f"Is there a binary prefix code with codeword lengths ${', '.join(map(str, lens))}$?",
        kind="choice", answer=0 if ok else 1, choices=["Yes", "No"],
        solution=(f"Kraft: such a code exists exactly when $\\sum 2^{{-\\ell_i}} \\le 1$. Here $\\sum = {' + '.join(f'2^{{-{l}}}' for l in lens)} = {_ftex(sm)}$, "
                  f"which is {'at most' if ok else 'more than'} $1$, so {'yes' if ok else 'no'}."),
    )
