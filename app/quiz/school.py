"""Quick checks for the school-maths topics in Foundations (arithmetic to straight lines, plus notation)."""
from __future__ import annotations

import math
import random
from fractions import Fraction

from . import Question, quiz
from .calculus import _frac, _nz, _signed


def _ftex(q: Fraction) -> str:
    return _frac(Fraction(q))


# ---------------------------------------------------------------------------
# Arithmetic & fractions
# ---------------------------------------------------------------------------

@quiz("arithmetic")
def order_of_operations(rng: random.Random) -> Question:
    k, b = rng.randint(1, 3), rng.randint(2, 6)
    divisors = [e for e in range(2, b * k * k + 1) if (b * k * k) % e == 0]
    e = rng.choice(divisors)
    d = rng.randint(1, 5)
    c = d + k
    a = rng.randint(10, 40)
    ans = a - b * k * k // e
    return Question(
        prompt=f"Evaluate $\\;{a} - {b}\\times({c} - {d})^2 \\div {e}$.",
        kind="number", answer=ans, placeholder="a number",
        solution=(f"Brackets: ${c} - {d} = {k}$. Indices: ${k}^2 = {k * k}$. "
                  f"Then $\\times$ and $\\div$ left to right: ${b}\\times{k * k} = {b * k * k}$, "
                  f"${b * k * k}\\div{e} = {b * k * k // e}$. Last, subtract: ${a} - {b * k * k // e} = {ans}$."),
    )


def _two_fracs(rng: random.Random) -> tuple[Fraction, Fraction]:
    b, d = rng.sample(range(2, 13), 2)
    return Fraction(rng.randint(1, b - 1), b), Fraction(rng.randint(1, d - 1), d)


@quiz("arithmetic")
def fraction_add_subtract(rng: random.Random) -> Question:
    p, q = _two_fracs(rng)
    while p == q:
        p, q = _two_fracs(rng)
    op = rng.choice("+-")
    ans = p + q if op == "+" else p - q
    L = p.denominator * q.denominator // math.gcd(p.denominator, q.denominator)
    sym = "+" if op == "+" else "-"
    return Question(
        prompt=f"Compute $\\;{_ftex(p)} {sym} {_ftex(q)}$. Give an exact fraction, such as 7/12.",
        kind="number", answer=ans, placeholder="a fraction, e.g. 7/12", accept=str(ans),
        solution=(f"Use the common denominator $\\operatorname{{lcm}}({p.denominator}, {q.denominator}) = {L}$: "
                  f"$\\tfrac{{{p.numerator * L // p.denominator}}}{{{L}}} {sym} \\tfrac{{{q.numerator * L // q.denominator}}}{{{L}}} "
                  f"= \\tfrac{{{(p + q if op == '+' else p - q) * L}}}{{{L}}}"
                  + ("" if ans.denominator == L and ans > 0 else f" = {_ftex(ans)}") + "$."),
    )


@quiz("arithmetic")
def fraction_divide(rng: random.Random) -> Question:
    p, q = _two_fracs(rng)
    ans = p / q
    simp = "" if math.gcd(p.numerator * q.denominator, p.denominator * q.numerator) == 1 else f" = {_ftex(ans)}"
    return Question(
        prompt=f"Compute $\\;{_ftex(p)} \\div {_ftex(q)}$. Give an exact fraction.",
        kind="number", answer=ans, placeholder="a fraction, e.g. 9/8", accept=str(ans),
        solution=(f"Multiply by the reciprocal: ${_ftex(p)} \\times \\tfrac{{{q.denominator}}}{{{q.numerator}}} "
                  f"= \\tfrac{{{p.numerator * q.denominator}}}{{{p.denominator * q.numerator}}}{simp}$."),
    )


@quiz("arithmetic")
def percentage_change(rng: random.Random) -> Question:
    price = rng.randrange(200, 1000, 50)
    up, down = rng.choice([10, 20, 25, 50]), rng.choice([10, 20, 25, 40])
    final = Fraction(price) * Fraction(100 + up, 100) * Fraction(100 - down, 100)
    return Question(
        prompt=f"A laptop costs {price} dollars. Its price rises by {up}%, then the new price falls by {down}%. What does it cost now, in dollars?",
        kind="number", answer=final, placeholder="dollars",
        solution=(f"Multiply by $1 + \\tfrac{{{up}}}{{100}} = {1 + up / 100:g}$, then by $1 - \\tfrac{{{down}}}{{100}} = {1 - down / 100:g}$: "
                  f"${price}\\times{1 + up / 100:g}\\times{1 - down / 100:g} = {float(final):g}$. "
                  + (f"Here the two changes happen to cancel exactly: overall that's $\\times1$." if final == price
                     else f"The changes don't cancel: overall that's $\\times{float(final) / price:g}$.")),
    )


