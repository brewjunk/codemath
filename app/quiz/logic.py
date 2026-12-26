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


# ---------------------------------------------------------------------------
# Boolean algebra & circuits
# ---------------------------------------------------------------------------

_BOOL_SIMPLIFY = [
    ("A + AB", "A", "absorption: $A + AB = A(1 + B) = A$"),
    ("A(A + B)", "A", "absorption: $A(A + B) = AA + AB = A + AB = A$"),
    ("A\\overline{B} + AB", "A", "factor: $A(\\overline B + B) = A\\cdot1 = A$"),
    ("\\overline{\\overline{A} + \\overline{B}}", "AB", "De Morgan: $\\overline{\\overline A + \\overline B} = \\overline{\\overline A}\\cdot\\overline{\\overline B} = AB$"),
    ("A + \\overline{A}B", "A + B", "$A + \\overline AB = (A + \\overline A)(A + B) = A + B$ (distributing $+$ over $\\cdot$)"),
    ("(A + B)(A + \\overline{B})", "A", "$= A + B\\overline B = A + 0 = A$"),
    ("AB + A\\overline{B} + \\overline{A}B", "A + B", "$AB + A\\overline B = A$, so it becomes $A + \\overline AB = A + B$"),
    ("\\overline{A\\overline{B}}", "\\overline{A} + B", "De Morgan: $\\overline{A\\overline B} = \\overline A + \\overline{\\overline B} = \\overline A + B$"),
]
_BOOL_OPTIONS = ["A", "B", "AB", "A + B", "\\overline{A} + B", "1"]


@quiz("boolean-algebra")
def bool_simplify(rng: random.Random) -> Question:
    expr, ans, why = rng.choice(_BOOL_SIMPLIFY)
    return Question(
        prompt=f"Simplify $F = {expr}$.",
        kind="choice", answer=_BOOL_OPTIONS.index(ans), choices=[f"${o}$" for o in _BOOL_OPTIONS],
        solution=f"Using {why}. Check with a truth table: both sides agree on all four rows.",
    )


@quiz("boolean-algebra")
def minterm_count(rng: random.Random) -> Question:
    n = rng.choice([3, 4])
    ms = sorted(rng.sample(range(2 ** n), rng.randint(3, 2 ** n - 3)))
    m = rng.choice(ms)
    names = "ABCD"[:n]
    bits = format(m, f"0{n}b")
    lit = "".join(v if b == "1" else f"\\overline{{{v}}}" for v, b in zip(names, bits))
    return Question(
        prompt=f"In a {n}-variable function with inputs ${', '.join(names)}$ ($A$ the most significant bit), which minterm number is the product ${lit}$?",
        kind="number", answer=m, placeholder="m",
        solution=f"Read each variable as 1 (plain) or 0 (barred): ${lit}$ is the input ${bits}_2 = {m}$, so it's $m_{{{m}}}$.",
    )


@quiz("boolean-algebra")
def kmap_group_literals(rng: random.Random) -> Question:
    n = rng.choice([3, 4])
    size = rng.choice([1, 2, 4, 8] if n == 4 else [1, 2, 4])
    k = size.bit_length() - 1
    return Question(
        prompt=f"In a {n}-variable Karnaugh map, a group of {size} cell{'s' if size > 1 else ''} gives a product term with how many literals?",
        kind="number", answer=n - k, placeholder="literals",
        solution=f"A group of $2^{{{k}}}$ cells eliminates ${k}$ variable{'s' if k != 1 else ''} (those that change across the group), leaving ${n} - {k} = {n - k}$.",
    )


# ---------------------------------------------------------------------------
# Predicate logic
# ---------------------------------------------------------------------------

