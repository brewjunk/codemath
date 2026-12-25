from __future__ import annotations

import itertools
import random
from math import comb

from . import Question, quiz


# ---------------------------------------------------------------------------
# Propositional logic
# ---------------------------------------------------------------------------

# Formulas as (TeX, python function of p, q, r)
_FORMULAS = [
    ("p \\to q", lambda p, q, r: (not p) or q),
    ("\\lnot p \\lor q", lambda p, q, r: (not p) or q),
    ("p \\land \\lnot q", lambda p, q, r: p and not q),
    ("(p \\lor q) \\to r", lambda p, q, r: (not (p or q)) or r),
    ("p \\to (q \\to r)", lambda p, q, r: (not p) or (not q) or r),
    ("(p \\to q) \\land (q \\to p)", lambda p, q, r: p == q),
    ("p \\oplus q", lambda p, q, r: p != q),
    ("\\lnot(p \\land q) \\lor r", lambda p, q, r: (not (p and q)) or r),
    ("(p \\land q) \\lor (\\lnot p \\land r)", lambda p, q, r: (p and q) or ((not p) and r)),
    ("p \\leftrightarrow \\lnot q", lambda p, q, r: p != q),
    ("(p \\to q) \\to r", lambda p, q, r: (not ((not p) or q)) or r),
]


def _uses_r(tex: str) -> bool:
    return "r" in tex.replace("\\lor", "").replace("\\leftrightarrow", "").replace("\\to", "").replace("\\oplus", "")


@quiz("propositional-logic")
def evaluate_formula(rng: random.Random) -> Question:
    tex, f = rng.choice(_FORMULAS)
    p, q, r = (rng.choice([True, False]) for _ in range(3))
    val = f(p, q, r)
    tv = lambda b: "\\mathrm{T}" if b else "\\mathrm{F}"  # noqa: E731
    has_r = _uses_r(tex)
    given = f"$p = {tv(p)}$, $q = {tv(q)}$" + (f", $r = {tv(r)}$" if has_r else "")
    return Question(
        prompt=f"With {given}, what is the truth value of ${tex}$?",
        kind="choice", answer=0 if val else 1, choices=["True", "False"],
        solution=(f"Substitute and work from the innermost brackets out. Remember $A \\to B$ is false **only** when "
                  f"$A$ is true and $B$ is false. The result is ${tv(val)}$."),
    )


@quiz("propositional-logic")
def count_true_rows(rng: random.Random) -> Question:
    tex, f = rng.choice(_FORMULAS)
    has_r = _uses_r(tex)
    rows = list(itertools.product([True, False], repeat=3 if has_r else 2))
    n = sum(1 for row in rows if f(*(row + ((False,) if not has_r else ()))))
    return Question(
        prompt=f"In the truth table of ${tex}$, how many of the {len(rows)} rows are true?",
        kind="number", answer=n, placeholder="rows",
        solution=(f"There are {'3 variables, so $2^3 = 8$' if has_r else '2 variables, so $2^2 = 4$'} rows. Evaluating each "
                  f"row gives {n} true{' (a tautology)' if n == len(rows) else ''}."),
    )


_EQUIV = [
    ("\\lnot(p \\land q)", "\\lnot p \\lor \\lnot q", ["\\lnot p \\land \\lnot q", "p \\lor q", "\\lnot p \\land q"], "De Morgan's law."),
    ("\\lnot(p \\lor q)", "\\lnot p \\land \\lnot q", ["\\lnot p \\lor \\lnot q", "p \\land q", "\\lnot p \\lor q"], "De Morgan's law."),
    ("p \\to q", "\\lnot q \\to \\lnot p", ["q \\to p", "\\lnot p \\to \\lnot q", "p \\land \\lnot q"],
     "The contrapositive is equivalent; the converse $q \\to p$ and inverse $\\lnot p \\to \\lnot q$ are not."),
    ("\\lnot(p \\to q)", "p \\land \\lnot q", ["\\lnot p \\to \\lnot q", "\\lnot p \\lor q", "\\lnot p \\land q"],
     "$p \\to q \\equiv \\lnot p \\lor q$, so its negation is $p \\land \\lnot q$ by De Morgan."),
    ("p \\to q", "\\lnot p \\lor q", ["p \\lor \\lnot q", "\\lnot p \\land q", "q \\to p"], "An implication is false only when $p$ is true and $q$ is false."),
    ("p \\land (q \\lor r)", "(p \\land q) \\lor (p \\land r)", ["(p \\land q) \\lor r", "(p \\lor q) \\land (p \\lor r)", "p \\lor (q \\land r)"], "$\\land$ distributes over $\\lor$."),
]