@quiz("arithmetic")
def scientific_notation(rng: random.Random) -> Question:
    m1, m2 = rng.randint(11, 95) / 10, rng.randint(11, 95) / 10
    p, q = rng.randint(-6, 9), rng.randint(-6, 9)
    prod = round(m1 * m2, 4)
    shift = 1 if prod >= 10 else 0
    mant, exp = round(prod / 10 ** shift, 4), p + q + shift
    ans = mant * 10.0 ** exp
    return Question(
        prompt=(f"Compute $\\;({m1:g}\\times10^{{{p}}})\\times({m2:g}\\times10^{{{q}}})$. "
                f"Type it in e-notation: $4.5\\times10^{{7}}$ is typed 4.5e7."),
        kind="number", answer=ans, placeholder="e.g. 4.5e7", accept=f"{mant:g}e{exp}",
        solution=(f"Multiply the front parts and add the powers: ${m1:g}\\times{m2:g} = {prod:g}$ and ${p} {_signed(q)} = {p + q}$, "
                  f"giving ${prod:g}\\times10^{{{p + q}}}$."
                  + (f" Since ${prod:g} \\ge 10$, shift one place: ${mant:g}\\times10^{{{exp}}}$." if shift else "")),
    )


@quiz("arithmetic")
def ratio_split(rng: random.Random) -> Question:
    a, b = rng.sample(range(1, 8), 2)
    share = rng.randint(3, 15)
    total = (a + b) * share
    return Question(
        prompt=f"Split {total} dollars in the ratio ${a} : {b}$. How much is the **larger** share, in dollars?",
        kind="number", answer=max(a, b) * share, placeholder="dollars",
        solution=(f"There are ${a} + {b} = {a + b}$ equal shares of ${total}\\div{a + b} = {share}$. "
                  f"The larger part gets ${max(a, b)}$ shares: ${max(a, b)}\\times{share} = {max(a, b) * share}$."),
    )


# ---------------------------------------------------------------------------
# Powers, roots & absolute value
# ---------------------------------------------------------------------------

@quiz("powers-roots")
def fractional_exponent(rng: random.Random) -> Question:
    n = rng.choice([2, 3, 4])
    base_root = {2: [2, 3, 4, 5, 6], 3: [2, 3, 4], 4: [2, 3]}[n]
    r = rng.choice(base_root)
    a = r ** n
    m = rng.choice([k for k in ([1, 2, 3] if n > 2 or r <= 4 else [1, 2]) if math.gcd(k, n) == 1])
    neg = rng.random() < 0.5
    val = Fraction(r) ** m
    ans = 1 / val if neg else val
    ex = f"{'-' if neg else ''}{m}/{n}" if m > 1 else f"{'-' if neg else ''}1/{n}"
    root_tex = f"\\sqrt{{{a}}}" if n == 2 else f"\\sqrt[{n}]{{{a}}}"
    return Question(
        prompt=f"Evaluate $\\;{a}^{{{ex}}}$ exactly.",
        kind="number", answer=ans, placeholder="a number or fraction", accept=str(ans),
        solution=(f"The denominator ${n}$ means a root: ${root_tex} = {r}$. "
                  + (f"The numerator ${m}$ means a power: ${r}^{m} = {r ** m}$. " if m > 1 else "")
                  + (f"The minus sign means one over: ${_ftex(ans)}$." if neg else f"So ${a}^{{{ex}}} = {r ** m}$.")),
    )


@quiz("powers-roots")
def combine_exponents(rng: random.Random) -> Question:
    p, q, r, s = rng.randint(2, 7), rng.randint(-4, 6), rng.randint(1, 3), rng.randint(2, 3)
    k = p + q - r * s
    return Question(
        prompt=f"Simplify $\\dfrac{{x^{{{p}}}\\,x^{{{q}}}}}{{(x^{{{r}}})^{{{s}}}}}$ to a single power $x^k$. What is $k$?",
        kind="number", answer=k, placeholder="the exponent k",
        solution=(f"Multiply: add the exponents, $x^{{{p} {_signed(q)}}} = x^{{{p + q}}}$. "
                  f"Power of a power: multiply, $(x^{{{r}}})^{{{s}}} = x^{{{r * s}}}$. "
                  f"Divide: subtract, $x^{{{p + q} - {r * s}}} = x^{{{k}}}$. So $k = {k}$."),
    )