_NEGATIONS = [
    ("\\forall x\\, (P(x) \\to Q(x))", "\\exists x\\, (P(x) \\land \\neg Q(x))",
     ["\\forall x\\, (P(x) \\to \\neg Q(x))", "\\exists x\\, (\\neg P(x) \\to \\neg Q(x))", "\\forall x\\, (\\neg P(x) \\land Q(x))"]),
    ("\\exists x\\, (P(x) \\land Q(x))", "\\forall x\\, (\\neg P(x) \\lor \\neg Q(x))",
     ["\\exists x\\, (\\neg P(x) \\land \\neg Q(x))", "\\forall x\\, (\\neg P(x) \\land \\neg Q(x))", "\\exists x\\, (P(x) \\to \\neg Q(x))"]),
    ("\\forall x\\, \\exists y\\; x < y", "\\exists x\\, \\forall y\\; x \\ge y",
     ["\\forall x\\, \\exists y\\; x \\ge y", "\\exists x\\, \\exists y\\; x \\ge y", "\\exists y\\, \\forall x\\; x < y"]),
    ("\\exists x\\, \\forall y\\; P(x, y)", "\\forall x\\, \\exists y\\; \\neg P(x, y)",
     ["\\exists x\\, \\forall y\\; \\neg P(x, y)", "\\forall y\\, \\exists x\\; \\neg P(x, y)", "\\forall x\\, \\forall y\\; \\neg P(x, y)"]),
    ("\\forall \\varepsilon > 0\\, \\exists \\delta > 0\\; R(\\varepsilon, \\delta)", "\\exists \\varepsilon > 0\\, \\forall \\delta > 0\\; \\neg R(\\varepsilon, \\delta)",
     ["\\forall \\varepsilon > 0\\, \\exists \\delta > 0\\; \\neg R(\\varepsilon, \\delta)", "\\exists \\varepsilon \\le 0\\, \\forall \\delta \\le 0\\; \\neg R(\\varepsilon, \\delta)", "\\exists \\delta > 0\\, \\forall \\varepsilon > 0\\; \\neg R(\\varepsilon, \\delta)"]),
]


@quiz("predicate-logic")
def negate_predicate(rng: random.Random) -> Question:
    stmt, right, wrong = rng.choice(_NEGATIONS)
    opts = [right] + wrong
    rng.shuffle(opts)
    return Question(
        prompt=f"Which is the negation of ${stmt}$?",
        kind="choice", answer=opts.index(right), choices=[f"${o}$" for o in opts],
        solution=(f"Push $\\neg$ inwards: each $\\forall$ becomes $\\exists$ and vice versa (keeping their order and domains), "
                  f"then negate the body. $\\neg(P \\to Q) \\equiv P \\land \\neg Q$. The result is ${right}$."),
    )


_DOMAINS = [
    ("\\forall x \\in \\mathbb Z\\; \\exists y \\in \\mathbb Z\\; x + y = 0", True, "take $y = -x$"),
    ("\\exists y \\in \\mathbb Z\\; \\forall x \\in \\mathbb Z\\; x + y = 0", False, "no single $y$ works for every $x$: $y = -x$ depends on $x$"),
    ("\\forall x \\in \\mathbb N\\; \\exists y \\in \\mathbb N\\; y > x", True, "take $y = x + 1$"),
    ("\\exists y \\in \\mathbb N\\; \\forall x \\in \\mathbb N\\; y > x", False, "there is no largest natural number: $x = y$ fails"),
    ("\\exists x \\in \\mathbb N\\; \\forall y \\in \\mathbb N\\; x \\le y", True, "$x = 0$ (or 1) is the least element"),
    ("\\forall x \\in \\mathbb R\\; \\exists y \\in \\mathbb R\\; y^2 = x", False, "$x = -1$ has no real square root"),
    ("\\forall x \\in \\mathbb R\\; \\exists y \\in \\mathbb R\\; y^3 = x", True, "every real number has a real cube root"),
    ("\\exists x \\in \\mathbb R\\; \\forall y \\in \\mathbb R\\; xy = 0", True, "$x = 0$"),
    ("\\forall x \\in \\mathbb Q\\; \\forall y \\in \\mathbb Q\\; (x < y \\to \\exists z \\in \\mathbb Q\\; x < z < y)", True, "take $z = \\frac{x+y}{2}$ (density)"),
    ("\\forall x \\in \\mathbb Z\\; \\forall y \\in \\mathbb Z\\; (x < y \\to \\exists z \\in \\mathbb Z\\; x < z < y)", False, "$x = 0$, $y = 1$: no integer lies strictly between"),
]