@quiz("propositional-logic")
def equivalent_form(rng: random.Random) -> Question:
    lhs, good, bad, why = rng.choice(_EQUIV)
    opts = bad + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"Which formula is logically equivalent to ${lhs}$?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=f"${lhs} \\equiv {good}$. {why} Check with the truth-table tool above.",
    )


# ---------------------------------------------------------------------------
# Sets
# ---------------------------------------------------------------------------

@quiz("sets")
def inclusion_exclusion(rng: random.Random) -> Question:
    both = rng.randint(3, 20)
    a, b = both + rng.randint(2, 30), both + rng.randint(2, 30)
    union = a + b - both
    total = union + rng.randint(0, 25)
    ask = rng.choice(["union", "neither"])
    if ask == "union":
        prompt = (f"In a class, {a} students take Maths, {b} take Physics and {both} take both. "
                  f"How many take at least one of the two?")
        ans, sol = union, f"$|M \\cup P| = |M| + |P| - |M \\cap P| = {a} + {b} - {both} = {union}$. Subtract the overlap, which was counted twice."
    else:
        prompt = (f"Of {total} students, {a} take Maths, {b} take Physics and {both} take both. How many take neither?")
        ans = total - union
        sol = f"At least one: ${a} + {b} - {both} = {union}$. Neither: ${total} - {union} = {ans}$."
    return Question(prompt=prompt, kind="number", answer=ans, placeholder="count", solution=sol)


@quiz("sets")
def power_set_size(rng: random.Random) -> Question:
    n = rng.randint(2, 7)
    kind = rng.choice(["power", "subsets_k", "product"])
    elems = ", ".join(str(i) for i in range(1, n + 1))
    if kind == "power":
        return Question(prompt=f"How many elements does the power set $\\mathcal P(\\{{{elems}\\}})$ have?",
                        kind="number", answer=2 ** n, placeholder="count",
                        solution=f"Each of the {n} elements is either in a subset or not: $2^{{{n}}} = {2 ** n}$ subsets, including $\\varnothing$ and the whole set.")
    if kind == "subsets_k":
        k = rng.randint(1, n - 1)
        return Question(prompt=f"How many subsets of $\\{{{elems}\\}}$ have exactly {k} element{'s' if k > 1 else ''}?",
                        kind="number", answer=comb(n, k), placeholder="count",
                        solution=f"Choose which {k} of the {n} elements to include: $\\binom{{{n}}}{{{k}}} = {comb(n, k)}$.")
    m = rng.randint(2, 5)
    return Question(prompt=f"If $|A| = {n}$ and $|B| = {m}$, how many elements are in $A \\times B$?",
                    kind="number", answer=n * m, placeholder="count",
                    solution=f"$A \\times B$ is the set of ordered pairs $(a, b)$: ${n}$ choices for $a$ times ${m}$ for $b$, giving ${n * m}$.")


@quiz("sets")
def set_operation(rng: random.Random) -> Question:
    U = list(range(1, 11))
    A = sorted(rng.sample(U, rng.randint(3, 6)))
    B = sorted(rng.sample(U, rng.randint(3, 6)))
    ops = [
        ("A \\cup B", set(A) | set(B)), ("A \\cap B", set(A) & set(B)), ("A \\setminus B", set(A) - set(B)),
        ("B \\setminus A", set(B) - set(A)), ("A \\triangle B", set(A) ^ set(B)), ("\\overline{A \\cup B}", set(U) - (set(A) | set(B))),
    ]
    name, res = rng.choice(ops)
    fmt = lambda s: ", ".join(map(str, sorted(s)))  # noqa: E731
    return Question(
        prompt=(f"With universe $U = \\{{1, \\dots, 10\\}}$, $A = \\{{{fmt(A)}\\}}$ and $B = \\{{{fmt(B)}\\}}$, "
                f"how many elements are in ${name}$?"),
        kind="number", answer=len(res), placeholder="count",
        solution=f"${name} = \\{{{fmt(res)}\\}}$" + (" $= \\varnothing$" if not res else "") + f", which has {len(res)} element{'s' if len(res) != 1 else ''}.",
    )


# ---------------------------------------------------------------------------
# Proof techniques
# ---------------------------------------------------------------------------

def _is_prime(n: int) -> bool:
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True


@quiz("proof-techniques")
def smallest_counterexample(rng: random.Random) -> Question:
    while True:
        a, c = rng.choice([1, -1, 3, -3]), rng.choice([5, 7, 11, 13, 17, 23, 29, 41])
        if all(n * n + a * n + c > 1 for n in range(0, 60)):
            n = next(n for n in range(0, 200) if not _is_prime(n * n + a * n + c))
            if n >= 2:
                break
    v = n * n + a * n + c
    sign = "+" if a > 0 else "-"
    mag = "" if abs(a) == 1 else str(abs(a))
    d = next(d for d in range(2, v) if v % d == 0)
    return Question(
        prompt=(f"Claim: $n^2 {sign} {mag}n + {c}$ is prime for every integer $n \\ge 0$. "
                f"Find the smallest counterexample $n$."),
        kind="number", answer=n, placeholder="n",
        solution=(f"Test $n = 0, 1, 2, \\dots$: each gives a prime until $n = {n}$, where the value is ${v} = {d}\\times{v // d}$. "
                  f"One counterexample is enough to disprove a universal claim."),
    )