@quiz("powers-roots")
def simplify_surd(rng: random.Random) -> Question:
    k, m = rng.randint(2, 7), rng.choice([2, 3, 5, 6, 7])
    n = k * k * m
    return Question(
        prompt=f"Write $\\sqrt{{{n}}}$ in the form $a\\sqrt{{{m}}}$. What is $a$?",
        kind="number", answer=k, placeholder="a",
        solution=f"The largest square factor of ${n}$ is ${k * k}$: $\\sqrt{{{n}}} = \\sqrt{{{k * k}\\cdot{m}}} = \\sqrt{{{k * k}}}\\sqrt{{{m}}} = {k}\\sqrt{{{m}}}$.",
    )


@quiz("powers-roots")
def rationalise(rng: random.Random) -> Question:
    a, b = rng.randint(2, 6), rng.choice([2, 3, 5, 6, 7])
    # 1/(a + √b) = (a − √b)/(a² − b): ask for the new denominator
    while a * a <= b:
        a += 1
    return Question(
        prompt=(f"Rationalise $\\dfrac{{1}}{{{a} + \\sqrt{{{b}}}}}$ by multiplying the top and bottom by ${a} - \\sqrt{{{b}}}$. "
                f"What whole number is the new denominator?"),
        kind="number", answer=a * a - b, placeholder="the denominator",
        solution=(f"Difference of two squares: $({a} + \\sqrt{{{b}}})({a} - \\sqrt{{{b}}}) = {a}^2 - (\\sqrt{{{b}}})^2 = {a * a} - {b} = {a * a - b}$, "
                  f"so the fraction is $\\dfrac{{{a} - \\sqrt{{{b}}}}}{{{a * a - b}}}$."),
    )


@quiz("powers-roots")
def absolute_equation(rng: random.Random) -> Question:
    m, c, r = rng.choice([1, 2, 3]), rng.randint(-6, 6), rng.randint(1, 9)
    # |m x + c| = m r  ⇒  x = (±m r − c)/m ; keep answers tidy by choosing r as a multiple
    rhs = m * r
    lo, hi = sorted([Fraction(-rhs - c, m), Fraction(rhs - c, m)])
    inside = f"{'' if m == 1 else m}x {_signed(c)}" if c else f"{'' if m == 1 else m}x"
    return Question(
        prompt=f"Solve $|{inside}| = {rhs}$. Give both solutions, smaller first, separated by a comma.",
        kind="vector", answer=(lo, hi), placeholder="e.g. -4, 3", accept=f"{lo}, {hi}",
        solution=(f"The inside is ${rhs}$ away from $0$: ${inside} = {rhs}$ or ${inside} = -{rhs}$. "
                  f"Solving each gives $x = {_ftex(hi)}$ and $x = {_ftex(lo)}$."),
    )


@quiz("powers-roots")
def negative_power_value(rng: random.Random) -> Question:
    b, n = rng.choice([2, 3, 5, 10]), rng.randint(1, 3)
    good = f"\\tfrac{{1}}{{{b ** n}}}"
    opts = [good, f"-{b ** n}", f"-\\tfrac{{1}}{{{b ** n}}}", f"{b ** n}"]
    rng.shuffle(opts)
    return Question(
        prompt=f"What is ${b}^{{-{n}}}$?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=f"A negative exponent means one over, and the result is still positive: ${b}^{{-{n}}} = \\dfrac{{1}}{{{b}^{n}}} = \\tfrac{{1}}{{{b ** n}}}$.",
    )


# ---------------------------------------------------------------------------
# Algebraic manipulation
# (Answers are numbers or choices: an "expr" answer would accept the unexpanded question itself.)
# ---------------------------------------------------------------------------

def _term(c: int, var: str) -> str:
    """' + 3x', ' - x' or '' (for 0): a non-leading term with coefficient c."""
    if c == 0:
        return ""
    mag = "" if abs(c) == 1 else str(abs(c))
    return f" {'-' if c < 0 else '+'} {mag}{var}"


def _lin(p: int, q: int) -> str:
    """TeX for px + q."""
    head = "x" if p == 1 else "-x" if p == -1 else f"{p}x"
    return f"{head} {_signed(q)}" if q else head


@quiz("algebraic-manipulation")
def expand_middle_coefficient(rng: random.Random) -> Question:
    p, r = rng.randint(1, 4), rng.randint(1, 4)
    q, s = _nz(rng, -7, 7), _nz(rng, -7, 7)
    B = p * s + q * r
    return Question(
        prompt=f"Expand $({_lin(p, q)})({_lin(r, s)})$ into $Ax^2 + Bx + C$. What is $B$, the coefficient of $x$?",
        kind="number", answer=B, placeholder="B",
        solution=(f"The $x$ terms come from the outer and inner products: ${_lin(p, 0)}\\cdot ({s}) + ({q})\\cdot {_lin(r, 0)} = {_lin(p * s, 0)}{_term(q * r, 'x')} = {_lin(B, 0) if B else '0'}$. "
                  f"In full: ${_lin(p * r, 0)}^2{_term(B, 'x')} {_signed(q * s)}$."),
    )