@quiz("predicate-logic")
def true_or_false(rng: random.Random) -> Question:
    s, val, why = rng.choice(_DOMAINS)
    return Question(
        prompt=f"True or false? ${s}$",
        kind="choice", answer=0 if val else 1, choices=["True", "False"],
        solution=f"**{'True' if val else 'False'}**: {why}.",
    )


_TRANSLATE = [
    ("Every student passed some exam.", "\\forall s\\, \\exists e\\; \\text{Passed}(s, e)",
     ["\\exists e\\, \\forall s\\; \\text{Passed}(s, e)", "\\forall s\\, \\forall e\\; \\text{Passed}(s, e)", "\\exists s\\, \\exists e\\; \\text{Passed}(s, e)"]),
    ("There is an exam every student passed.", "\\exists e\\, \\forall s\\; \\text{Passed}(s, e)",
     ["\\forall s\\, \\exists e\\; \\text{Passed}(s, e)", "\\forall e\\, \\exists s\\; \\text{Passed}(s, e)", "\\exists s\\, \\forall e\\; \\text{Passed}(s, e)"]),
    ("No student passed every exam.", "\\neg\\exists s\\, \\forall e\\; \\text{Passed}(s, e)",
     ["\\forall s\\, \\neg\\forall e\\; \\neg\\text{Passed}(s, e)", "\\exists s\\, \\forall e\\; \\neg\\text{Passed}(s, e)", "\\neg\\forall s\\, \\exists e\\; \\text{Passed}(s, e)"]),
    ("Some exam was failed by every student.", "\\exists e\\, \\forall s\\; \\neg\\text{Passed}(s, e)",
     ["\\forall s\\, \\exists e\\; \\neg\\text{Passed}(s, e)", "\\neg\\exists e\\, \\forall s\\; \\text{Passed}(s, e)", "\\exists e\\, \\exists s\\; \\neg\\text{Passed}(s, e)"]),
]


@quiz("predicate-logic")
def translate(rng: random.Random) -> Question:
    eng, right, wrong = rng.choice(_TRANSLATE)
    opts = [right] + wrong
    rng.shuffle(opts)
    return Question(
        prompt=f"Which formula says: “{eng}”",
        kind="choice", answer=opts.index(right), choices=[f"${o}$" for o in opts],
        solution=f"${right}$. Read the quantifiers left to right: the order matters, since $\\forall s\\,\\exists e$ lets the exam depend on the student, but $\\exists e\\,\\forall s$ does not.",
    )


# ---------------------------------------------------------------------------
# Countability & infinity
# ---------------------------------------------------------------------------

_COUNTABLE = [
    ("\\mathbb Z", True, "list them as $0, 1, -1, 2, -2, \\dots$"),
    ("\\mathbb Q", True, "zig-zag through the grid of fractions $p/q$, skipping repeats"),
    ("\\mathbb R", False, "Cantor's diagonal argument"),
    ("\\mathbb N \\times \\mathbb N", True, "enumerate the anti-diagonals (Cantor's pairing function)"),
    ("\\text{the set of all finite binary strings}", True, "list by length, then alphabetically: $\\varepsilon, 0, 1, 00, 01, \\dots$"),
    ("\\text{the set of all infinite binary sequences}", False, "the diagonal argument directly"),
    ("\\mathcal P(\\mathbb N)", False, "Cantor's theorem: $\\lvert\\mathcal P(S)\\rvert > \\lvert S\\rvert$, since subsets ↔ infinite binary sequences"),
    ("\\text{the set of all Python programs}", True, "each is a finite string over a finite alphabet"),
    ("[0, 1]", False, "it has the same size as $\\mathbb R$ (both are uncountable)"),
    ("\\text{the set of primes}", True, "any infinite subset of $\\mathbb N$ is countable"),
    ("\\text{the set of functions } \\mathbb N \\to \\{0, 1\\}", False, "these are the infinite binary sequences, so the diagonal argument applies"),
    ("\\text{the algebraic numbers (roots of integer polynomials)}", True, "countably many polynomials, each with finitely many roots"),
]