_NEGATIONS = [
    ("\\forall x\\; P(x)", "\\exists x\\; \\lnot P(x)", ["\\forall x\\; \\lnot P(x)", "\\exists x\\; P(x)", "\\lnot\\exists x\\; P(x)"]),
    ("\\exists x\\; P(x)", "\\forall x\\; \\lnot P(x)", ["\\exists x\\; \\lnot P(x)", "\\forall x\\; P(x)", "\\lnot\\forall x\\; \\lnot P(x)"]),
    ("\\forall x\\, \\exists y\\; x < y", "\\exists x\\, \\forall y\\; x \\ge y", ["\\exists x\\, \\exists y\\; x \\ge y", "\\forall x\\, \\forall y\\; x \\ge y", "\\exists y\\, \\forall x\\; x < y"]),
    ("\\forall n\\; (n \\text{ even} \\to n^2 \\text{ even})", "\\exists n\\; (n \\text{ even} \\land n^2 \\text{ odd})",
     ["\\forall n\\; (n \\text{ odd} \\to n^2 \\text{ odd})", "\\exists n\\; (n \\text{ odd} \\land n^2 \\text{ even})", "\\forall n\\; (n \\text{ even} \\to n^2 \\text{ odd})"]),
]


@quiz("proof-techniques")
def negate_quantifier(rng: random.Random) -> Question:
    stmt, good, bad = rng.choice(_NEGATIONS)
    opts = bad + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"Which statement is the negation of ${stmt}$?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=(f"Push $\\lnot$ inward: $\\forall$ becomes $\\exists$ (and vice versa), and the inside is negated. "
                  f"Negating $A \\to B$ gives $A \\land \\lnot B$. So $\\lnot\\left({stmt}\\right) \\equiv {good}$."),
    )


_TECHNIQUES = [
    ("$\\sqrt 2$ is irrational.", "Contradiction", "Assume $\\sqrt2 = a/b$ in lowest terms and derive that $a$ and $b$ are both even, a contradiction."),
    ("There are infinitely many primes.", "Contradiction", "Assume finitely many, multiply them all and add 1; the result has a prime factor not on the list."),
    ("If $n^2$ is odd then $n$ is odd.", "Contrapositive", "Prove instead: if $n$ is even then $n^2$ is even, since $(2k)^2 = 2(2k^2)$."),
    ("If $3n + 2$ is odd then $n$ is odd.", "Contrapositive", "If $n = 2k$ then $3n + 2 = 2(3k + 1)$ is even."),
    ("The sum of two odd integers is even.", "Direct proof", "$(2a + 1) + (2b + 1) = 2(a + b + 1)$."),
    ("$1 + 2 + \\cdots + n = n(n + 1)/2$ for all $n \\ge 1$.", "Induction", "A statement about every natural number $n$, where case $k+1$ builds on case $k$."),
    ("Every integer $n > 1$ has a prime factorisation.", "Induction", "Strong induction: $n$ is prime, or $n = ab$ with smaller factors that already have factorisations."),
    ("Every prime is odd.", "Counterexample", "$2$ is prime and even. One example disproves a universal claim."),
]


@quiz("proof-techniques")
def choose_technique(rng: random.Random) -> Question:
    stmt, good, why = rng.choice(_TECHNIQUES)
    opts = ["Direct proof", "Contrapositive", "Contradiction", "Induction", "Counterexample"]
    return Question(
        prompt=f"Which technique fits best? {stmt}",
        kind="choice", answer=opts.index(good), choices=opts,
        solution=f"**{good}.** {why}",
    )


# ---------------------------------------------------------------------------
# Induction
# ---------------------------------------------------------------------------