@quiz("algebraic-manipulation")
def factor_trinomial(rng: random.Random) -> Question:
    m, n = sorted([_nz(rng, -9, 9), _nz(rng, -9, 9)])
    b, c = m + n, m * n
    poly = "x^2" + _term(b, "x") + f" {_signed(c)}"
    return Question(
        prompt=f"Factorise $\\;{poly} = (x + m)(x + n)$. Give $m$ and $n$, smaller first, separated by a comma.",
        kind="vector", answer=(m, n), placeholder="e.g. -5, 3",
        solution=(f"You need $mn = {c}$ and $m + n = {b}$. The pair ${m}$ and ${n}$ works: "
                  f"${m}\\times{n} = {c}$ and ${m} + {n} = {b}$. So ${poly} = ({_lin(1, m)})({_lin(1, n)})$."),
    )


@quiz("algebraic-manipulation")
def difference_of_squares(rng: random.Random) -> Question:
    a, b = rng.randint(1, 5), rng.randint(1, 9)
    ax = "x" if a == 1 else f"{a}x"
    good = f"({ax} - {b})({ax} + {b})"
    opts = [good, f"({ax} - {b})^2", f"({ax} + {b})^2", f"({ax} - {b * b})({ax} + 1)" if b > 1 else f"({ax} - 2)({ax} + 2)"]
    if len(set(opts)) < 4:
        opts[3] = f"{ax}({ax} - {b})"
    rng.shuffle(opts)
    return Question(
        prompt=f"Factorise $\\;{a * a if a > 1 else ''}x^2 - {b * b}$.",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=f"It's a difference of two squares: ${ax if a == 1 else f'({ax})'}^2 - {b}^2 = {good}$. Expand to check: the $\\pm{'' if a * b == 1 else a * b}x$ terms cancel.",
    )


@quiz("algebraic-manipulation")
def complete_square(rng: random.Random) -> Question:
    h, k = _nz(rng, -6, 6), rng.randint(-12, 12)
    b, c = 2 * h, h * h + k
    poly = f"x^2 {_signed(b)}x" + (f" {_signed(c)}" if c else "")
    return Question(
        prompt=f"Write $\\;{poly}$ as $(x + h)^2 + k$. Give $h$ and $k$, separated by a comma.",
        kind="vector", answer=(h, k), placeholder="h, k",
        solution=(f"Halve the $x$ coefficient: $h = {b}/2 = {h}$. Then $(x {_signed(h)})^2 = x^2 {_signed(b)}x + {h * h}$, "
                  f"so correct the constant: $k = {c} - {h * h} = {k}$. Result: $(x {_signed(h)})^2" + (f" {_signed(k)}$." if k else "$.")),
    )


@quiz("algebraic-manipulation")
def square_of_sum(rng: random.Random) -> Question:
    a = _nz(rng, -6, 6)
    sg = "+" if a > 0 else "-"
    ma = "" if abs(a) == 1 else abs(a)
    good = f"x^2 {sg} {2 * abs(a)}x + {a * a}"
    opts = [good, f"x^2 + {a * a}", f"x^2 {sg} {ma}x + {a * a}", f"x^2 {sg} {2 * abs(a)}x - {a * a}"]
    rng.shuffle(opts)
    return Question(
        prompt=f"Expand $(x {sg} {abs(a)})^2$.",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"$(x {sg} {abs(a)})^2 = (x {sg} {abs(a)})(x {sg} {abs(a)}) = x^2 {sg} {ma}x {sg} {ma}x + {a * a} = {good}$. "
                  f"The two middle strips are why it isn't $x^2 + {a * a}$."),
    )