@quiz("countability")
def countable_or_not(rng: random.Random) -> Question:
    s, c, why = rng.choice(_COUNTABLE)
    return Question(
        prompt=f"Is ${s}$ countable or uncountable?",
        kind="choice", answer=0 if c else 1, choices=["Countable", "Uncountable"],
        solution=f"**{'Countable' if c else 'Uncountable'}**: {why}.",
    )


@quiz("countability")
def pairing_function(rng: random.Random) -> Question:
    i, j = rng.randint(0, 6), rng.randint(0, 6)
    v = (i + j) * (i + j + 1) // 2 + j
    return Question(
        prompt=f"Cantor's pairing function is $\\langle i, j\\rangle = \\frac{{(i + j)(i + j + 1)}}{{2}} + j$ (for $i, j \\ge 0$). Compute $\\langle {i}, {j}\\rangle$.",
        kind="number", answer=v, placeholder="⟨i, j⟩",
        solution=f"$i + j = {i + j}$, so $\\langle {i}, {j}\\rangle = \\frac{{{i + j}\\cdot{i + j + 1}}}{{2}} + {j} = {(i + j) * (i + j + 1) // 2} + {j} = {v}$. Every pair gets a unique natural number.",
    )


@quiz("countability")
def bijection_check(rng: random.Random) -> Question:
    cases = [
        ("f: \\mathbb N \\to 2\\mathbb N,\\; f(n) = 2n", 0, "it's one-to-one and hits every even number, so $\\lvert\\mathbb N\\rvert = \\lvert\\text{evens}\\rvert$"),
        ("f: \\mathbb Z \\to \\mathbb Z,\\; f(n) = n^2", 3, "$f(1) = f(-1)$, and nothing maps to $2$"),
        ("f: \\mathbb N \\to \\mathbb N,\\; f(n) = n + 1", 1, "it's injective, but nothing maps to $0$"),
        ("f: \\mathbb Z \\to \\mathbb N,\\; f(n) = \\lvert n\\rvert", 2, "it's onto, but $f(1) = f(-1)$"),
        ("f: \\mathbb R \\to (0, \\infty),\\; f(x) = e^x", 0, "$\\ln$ is its inverse"),
        ("f: (0, 1) \\to \\mathbb R,\\; f(x) = \\tan\\big(\\pi(x - \\tfrac12)\\big)", 0, "$\\tan$ is a bijection from $(-\\tfrac\\pi2, \\tfrac\\pi2)$ to $\\mathbb R$, so $(0, 1)$ is as big as $\\mathbb R$"),
    ]
    s, a, why = rng.choice(cases)
    return Question(
        prompt=f"Classify ${s}$.",
        kind="choice", answer=a, choices=["Bijection", "Injective only", "Surjective only", "Neither"],
        solution=f"{['A bijection', 'Injective only', 'Surjective only', 'Neither'][a]}: {why}.",
    )


# ---------------------------------------------------------------- extra question types for the core topics