_SUMS = [
    ("\\sum_{{i=1}}^{{{n}}} i", lambda n: n * (n + 1) // 2, "\\frac{n(n+1)}{2}"),
    ("\\sum_{{i=1}}^{{{n}}} (2i - 1)", lambda n: n * n, "n^2"),
    ("\\sum_{{i=1}}^{{{n}}} i^2", lambda n: n * (n + 1) * (2 * n + 1) // 6, "\\frac{n(n+1)(2n+1)}{6}"),
    ("\\sum_{{i=0}}^{{{m}}} 2^i", lambda n: 2 ** n - 1, "2^n - 1"),
    ("\\sum_{{i=1}}^{{{n}}} i^3", lambda n: (n * (n + 1) // 2) ** 2, "\\left(\\frac{n(n+1)}{2}\\right)^2"),
]


@quiz("induction")
def closed_form(rng: random.Random) -> Question:
    tmpl, f, form = rng.choice(_SUMS)
    n = rng.randint(8, 20)
    lhs = tmpl.format(n=n, m=n - 1)
    general = tmpl.format(n="n", m="n-1")
    return Question(
        prompt=f"Using $\\displaystyle {general} = {form}$ (provable by induction), compute $\\displaystyle {lhs}$.",
        kind="number", answer=f(n), placeholder="value",
        solution=f"Substitute $n = {n}$ into ${form}$ to get ${f(n)}$. No need to add {n} terms by hand.",
    )


_STEPS = [
    ("$\\displaystyle\\sum_{i=1}^n i = \\frac{n(n+1)}{2}$",
     "$\\displaystyle\\sum_{i=1}^{k+1} i = \\frac{(k+1)(k+2)}{2}$",
     ["$\\displaystyle\\sum_{i=1}^{k} i = \\frac{k(k+1)}{2}$", "$\\displaystyle\\sum_{i=1}^{k+1} i = \\frac{k(k+1)}{2} + 1$", "$\\displaystyle\\frac{(k+1)(k+2)}{2} = \\frac{k(k+1)}{2}$"]),
    ("$2^n > n$ for all $n \\ge 1$", "$2^{k+1} > k + 1$", ["$2^k > k$", "$2^{k+1} > k$", "$2^k + 1 > k + 1$"]),
    ("$3 \\mid n^3 - n$ for all $n \\ge 1$", "$3 \\mid (k+1)^3 - (k+1)$", ["$3 \\mid k^3 - k$", "$3 \\mid k^3 - k + 1$", "$3 \\mid (k+1)^3$"]),
    ("$n! \\ge 2^{n-1}$ for all $n \\ge 1$", "$(k+1)! \\ge 2^{k}$", ["$k! \\ge 2^{k-1}$", "$(k+1)! \\ge 2^{k+1}$", "$k! \\ge 2^k$"]),
]


@quiz("induction")
def what_to_show(rng: random.Random) -> Question:
    claim, good, bad = rng.choice(_STEPS)
    opts = bad + [good]
    rng.shuffle(opts)
    return Question(
        prompt=f"Proving {claim} by induction. In the inductive step you assume $P(k)$. What must you then **prove**?",
        kind="choice", answer=opts.index(good), choices=opts,
        solution=(f"You must prove $P(k+1)$: the same statement with $n$ replaced by $k + 1$, which is {good}. "
                  f"The assumption $P(k)$ is what you use along the way; it isn't the goal."),
    )


@quiz("induction")
def recurrence_value(rng: random.Random) -> Question:
    kind = rng.choice(["linear", "double", "fib"])
    if kind == "linear":
        a0, d = rng.randint(1, 9), rng.randint(2, 7)
        n = rng.randint(6, 15)
        ans = a0 + d * n
        return Question(prompt=f"$a_0 = {a0}$ and $a_n = a_{{n-1}} + {d}$. Find $a_{{{n}}}$.", kind="number", answer=ans, placeholder="value",
                        solution=f"Each step adds ${d}$, so $a_n = {a0} + {d}n$ (prove by induction). Then $a_{{{n}}} = {a0} + {d}\\cdot{n} = {ans}$.")
    if kind == "double":
        c = rng.randint(1, 3)
        n = rng.randint(4, 10)
        # a_0 = 0, a_n = 2a_{n-1} + c  ->  a_n = c(2^n - 1)
        ans = c * (2 ** n - 1)
        return Question(prompt=f"$a_0 = 0$ and $a_n = 2a_{{n-1}} + {c}$. Find $a_{{{n}}}$.", kind="number", answer=ans, placeholder="value",
                        solution=(f"The first few terms are $0, {c}, {3 * c}, {7 * c}, \\dots$, suggesting $a_n = {c}(2^n - 1)$. "
                                  f"Induction confirms it: ${c}(2^k - 1)\\cdot 2 + {c} = {c}(2^{{k+1}} - 1)$. So $a_{{{n}}} = {ans}$."))
    n = rng.randint(8, 16)
    fib = [0, 1]
    while len(fib) <= n:
        fib.append(fib[-1] + fib[-2])
    return Question(prompt=f"$F_0 = 0$, $F_1 = 1$ and $F_n = F_{{n-1}} + F_{{n-2}}$. Find $F_{{{n}}}$.", kind="number", answer=fib[n], placeholder="value",
                    solution=f"Iterate: ${', '.join(map(str, fib[:n + 1]))}$. So $F_{{{n}}} = {fib[n]}$.")