@quiz("algebraic-manipulation")
def simplify_fraction(rng: random.Random) -> Question:
    r, m = rng.sample([v for v in range(-6, 7) if v], 2)
    while m == -r:  # (x + r)(x - r) would make the fraction 1
        m = rng.choice([v for v in range(-6, 7) if v and abs(v) != abs(r)])
    # (x² − r²)/((x + r)(x + m)) = (x − r)/(x + m)
    num = f"x^2 - {r * r}"
    den_b, den_c = r + m, r * m
    den = "x^2" + _term(den_b, "x") + f" {_signed(den_c)}"
    good = f"\\dfrac{{{_lin(1, -r)}}}{{{_lin(1, m)}}}"
    opts = [good, f"\\dfrac{{{_lin(1, r)}}}{{{_lin(1, m)}}}", f"\\dfrac{{{_lin(1, -r)}}}{{{_lin(1, -m)}}}", f"\\dfrac{{-{r * r}}}{{{_lin(den_b, den_c)}}}"]
    if len(set(opts)) < 4:
        opts[3] = f"\\dfrac{{{_lin(1, r)}}}{{{_lin(1, -m)}}}"
    rng.shuffle(opts)
    return Question(
        prompt=f"Simplify $\\dfrac{{{num}}}{{{den}}}$.",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"Factorise both: the top is $({_lin(1, -r)})({_lin(1, r)})$ and the bottom is $({_lin(1, r)})({_lin(1, m)})$. "
                  f"Cancel the common factor $({_lin(1, r)})$ to get ${good}$, valid for $x \\ne {-r}$."),
    )


# ---------------------------------------------------------------------------
# Equations & inequalities
# ---------------------------------------------------------------------------

@quiz("equations-inequalities")
def solve_linear(rng: random.Random) -> Question:
    x = rng.randint(-8, 8)
    a, c = rng.sample([v for v in range(-6, 7) if v], 2)
    b = rng.randint(-12, 12)
    d = a * x + b - c * x
    return Question(
        prompt=f"Solve $\\;{_lin(a, b)} = {_lin(c, d)}$.",
        kind="number", answer=x, placeholder="x",
        solution=(f"Collect $x$ on the left: {'subtract' if c > 0 else 'add'} ${abs(c)}x$ to both sides to get ${_lin(a - c, b)} = {d}$. "
                  f"Move the constant: ${a - c}x = {d - b}$. Divide by ${a - c}$: $x = {x}$. "
                  f"Check: both sides equal ${a * x + b}$."),
    )


_FORMULAS = [  # (formula, subject, correct, distractors)
    ("v = u + at", "t", "t = \\dfrac{v - u}{a}", ["t = \\dfrac{v + u}{a}", "t = v - u - a", "t = \\dfrac{a}{v - u}"]),
    ("A = \\tfrac12 bh", "h", "h = \\dfrac{2A}{b}", ["h = \\dfrac{A}{2b}", "h = 2Ab", "h = \\dfrac{b}{2A}"]),
    ("F = \\tfrac95 C + 32", "C", "C = \\tfrac59(F - 32)", ["C = \\tfrac59 F - 32", "C = \\tfrac95(F - 32)", "C = \\tfrac59(F + 32)"]),
    ("y = mx + c", "x", "x = \\dfrac{y - c}{m}", ["x = \\dfrac{y}{m} - c", "x = m(y - c)", "x = \\dfrac{y + c}{m}"]),
    ("s = \\dfrac{d}{t}", "t", "t = \\dfrac{d}{s}", ["t = ds", "t = \\dfrac{s}{d}", "t = d - s"]),
    ("P = 2(l + w)", "w", "w = \\dfrac{P}{2} - l", ["w = \\dfrac{P - l}{2}", "w = 2P - l", "w = \\dfrac{P}{2l}"]),
]


@quiz("equations-inequalities")
def rearrange_formula(rng: random.Random) -> Question:
    f, subj, good, bad = rng.choice(_FORMULAS)
    opts = [good] + bad
    rng.shuffle(opts)
    return Question(
        prompt=f"Make ${subj}$ the subject of $\\;{f}$.",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=f"Undo the operations on ${subj}$ in reverse order, doing the same to both sides: ${good}$. Check by substituting a few numbers back.",
    )


@quiz("equations-inequalities")
def simultaneous(rng: random.Random) -> Question:
    x, y = rng.randint(-5, 6), rng.randint(-5, 6)
    while True:
        a, b, c, d = (_nz(rng, -5, 5) for _ in range(4))
        if a * d - b * c:
            break
    e, f = a * x + b * y, c * x + d * y
    eq = lambda p, q, r: f"{_lin(p, 0)} {'+' if q > 0 else '-'} {'' if abs(q) == 1 else abs(q)}y = {r}"  # noqa: E731
    return Question(
        prompt=f"Solve the simultaneous equations $\\;{eq(a, b, e)}$ and $\\;{eq(c, d, f)}$. Give $x, y$.",
        kind="vector", answer=(x, y), placeholder="x, y",
        solution=(f"Eliminate $y$: multiply the first by ${d}$ and the second by ${b}$, then subtract. "
                  f"That leaves $({a * d} - ({b * c}))x = {e * d} - ({f * b})$, so ${a * d - b * c}x = {e * d - f * b}$ and $x = {x}$. "
                  f"Substitute back to get $y = {y}$. Check: ${a}\\cdot({x}) + ({b})\\cdot({y}) = {e}$."),
    )