_TAUT = [
    ("p \\lor \\lnot p", "tautology"), ("p \\land \\lnot p", "contradiction"), ("p \\to p", "tautology"),
    ("(p \\to q) \\lor (q \\to p)", "tautology"), ("p \\to q", "contingent"), ("(p \\land q) \\to p", "tautology"),
    ("\\lnot(p \\to q) \\land q", "contradiction"), ("(p \\to q) \\leftrightarrow (\\lnot q \\to \\lnot p)", "tautology"),
    ("(p \\lor q) \\to p", "contingent"), ("(p \\leftrightarrow q) \\land (p \\leftrightarrow \\lnot q)", "contradiction"),
    ("p \\to (q \\to p)", "tautology"), ("(p \\to q) \\to (q \\to p)", "contingent"),
]


@quiz("propositional-logic")
def tautology_check(rng: random.Random) -> Question:
    f, kind = rng.choice(_TAUT)
    opts = ["tautology", "contradiction", "contingent"]
    why = {"tautology": "true in every row of its truth table", "contradiction": "false in every row",
           "contingent": "true in some rows and false in others"}
    return Question(
        prompt=f"Is ${f}$ a tautology, a contradiction, or contingent (neither)?",
        kind="choice", choices=opts, answer=opts.index(kind),
        solution=f"Build the truth table over $p$ and $q$: the formula is {why[kind]}, so it is **{kind}**.",
    )


@quiz("sets")
def constrained_subsets(rng: random.Random) -> Question:
    n = rng.randint(4, 8)
    ins, outs = rng.randint(0, 2), rng.randint(0, 2)
    while ins + outs == 0 or ins + outs > n - 1:
        ins, outs = rng.randint(0, 2), rng.randint(0, 2)
    must = list(range(1, ins + 1))
    never = list(range(ins + 1, ins + outs + 1))
    ans = 2 ** (n - ins - outs)
    parts = []
    if must:
        parts.append("contain " + " and ".join(f"${m}$" for m in must))
    if never:
        parts.append("contain neither " + " nor ".join(f"${m}$" for m in never) if len(never) > 1 else f"don't contain ${never[0]}$")
    return Question(
        prompt=f"How many subsets of $\\{{1, 2, \\dots, {n}\\}}$ " + " but ".join(parts) + "?",
        kind="number", answer=ans, placeholder="count",
        solution=(f"The ${ins + outs}$ constrained elements are decided. Each of the other ${n - ins - outs}$ is independently in or out, "
                  f"so there are $2^{{{n - ins - outs}}} = {ans}$ subsets."),
    )


_IMPLICATIONS = [
    ("it rains", "the ground is wet"), ("$n$ is divisible by 4", "$n$ is even"), ("a graph is a tree", "it is connected"),
    ("$x > 3$", "$x^2 > 9$"), ("the code compiles", "the tests run"), ("a matrix is invertible", "its determinant is nonzero"),
]


@quiz("proof-techniques")
def contrapositive(rng: random.Random) -> Question:
    p, q = rng.choice(_IMPLICATIONS)
    neg = lambda s: "not (" + s + ")"
    forms = {
        "contrapositive": f"If {neg(q)}, then {neg(p)}.",
        "converse": f"If {q}, then {p}.",
        "inverse": f"If {neg(p)}, then {neg(q)}.",
        "negation": f"{p.capitalize() if not p.startswith('$') else p} and {neg(q)}.",
    }
    keys = list(forms)
    rng.shuffle(keys)
    return Question(
        prompt=f"Which statement is **logically equivalent** to: *If {p}, then {q}*?",
        kind="choice", choices=[forms[k] for k in keys], answer=keys.index("contrapositive"),
        solution=("The **contrapositive** $\\lnot q \\to \\lnot p$ is always equivalent to $p \\to q$. That's why proof by contrapositive works. "
                  "The converse $q \\to p$ and the inverse $\\lnot p \\to \\lnot q$ are equivalent to each other but not to the original, "
                  "and $p \\land \\lnot q$ is its negation."),
    )