def _interval(v: int, rel: str) -> str:
    return {"<": f"(-\\infty, {v})", "\\le": f"(-\\infty, {v}]", ">": f"({v}, \\infty)", "\\ge": f"[{v}, \\infty)"}[rel]


@quiz("equations-inequalities")
def inequality_flip(rng: random.Random) -> Question:
    a = -rng.randint(2, 6)
    v = rng.randint(-6, 6)
    b = rng.randint(-10, 10)
    rel = rng.choice(["<", "\\le", ">", "\\ge"])
    flip = {"<": ">", "\\le": "\\ge", ">": "<", "\\ge": "\\le"}
    c = a * v + b
    good = _interval(v, flip[rel])
    opts = [good, _interval(v, rel), _interval(-v, flip[rel]) if v else _interval(1, flip[rel]), _interval(v, {"<": "\\le", "\\le": "<", ">": "\\ge", "\\ge": ">"}[flip[rel]])]
    rng.shuffle(opts)
    return Question(
        prompt=f"Solve $\\;{_lin(a, b)} {rel} {c}$. Which interval is the solution set?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"Subtract ${b}$: ${a}x {rel} {c - b}$. Dividing by ${a}$, a **negative** number, flips the sign: "
                  f"$x {flip[rel]} {v}$, which is ${good}$."),
    )


@quiz("equations-inequalities")
def absolute_inequality(rng: random.Random) -> Question:
    a, r = rng.randint(-6, 6), rng.randint(1, 6)
    inside = f"x {_signed(-a)}" if a else "x"
    return Question(
        prompt=f"The solution of $|{inside}| < {r}$ is an interval $(p, q)$. Give $p, q$.",
        kind="vector", answer=(a - r, a + r), placeholder="p, q",
        solution=f"$|x - ({a})| < {r}$ means $x$ is within ${r}$ of ${a}$: ${a} - {r} < x < {a} + {r}$, which is $({a - r}, {a + r})$.",
    )


@quiz("equations-inequalities")
def interval_notation(rng: random.Random) -> Question:
    lo = rng.randint(-8, 2)
    hi = lo + rng.randint(2, 9)
    left_closed, right_closed = rng.random() < 0.5, rng.random() < 0.5
    lsym, rsym = ("\\le" if left_closed else "<"), ("\\le" if right_closed else "<")
    br = lambda lc, rc: f"{'[' if lc else '('}{lo}, {hi}{']' if rc else ')'}"  # noqa: E731
    good = br(left_closed, right_closed)
    opts = [br(a, b) for a in (True, False) for b in (True, False)]
    rng.shuffle(opts)
    return Question(
        prompt=f"Write $\\;{lo} {lsym} x {rsym} {hi}$ in interval notation.",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=f"A square bracket includes the endpoint ($\\le$), a round one excludes it ($<$). So it's ${good}$.",
    )


# ---------------------------------------------------------------------------
# Coordinates & straight lines
# ---------------------------------------------------------------------------

def _pt(rng: random.Random) -> tuple[int, int]:
    return rng.randint(-6, 6), rng.randint(-6, 6)


@quiz("coordinates-lines")
def gradient(rng: random.Random) -> Question:
    (x1, y1), (x2, y2) = _pt(rng), _pt(rng)
    while x1 == x2:
        x2 = rng.randint(-6, 6)
    m = Fraction(y2 - y1, x2 - x1)
    return Question(
        prompt=f"Find the gradient of the line through $({x1}, {y1})$ and $({x2}, {y2})$.",
        kind="number", answer=m, placeholder="a number or fraction", accept=str(m),
        solution=f"$m = \\dfrac{{y_2 - y_1}}{{x_2 - x_1}} = \\dfrac{{{y2} - ({y1})}}{{{x2} - ({x1})}} = \\dfrac{{{y2 - y1}}}{{{x2 - x1}}} = {_ftex(m)}$.",
    )


@quiz("coordinates-lines")
def line_through_points(rng: random.Random) -> Question:
    m, c = _nz(rng, -4, 4), rng.randint(-6, 6)
    x1, x2 = rng.sample(range(-4, 5), 2)
    y1, y2 = m * x1 + c, m * x2 + c
    return Question(
        prompt=f"The line through $({x1}, {y1})$ and $({x2}, {y2})$ is $y = mx + c$. Give $m, c$.",
        kind="vector", answer=(m, c), placeholder="m, c",
        solution=(f"Gradient: $m = \\dfrac{{{y2} - ({y1})}}{{{x2} - ({x1})}} = {m}$. "
                  f"Point–slope through $({x1}, {y1})$: $y - ({y1}) = {m}(x - ({x1}))$, which rearranges to $y = {_lin(m, c)}$. So $c = {c}$."),
    )