_INEQ = [
    ("2^n > n^2", lambda n: 2 ** n > n * n), ("2^n > n^3", lambda n: 2 ** n > n ** 3), ("n! > 2^n", lambda n: _fact(n) > 2 ** n),
    ("3^n > n^3", lambda n: 3 ** n > n ** 3), ("2^n > 2n + 1", lambda n: 2 ** n > 2 * n + 1), ("n! > 3^n", lambda n: _fact(n) > 3 ** n),
    ("n^2 > 5n + 10", lambda n: n * n > 5 * n + 10),
]


def _fact(n: int) -> int:
    out = 1
    for k in range(2, n + 1):
        out *= k
    return out


@quiz("induction")
def base_case(rng: random.Random) -> Question:
    tex, f = rng.choice(_INEQ)
    n0 = next(n for n in range(1, 60) if all(f(m) for m in range(n, 80)))
    return Question(
        prompt=f"What is the smallest positive integer $n_0$ such that ${tex}$ holds for **every** $n \\ge n_0$?",
        kind="number", answer=n0, placeholder="n₀",
        solution=(f"Check small cases: it fails at $n = {n0 - 1}$" + (f" and holds from $n = {n0}$ on." if n0 > 1 else ".")
                  + f" An induction proof would use base case $n_0 = {n0}$ and show that if it holds for $n$, it holds for $n + 1$. "
                  "Choosing the base case is part of the proof: the inductive step often only works for large enough $n$."),
    )


# ---------------------------------------------------------------- structural induction & invariants

@quiz("structural-induction")
def full_tree_leaves(rng: random.Random) -> Question:
    ask_leaves = rng.random() < 0.5
    k = rng.randint(4, 60)
    if ask_leaves:
        return Question(
            prompt=f"A full binary tree (every node has $0$ or $2$ children) has ${k}$ internal nodes. How many leaves does it have?",
            kind="number", answer=k + 1, placeholder="a whole number",
            solution=f"By structural induction, $L = I + 1$ for every full binary tree, so $L = {k} + 1 = {k + 1}$.",
        )
    return Question(
        prompt=f"A knockout tournament has ${k}$ players (byes allowed). How many matches are played to find a winner?",
        kind="number", answer=k - 1, placeholder="a whole number",
        solution=(f"The bracket is a full binary tree with the ${k}$ players as leaves and one internal node per match. "
                  f"$L = I + 1$ gives $I = {k} - 1 = {k - 1}$. (Or: each match knocks out one player, and all but one must go.)"),
    )


@quiz("structural-induction")
def tree_height_bound(rng: random.Random) -> Question:
    n = rng.choice([5, 9, 17, 33, 100, 1000, 64, 12, 3000])
    hmin = (n - 1).bit_length()
    return Question(
        prompt=f"A binary tree has ${n}$ leaves. What is the smallest possible height (the number of edges on its longest root-to-leaf path)?",
        kind="number", answer=hmin, placeholder="a whole number",
        solution=(f"Structural induction shows a binary tree of height $h$ has at most $2^h$ leaves. So $2^h \\ge {n}$, giving "
                  f"$h \\ge \\lceil\\log_2 {n}\\rceil = {hmin}$, and a balanced tree achieves it."),
    )


@quiz("structural-induction")
def recursive_length(rng: random.Random) -> Question:
    xs = [rng.randint(1, 9) for _ in range(rng.randint(2, 4))]
    ys = [rng.randint(1, 9) for _ in range(rng.randint(1, 4))]
    which = rng.choice(["sum", "len_rev"])
    if which == "sum":
        val = sum(xs) + sum(ys)
        return Question(
            prompt=(f"$\\text{{sum}}([\\,]) = 0$ and $\\text{{sum}}(x : xs) = x + \\text{{sum}}(xs)$. One proves by structural induction on $xs$ that "
                    f"$\\text{{sum}}(xs \\mathbin{{+\\!\\!+}} ys) = \\text{{sum}}(xs) + \\text{{sum}}(ys)$. What is $\\text{{sum}}({xs} \\mathbin{{+\\!\\!+}} {ys})$?"),
            kind="number", answer=val, placeholder="a number",
            solution=(f"$\\text{{sum}}({xs}) = {sum(xs)}$ and $\\text{{sum}}({ys}) = {sum(ys)}$, so the total is ${val}$. "
                      "The proof inducts on the first list: the base case is $\\text{sum}([\\,] \\mathbin{+\\!\\!+} ys) = \\text{sum}(ys) = 0 + \\text{sum}(ys)$, "
                      "and the step uses $(x : xs) \\mathbin{+\\!\\!+} ys = x : (xs \\mathbin{+\\!\\!+} ys)$."),
        )
    n = len(xs) + len(ys)
    return Question(
        prompt=(f"With $\\text{{len}}([\\,]) = 0$ and $\\text{{len}}(x : xs) = 1 + \\text{{len}}(xs)$, how many times is the second equation used to evaluate "
                f"$\\text{{len}}({xs + ys})$?"),
        kind="number", answer=n, placeholder="a whole number",
        solution=f"Once per element, each peeling one item off the front, then the base case once: ${n}$ uses, giving $\\text{{len}} = {n}$.",
    )


_LOOPS = [   # code, invariant, variant, wrong invariants, wrong variants
    ("s = 0; i = 0\nwhile i < n:\n    s += a[i]; i += 1", "$s = a[0] + \\dots + a[i-1]$", "$n - i$",
     ["$s = a[0] + \\dots + a[i]$", "$s \\le n$", "$i = n$"], ["$i$", "$n + i$", "$s$"]),
    ("r = 1; e = n\nwhile e > 0:\n    r *= x; e -= 1", "$r = x^{n - e}$", "$e$",
     ["$r = x^{e}$", "$r = x^{n}$", "$r = x^{n + e}$"], ["$r$", "$n - e$", "$n$"]),
    ("m = a[0]; i = 1\nwhile i < n:\n    m = max(m, a[i]); i += 1", "$m = \\max(a[0], \\dots, a[i-1])$", "$n - i$",
     ["$m = a[i]$", "$m = \\max(a[0], \\dots, a[n-1])$", "$m = a[0]$"], ["$i$", "$m$", "$n$"]),
    ("q = 0; r = a     # a >= 0, b >= 1\nwhile r >= b:\n    r -= b; q += 1", "$a = qb + r$ and $r \\ge 0$", "$r$",
     ["$r < b$", "$q = a / b$", "$r = a - b$"], ["$q$", "$b$", "$a - r$"]),
]


@quiz("structural-induction")
def pick_invariant(rng: random.Random) -> Question:
    code, inv, _var, wrong, _wv = rng.choice(_LOOPS)
    opts = wrong + [inv]
    rng.shuffle(opts)
    return Question(
        prompt=f"Which statement is a loop invariant (true before every iteration) that proves this loop correct?\n\n```python\n{code}\n```",
        kind="choice", answer=opts.index(inv), choices=opts,
        solution=(f"{inv} holds initially and each iteration preserves it. At exit, combined with the negated loop condition, it gives the result. "
                  "The other options either fail at the start, fail after a step, or are true but too weak to prove anything."),
    )


@quiz("structural-induction")
def pick_variant(rng: random.Random) -> Question:
    code, _inv, var, _wrong, wv = rng.choice(_LOOPS)
    opts = [var] + list(wv)
    rng.shuffle(opts)
    return Question(
        prompt=f"Which quantity is a variant proving this loop terminates (a natural number that strictly decreases each iteration)?\n\n```python\n{code}\n```",
        kind="choice", answer=opts.index(var), choices=opts,
        solution=(f"{var} is never negative while the loop runs and drops by at least $1$ each iteration, so the loop can run only finitely often. "
                  "Each of the others increases, stays the same, or isn't guaranteed to fall."),
    )