@quiz("coordinates-lines")
def perpendicular_gradient(rng: random.Random) -> Question:
    m = Fraction(_nz(rng, -5, 5), rng.choice([1, 1, 2, 3]))
    c = rng.randint(-5, 5)
    perp = -1 / m
    mt = _ftex(m)
    line = ("x" if m == 1 else "-x" if m == -1 else f"{mt}x") + (f" {_signed(c)}" if c else "")
    return Question(
        prompt=f"What is the gradient of a line perpendicular to $y = {line}$?",
        kind="number", answer=perp, placeholder="a number or fraction", accept=str(perp),
        solution=f"Perpendicular gradients multiply to $-1$: $m_2 = -\\dfrac{{1}}{{m_1}} = -\\dfrac{{1}}{{{mt}}} = {_ftex(perp)}$. Check: $({mt})({_ftex(perp)}) = -1$.",
    )


@quiz("coordinates-lines")
def distance(rng: random.Random) -> Question:
    a, b, c = rng.choice([(3, 4, 5), (5, 12, 13), (6, 8, 10), (8, 15, 17), (7, 24, 25), (9, 12, 15)])
    if rng.random() < 0.5:
        a, b = b, a
    x1, y1 = rng.randint(-6, 4), rng.randint(-6, 4)
    x2, y2 = x1 + rng.choice([-1, 1]) * a, y1 + rng.choice([-1, 1]) * b
    return Question(
        prompt=f"How far apart are $({x1}, {y1})$ and $({x2}, {y2})$?",
        kind="number", answer=c, placeholder="the distance",
        solution=f"$d = \\sqrt{{({x2} - ({x1}))^2 + ({y2} - ({y1}))^2}} = \\sqrt{{{a * a} + {b * b}}} = \\sqrt{{{c * c}}} = {c}$.",
    )


@quiz("coordinates-lines")
def midpoint(rng: random.Random) -> Question:
    (x1, y1), (x2, y2) = _pt(rng), _pt(rng)
    mx, my = Fraction(x1 + x2, 2), Fraction(y1 + y2, 2)
    return Question(
        prompt=f"Find the midpoint of $({x1}, {y1})$ and $({x2}, {y2})$. Give $x, y$.",
        kind="vector", answer=(mx, my), placeholder="x, y", accept=f"{float(mx):g}, {float(my):g}",
        solution=f"Average the coordinates: $\\left(\\dfrac{{{x1} + ({x2})}}{{2}}, \\dfrac{{{y1} + ({y2})}}{{2}}\\right) = ({float(mx):g}, {float(my):g})$.",
    )


@quiz("coordinates-lines")
def intersection(rng: random.Random) -> Question:
    x, y = rng.randint(-5, 5), rng.randint(-5, 5)
    m1, m2 = rng.sample([v for v in range(-4, 5) if v], 2)
    c1, c2 = y - m1 * x, y - m2 * x
    return Question(
        prompt=f"Where do $y = {_lin(m1, c1)}$ and $y = {_lin(m2, c2)}$ meet? Give $x, y$.",
        kind="vector", answer=(x, y), placeholder="x, y",
        solution=(f"Set the two right sides equal: ${_lin(m1, c1)} = {_lin(m2, c2)}$, so ${_lin(m1 - m2, 0)} = {c2 - c1}$ and $x = {x}$. "
                  f"Then $y = {m1}({x}) {_signed(c1)} = {y}$. Check in the second line: ${m2}({x}) {_signed(c2)} = {y}$."),
    )


# ---------------------------------------------------------------------------
# Reading maths notation
# ---------------------------------------------------------------------------

@quiz("notation")
def evaluate_sum(rng: random.Random) -> Question:
    lo = rng.randint(0, 3)
    hi = lo + rng.randint(2, 4)
    if rng.random() < 0.5:
        p, q = _nz(rng, -3, 4), rng.randint(-5, 5)
        term, f = (_lin(p, q).replace("x", "k"), lambda k: p * k + q)
    else:
        term, f = ("k^2", lambda k: k * k)
    vals = [f(k) for k in range(lo, hi + 1)]
    listed = " + ".join(f"({v})" if v < 0 else str(v) for v in vals)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\sum_{{k={lo}}}^{{{hi}}} ({term})$.",
        kind="number", answer=sum(vals), placeholder="a number",
        solution=f"Both ends are included, so $k = {lo}, \\dots, {hi}$ ({hi - lo + 1} terms): ${listed} = {sum(vals)}$.",
    )