@quiz("structural-induction")
def euclid_steps(rng: random.Random) -> Question:
    a, b = rng.choice([(252, 105), (89, 55), (120, 84), (1071, 462), (100, 36), (81, 57), (144, 89), (210, 45)])
    x, y, steps, rows = a, b, 0, []
    while y:
        rows.append(f"({x}, {y})")
        x, y = y, x % y
        steps += 1
    rows.append(f"({x}, 0)")
    return Question(
        prompt=f"How many iterations does `while b != 0: a, b = b, a % b` run, starting from $a = {a}$, $b = {b}$?",
        kind="number", answer=steps, placeholder="a whole number",
        solution=("The pairs $(a, b)$ go " + " → ".join(rows) +
                  f": ${steps}$ iterations. The variant $b$ strictly decreases each time, and the invariant gives $\\gcd({a}, {b}) = {x}$."),
    )


# ---------------------------------------------------------------- Russell's paradox, Cantor–Schröder–Bernstein

@quiz("sets")
def russell_paradox(rng: random.Random) -> Question:
    opts = [
        ("$R = \\{x : x \\notin x\\}$ is not a set", True),
        ("$R = \\{x : x \\notin x\\}$ exists and is empty", False),
        ("$R = \\{x : x \\notin x\\}$ exists and contains itself", False),
        ("Every property $P$ defines a set $\\{x : P(x)\\}$", False),
        ("$\\{x \\in A : x \\notin x\\}$ can't exist for any set $A$", False),
    ]
    pick = opts[0]
    choices = [pick] + rng.sample(opts[1:], 3)
    rng.shuffle(choices)
    return Question(
        prompt="Which statement about Russell's paradox is true?",
        kind="choice", answer=choices.index(pick), choices=[c[0] for c in choices],
        solution=("If $R \\in R$, then $R$ fails its own rule, so $R \\notin R$; if $R \\notin R$, it passes the rule, so $R \\in R$. So no such set exists, "
                  "and not every property defines a set. Restricting to a set you already have is safe: $\\{x \\in A : x \\notin x\\}$ is just a subset of $A$."),
    )


_CSB = [   # (A, B, injection A->B, injection B->A)
    ("$(0, 1)$", "$[0, 1]$", "$x \\mapsto x$", "$x \\mapsto \\frac{x + 1}{3}$"),
    ("$\\mathbb N$", "$\\mathbb Z$", "$n \\mapsto n$", "$z \\mapsto 3^z$ for $z \\ge 0$, $z \\mapsto 2^{-z}$ for $z < 0$"),
    ("$\\mathbb N$", "$\\mathbb N \\times \\mathbb N$", "$n \\mapsto (n, 0)$", "$(a, b) \\mapsto 2^a 3^b$"),
    ("$[0, 1]$", "$[0, 2]$", "$x \\mapsto x$", "$x \\mapsto x/2$"),
]


@quiz("countability")
def schroeder_bernstein(rng: random.Random) -> Question:
    A, B, f, g = rng.choice(_CSB)
    opts = [f"$\\lvert {A[1:-1]}\\rvert = \\lvert {B[1:-1]}\\rvert$",
            f"$\\lvert {A[1:-1]}\\rvert < \\lvert {B[1:-1]}\\rvert$",
            "Nothing: you need an explicit bijection",
            f"$\\lvert {B[1:-1]}\\rvert < \\lvert {A[1:-1]}\\rvert$"]
    order = rng.sample(range(4), 4)
    return Question(
        prompt=f"{f} is an injection from {A} to {B}, and {g} is an injection from {B} to {A}. What can you conclude?",
        kind="choice", answer=order.index(0), choices=[opts[i] for i in order],
        solution=(f"By the Cantor–Schröder–Bernstein theorem, injections both ways guarantee a bijection, so {opts[0]}. "
                  "You don't have to find the bijection yourself."),
    )