@quiz("notation")
def floor_ceiling(rng: random.Random) -> Question:
    x = Fraction(rng.choice([v for v in range(-79, 80) if v % 10]), 10)
    fn = rng.choice(["floor", "ceil"])
    ans = math.floor(x) if fn == "floor" else math.ceil(x)
    sym = f"\\lfloor {float(x):g} \\rfloor" if fn == "floor" else f"\\lceil {float(x):g} \\rceil"
    word = "largest integer $\\le$" if fn == "floor" else "smallest integer $\\ge$"
    return Question(
        prompt=f"Evaluate $\\;{sym}$.",
        kind="number", answer=ans, placeholder="an integer",
        solution=(f"{'Floor' if fn == 'floor' else 'Ceiling'} is the {word} the number: ${sym} = {ans}$."
                  + (" For negatives, *down* means further from zero." if x < 0 and fn == "floor" else "")),
    )


@quiz("notation")
def factorial_ratio(rng: random.Random) -> Question:
    n, k = rng.randint(5, 12), rng.randint(1, 3)
    ans = math.factorial(n) // math.factorial(n - k)
    kept = "\\cdot".join(str(n - i) for i in range(k))
    return Question(
        prompt=f"Evaluate $\\dfrac{{{n}!}}{{{n - k}!}}$.",
        kind="number", answer=ans, placeholder="a number",
        solution=f"Write ${n}! = {kept}\\cdot {n - k}!$; the ${n - k}!$ cancels, leaving ${kept} = {ans}$.",
    )


@quiz("notation")
def mod_value(rng: random.Random) -> Question:
    n = rng.randint(3, 12)
    a = rng.randint(-30, 60)
    r = a % n
    return Question(
        prompt=f"Evaluate ${a} \\bmod {n}$ (the remainder in $\\{{0, \\dots, {n - 1}\\}}$).",
        kind="number", answer=r, placeholder="a number",
        solution=(f"Write ${a} = {n}\\cdot({(a - r) // n}) + {r}$ with $0 \\le {r} < {n}$, so the remainder is ${r}$."
                  + (" For a negative number, step down to the multiple of $n$ below it. Python's `%` agrees." if a < 0 else "")),
    )


_SYMBOLS = [
    ("a \\mid b", "b % a == 0", ["a / b", "a % b == 0", "abs(a - b)"]),
    ("\\lfloor x \\rfloor", "math.floor(x)", ["round(x)", "int(abs(x))", "math.ceil(x)"]),
    ("p \\Rightarrow q", "(not p) or q", ["p and q", "not (p or q)", "p or not q"]),
    ("\\forall x \\in A,\\ P(x)", "all(P(x) for x in A)", ["any(P(x) for x in A)", "P(A)", "[P(x) for x in A]"]),
    ("\\exists x \\in A,\\ P(x)", "any(P(x) for x in A)", ["all(P(x) for x in A)", "P(x) in A", "len(A) > 0"]),
    ("\\{x \\in A : x > 0\\}", "{x for x in A if x > 0}", ["x > 0 in A", "{x > 0 for x in A}", "all(x > 0 for x in A)"]),
    ("\\lvert A \\rvert \\text{ for a set } A", "len(A)", ["abs(A)", "max(A)", "sum(A)"]),
    ("f \\circ g", "lambda x: f(g(x))", ["lambda x: g(f(x))", "lambda x: f(x) * g(x)", "lambda x: f(x) + g(x)"]),
]


@quiz("notation")
def symbol_to_code(rng: random.Random) -> Question:
    sym, good, bad = rng.choice(_SYMBOLS)
    opts = [good] + bad
    rng.shuffle(opts)
    return Question(
        prompt=f"Which Python expression does $\\;{sym}$ stand for?",
        kind="choice", answer=opts.index(good), choices=[f"`{o}`" for o in opts],
        solution=f"${sym}$ corresponds to `{good}`. The notation tables on this page list the rest.",
    )


@quiz("notation")
def set_builder_size(rng: random.Random) -> Question:
    N = rng.randint(5, 50)
    members = [x for x in range(-10, 11) if x * x < N]
    return Question(
        prompt=f"How many elements does $\\{{x \\in \\mathbb Z : x^2 < {N}\\}}$ have?",
        kind="number", answer=len(members), placeholder="a count",
        solution=(f"The integers whose square is below ${N}$ run from ${members[0]}$ to ${members[-1]}$ "
                  f"(${members[-1]}^2 = {members[-1] ** 2} < {N}$ but ${members[-1] + 1}^2 = {(members[-1] + 1) ** 2} \\ge {N}$), "
                  f"so there are ${len(members)}$ of them. Don't forget $0$ and the negatives."),
    )
