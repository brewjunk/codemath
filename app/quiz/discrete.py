from __future__ import annotations

import math
import random
from collections import Counter
from fractions import Fraction as F
from math import comb, factorial, perm

from . import Question, quiz

_SEP = ",\\ "


def _ftex(x: F) -> str:
    x = F(x)
    if x.denominator == 1:
        return str(x.numerator)
    sign = "-" if x < 0 else ""
    return f"{sign}\\tfrac{{{abs(x.numerator)}}}{{{x.denominator}}}"


# ---------------------------------------------------------------------------
# Relations & functions
# ---------------------------------------------------------------------------

@quiz("relations-functions")
def count_functions(rng: random.Random) -> Question:
    a, b = rng.randint(2, 5), rng.randint(2, 6)
    kind = rng.choice(["all", "injective"] if a <= b else ["all"])
    if kind == "all":
        return Question(prompt=f"How many functions are there from a set with {a} elements to a set with {b} elements?",
                        kind="number", answer=b ** a, placeholder="count",
                        solution=f"Each of the {a} inputs independently picks one of {b} outputs: ${b}^{{{a}}} = {b ** a}$.")
    chain = " \\cdot ".join(str(b - i) for i in range(a))
    return Question(prompt=f"How many **injective** functions are there from a {a}-element set to a {b}-element set?",
                    kind="number", answer=perm(b, a), placeholder="count",
                    solution=(f"The first input has {b} choices, the next {b - 1} (it can't reuse the first output), and so on: "
                              f"${chain} = {perm(b, a)}$."))


@quiz("relations-functions")
def equivalence_classes(rng: random.Random) -> Question:
    m = rng.randint(3, 6)
    n = rng.randint(2 * m, 4 * m)
    ask = rng.choice(["count", "size"])
    if ask == "count":
        return Question(prompt=(f"On $\\{{1, 2, \\dots, {n}\\}}$ define $a \\sim b$ iff $a \\equiv b \\pmod{{{m}}}$. "
                                f"How many equivalence classes are there?"),
                        kind="number", answer=m, placeholder="classes",
                        solution=f"One class per remainder $0, 1, \\dots, {m - 1}$, and each remainder occurs because ${n} \\ge {m}$: so ${m}$ classes.")
    x = rng.randint(1, n)
    cls = [y for y in range(1, n + 1) if (y - x) % m == 0]
    return Question(prompt=(f"On $\\{{1, 2, \\dots, {n}\\}}$ define $a \\sim b$ iff $a \\equiv b \\pmod{{{m}}}$. "
                            f"How many elements are in the class $[{x}]$?"),
                    kind="number", answer=len(cls), placeholder="size",
                    solution=f"$[{x}] = \\{{{', '.join(map(str, cls))}\\}}$: the numbers leaving remainder ${x % m}$, so {len(cls)} elements.")


_FUNS = [
    ("f: \\mathbb Z \\to \\mathbb Z,\\; f(x) = 2x", "Injective only", "Different inputs give different outputs, but odd numbers are never hit."),
    ("f: \\mathbb Z \\to \\mathbb Z,\\; f(x) = x + 5", "Bijective", "Inverse $f^{-1}(y) = y - 5$."),
    ("f: \\mathbb R \\to \\mathbb R,\\; f(x) = x^2", "Neither", "$f(-1) = f(1)$, and negatives are never hit."),
    ("f: \\mathbb R \\to [0, \\infty),\\; f(x) = x^2", "Surjective only", "Every $y \\ge 0$ is $(\\sqrt y)^2$, but $f(-1) = f(1)$."),
    ("f: [0, \\infty) \\to [0, \\infty),\\; f(x) = x^2", "Bijective", "Restricting the domain removes the collision; the inverse is $\\sqrt y$."),
    ("f: \\mathbb Z \\to \\mathbb Z,\\; f(x) = \\lfloor x/2 \\rfloor", "Surjective only", "Every $y$ is $f(2y)$, but $f(0) = f(1) = 0$."),
    ("f: \\mathbb R \\to \\mathbb R,\\; f(x) = x^3", "Bijective", "Strictly increasing and unbounded both ways; inverse $\\sqrt[3]y$."),
    ("f: \\mathbb R \\to \\mathbb R,\\; f(x) = e^x", "Injective only", "Strictly increasing, but its range is only $(0, \\infty)$."),
]


@quiz("relations-functions")
def classify_function(rng: random.Random) -> Question:
    f, good, why = rng.choice(_FUNS)
    opts = ["Injective only", "Surjective only", "Bijective", "Neither"]
    return Question(prompt=f"Classify ${f}$.", kind="choice", answer=opts.index(good), choices=opts,
                    solution=f"**{good}.** {why} Note that the codomain matters as much as the formula.")


# ---------------------------------------------------------------------------
# Counting
# ---------------------------------------------------------------------------

@quiz("counting")
def perm_or_comb(rng: random.Random) -> Question:
    n = rng.randint(6, 12)
    r = rng.randint(2, 4)
    kind = rng.choice(["committee", "podium", "pin", "handshake"])
    if kind == "committee":
        return Question(prompt=f"In how many ways can a committee of {r} be chosen from {n} people?", kind="number", answer=comb(n, r), placeholder="ways",
                        solution=f"Order doesn't matter and there's no repetition: $\\binom{{{n}}}{{{r}}} = {comb(n, r)}$.")
    if kind == "podium":
        return Question(prompt=f"{n} runners race. How many ways can the top {r} places (1st, 2nd, …) be filled?", kind="number", answer=perm(n, r), placeholder="ways",
                        solution=f"Order matters, no repetition: $P({n}, {r}) = \\frac{{{n}!}}{{{n - r}!}} = {perm(n, r)}$.")
    if kind == "pin":
        d = rng.choice([4, 5, 6])
        return Question(prompt=f"How many {d}-digit PINs are there using digits 0–9 (repeats allowed)?", kind="number", answer=10 ** d, placeholder="count",
                        solution=f"Each of the {d} positions has 10 choices: $10^{{{d}}} = {10 ** d}$.")
    return Question(prompt=f"At a party of {n} people, everyone shakes hands with everyone else once. How many handshakes?", kind="number", answer=comb(n, 2), placeholder="count",
                    solution=f"Each handshake is an unordered pair: $\\binom{{{n}}}{{2}} = \\frac{{{n}\\cdot{n - 1}}}{{2}} = {comb(n, 2)}$.")


_WORDS = ["LEVEL", "BANANA", "PEPPER", "LETTER", "COFFEE", "MISSISSIPPI", "STATS", "GOOGLE", "ABACUS", "SUCCESS", "BOOKKEEPER"]


@quiz("counting")
def anagrams(rng: random.Random) -> Question:
    w = rng.choice(_WORDS)
    cnt = Counter(w)
    total = factorial(len(w))
    for v in cnt.values():
        total //= factorial(v)
    reps = [f"{k}\\times{v}" for k, v in sorted(cnt.items()) if v > 1]
    den = "\\cdot".join(f"{v}!" for k, v in sorted(cnt.items()) if v > 1)
    return Question(prompt=f"How many distinct arrangements are there of the letters of **{w}**?", kind="number", answer=total, placeholder="count",
                    solution=(f"{len(w)} letters with repeats ({', '.join(f'${r}$' for r in reps)}). Divide out the swaps of identical letters: "
                              f"$\\frac{{{len(w)}!}}{{{den}}} = {total}$."))


@quiz("counting")
def stars_and_bars(rng: random.Random) -> Question:
    n, k = rng.randint(5, 12), rng.randint(2, 4)
    kind = rng.choice(["nonneg", "positive"])
    if kind == "nonneg":
        ans = comb(n + k - 1, k - 1)
        return Question(prompt=f"How many ways can {n} identical sweets be shared among {k} children (some may get none)?", kind="number", answer=ans, placeholder="ways",
                        solution=f"Stars and bars: {n} stars and {k - 1} bars in a row, giving $\\binom{{{n} + {k - 1}}}{{{k - 1}}} = {ans}$.")
    ans = comb(n - 1, k - 1)
    return Question(prompt=f"How many ways can {n} identical sweets be shared among {k} children if each gets at least one?", kind="number", answer=ans, placeholder="ways",
                    solution=f"Give each child one first, leaving {n - k} to share freely: $\\binom{{{n - k} + {k - 1}}}{{{k - 1}}} = \\binom{{{n - 1}}}{{{k - 1}}} = {ans}$.")


# ---------------------------------------------------------------------------
# Graph theory
# ---------------------------------------------------------------------------

def _graphical_degrees(rng: random.Random):
    """Degree sequence of a random simple graph."""
    while True:
        n = rng.randint(5, 8)
        edges = {tuple(sorted(rng.sample(range(n), 2))) for _ in range(rng.randint(n, 2 * n))}
        deg = [0] * n
        for a, b in edges:
            deg[a] += 1
            deg[b] += 1
        if all(deg):
            return sorted(deg, reverse=True), edges, n


@quiz("graph-theory")
def handshake(rng: random.Random) -> Question:
    deg, edges, n = _graphical_degrees(rng)
    return Question(prompt=f"A graph has degree sequence $({', '.join(map(str, deg))})$. How many edges does it have?",
                    kind="number", answer=len(edges), placeholder="edges",
                    solution=f"Handshake lemma: every edge adds 2 to the degree total. $\\sum \\deg = {sum(deg)}$, so $|E| = {sum(deg)}/2 = {len(edges)}$.")


@quiz("graph-theory")
def euler_from_degrees(rng: random.Random) -> Question:
    target = rng.choice([0, 2, 4])
    while True:
        deg, edges, n = _graphical_degrees(rng)
        odd = sum(d % 2 for d in deg)
        # connected?
        adj = {i: set() for i in range(n)}
        for a, b in edges:
            adj[a].add(b)
            adj[b].add(a)
        seen, stack = {0}, [0]
        while stack:
            for v in adj[stack.pop()]:
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
        if len(seen) == n and (odd == target or (target == 4 and odd >= 4)):
            break
    opts = ["An Euler circuit", "An Euler path but no circuit", "Neither"]
    ans = 0 if odd == 0 else 1 if odd == 2 else 2
    return Question(prompt=f"A **connected** graph has degree sequence $({', '.join(map(str, deg))})$. What does it have?",
                    kind="choice", answer=ans, choices=opts,
                    solution=(f"Count the odd degrees: {odd}. Euler's theorem says 0 odd vertices gives a circuit, exactly 2 gives a path "
                              f"(starting and ending at the odd vertices), and more than 2 gives neither. So: **{opts[ans]}**."))


@quiz("graph-theory")
def special_graphs(rng: random.Random) -> Question:
    kind = rng.choice(["Kn_edges", "tree_edges", "chi_cycle", "chi_complete", "Kmn_edges"])
    if kind == "Kn_edges":
        n = rng.randint(4, 15)
        return Question(prompt=f"How many edges does the complete graph $K_{{{n}}}$ have?", kind="number", answer=comb(n, 2), placeholder="edges",
                        solution=f"Every pair of vertices is joined: $\\binom{{{n}}}{{2}} = {comb(n, 2)}$.")
    if kind == "tree_edges":
        n = rng.randint(5, 40)
        return Question(prompt=f"A tree has {n} vertices. How many edges does it have?", kind="number", answer=n - 1, placeholder="edges",
                        solution=f"Every tree on $n$ vertices has exactly $n - 1$ edges: ${n - 1}$. (Fewer would disconnect it; more would make a cycle.)")
    if kind == "Kmn_edges":
        m, n = rng.randint(2, 6), rng.randint(2, 6)
        return Question(prompt=f"How many edges does the complete bipartite graph $K_{{{m},{n}}}$ have?", kind="number", answer=m * n, placeholder="edges",
                        solution=f"Every one of the {m} vertices on one side joins every one of the {n} on the other: ${m}\\times{n} = {m * n}$.")
    if kind == "chi_cycle":
        n = rng.randint(4, 11)
        ans = 2 if n % 2 == 0 else 3
        return Question(prompt=f"What is the chromatic number $\\chi(C_{{{n}}})$ of the cycle on {n} vertices?", kind="number", answer=ans, placeholder="colours",
                        solution=(f"Alternate two colours round the cycle. With {n} vertices ({'even' if ans == 2 else 'odd'}), "
                                  + ("this works: $\\chi = 2$." if ans == 2 else "the last vertex clashes with the first, so a third colour is needed: $\\chi = 3$.")))
    n = rng.randint(3, 9)
    return Question(prompt=f"What is the chromatic number $\\chi(K_{{{n}}})$?", kind="number", answer=n, placeholder="colours",
                    solution=f"Every vertex is adjacent to every other, so all {n} need different colours: $\\chi(K_{{{n}}}) = {n}$.")


# ---------------------------------------------------------------------------
# Partial orders
# ---------------------------------------------------------------------------

def _divisors(n: int) -> list[int]:
    return [d for d in range(1, n + 1) if n % d == 0]


@quiz("partial-orders")
def hasse_edges(rng: random.Random) -> Question:
    n = rng.choice([12, 18, 20, 24, 30, 36, 60])
    ds = _divisors(n)
    covers = [(a, b) for a in ds for b in ds if b % a == 0 and b != a and _is_prime_small(b // a)]
    arrow = "\\!\\to\\!"
    pairs = ", ".join(f"{a}{arrow}{b}" for a, b in covers)
    return Question(
        prompt=f"How many edges does the Hasse diagram of the divisors of ${n}$ (ordered by divisibility) have?",
        kind="number", answer=len(covers), placeholder="edges",
        solution=(f"There is an edge $a \\to b$ exactly when $b/a$ is prime (nothing fits in between). "
                  f"The divisors are ${', '.join(map(str, ds))}$, and the covering pairs are "
                  f"${pairs}$: ${len(covers)}$ edges."),
    )


def _is_prime_small(n: int) -> bool:
    return n > 1 and all(n % p for p in range(2, int(n ** .5) + 1))


@quiz("partial-orders")
def join_meet(rng: random.Random) -> Question:
    from math import gcd
    n = rng.choice([36, 60, 72, 90, 120])
    ds = _divisors(n)[1:-1]
    while True:
        a, b = rng.sample(ds, 2)
        if a % b and b % a:
            break
    ask = rng.choice(["join", "meet"])
    ans = a * b // gcd(a, b) if ask == "join" else gcd(a, b)
    return Question(
        prompt=f"In the lattice of divisors of ${n}$, find the **{ask}** of ${a}$ and ${b}$.",
        kind="number", answer=ans, placeholder=ask,
        solution=(f"In the divisibility order, the {ask} ({'least upper bound' if ask == 'join' else 'greatest lower bound'}) is the "
                  f"{'lcm' if ask == 'join' else 'gcd'}: $\\{'operatorname{{lcm}}' if ask == 'join' else 'gcd'}({a}, {b}) = {ans}$."),
    )


@quiz("partial-orders")
def is_partial_order(rng: random.Random) -> Question:
    cases = [
        ("$\\le$ on $\\mathbb Z$", 0, "it's reflexive, antisymmetric and transitive (a total order, in fact)"),
        ("$<$ on $\\mathbb Z$", 1, "it's not reflexive, since $1 < 1$ is false (it is a *strict* order)"),
        ("$\\subseteq$ on $\\mathcal P(S)$", 0, "it's reflexive, antisymmetric and transitive"),
        ("divides ($a \\mid b$) on $\\mathbb Z^+$", 0, "it's reflexive, antisymmetric (since $a \\mid b$ and $b \\mid a$ imply $a = b$ for positive integers) and transitive"),
        ("divides on $\\mathbb Z$ (including negatives)", 1, "it's not antisymmetric: $2 \\mid -2$ and $-2 \\mid 2$, but $2 \\ne -2$"),
        ("“is a friend of” on people", 1, "it's not transitive, and it's symmetric rather than antisymmetric"),
        ("$a R b \\iff \\lvert a\\rvert \\le \\lvert b\\rvert$ on $\\mathbb Z$", 1, "it's not antisymmetric: $1 R (-1)$ and $(-1) R 1$, but $1 \\ne -1$"),
    ]
    s, a, why = rng.choice(cases)
    return Question(
        prompt=f"Is {s} a partial order?",
        kind="choice", answer=a, choices=["Yes", "No"],
        solution=f"{'Yes' if a == 0 else 'No'}: {why}.",
    )


# ---------------------------------------------------------------------------
# Generating functions
# ---------------------------------------------------------------------------

def _change_ways(coins: list[int], n: int) -> int:
    ways = [1] + [0] * n
    for c in coins:
        for v in range(c, n + 1):
            ways[v] += ways[v - c]
    return ways[n]


@quiz("generating-functions")
def coin_change(rng: random.Random) -> Question:
    coins = rng.choice([[1, 2], [1, 5], [1, 2, 5], [2, 3], [1, 3, 5]])
    n = rng.randint(6, 14)
    w = _change_ways(coins, n)
    gf = " \\cdot ".join(f"\\frac{{1}}{{1 - x^{{{c}}}}}" for c in coins)
    return Question(
        prompt=f"In how many ways can you make ${n}$ using coins worth ${', '.join(map(str, coins))}$ (order doesn't matter, unlimited supply)?",
        kind="number", answer=w, placeholder="ways",
        solution=f"It's the coefficient of $x^{{{n}}}$ in ${gf}$. Multiply the series out (or use the dynamic-programming table) to get ${w}$.",
    )


@quiz("generating-functions")
def coefficient_binomial(rng: random.Random) -> Question:
    n = rng.randint(4, 9)
    k = rng.randint(1, n - 1)
    a = rng.choice([1, 2, 3, -1, -2])
    ans = comb(n, k) * a ** k
    return Question(
        prompt=f"Find the coefficient of $x^{{{k}}}$ in $(1 {'+' if a > 0 else '-'} {'' if abs(a) == 1 else abs(a)}x)^{{{n}}}$.",
        kind="number", answer=ans, placeholder="coefficient",
        solution=f"Binomial theorem: $\\binom{{{n}}}{{{k}}}({a})^{{{k}}} = {comb(n, k)}\\cdot{a ** k} = {ans}$.",
    )


@quiz("generating-functions")
def identify_sequence(rng: random.Random) -> Question:
    cases = [
        ("\\frac{1}{1 - 3x}", "3^n", "geometric with ratio $3$"),
        ("\\frac{1}{(1 - x)^2}", "n + 1", "differentiate $\\frac{1}{1-x} = \\sum x^n$ to get $\\sum nx^{n-1}$"),
        ("\\frac{x}{(1 - x)^2}", "n", "it's $x\\cdot\\frac{1}{(1-x)^2} = \\sum (n+1)x^{n+1} = \\sum nx^n$"),
        ("\\frac{1}{1 + x}", "(-1)^n", "substitute $-x$ into the geometric series"),
        ("\\frac{1}{1 - x^2}", "1 \\text{ if } n \\text{ even, else } 0", "substitute $x^2$: $1 + x^2 + x^4 + \\cdots$"),
        ("e^x", "\\frac{1}{n!}", "the Taylor series of $e^x$"),
    ]
    gf, ans, why = rng.choice(cases)
    opts = [c[1] for c in cases]
    return Question(
        prompt=f"The generating function $\\displaystyle {gf} = \\sum_{{n \\ge 0}} a_nx^n$. What is $a_n$?",
        kind="choice", answer=opts.index(ans), choices=[f"${o}$" for o in opts],
        solution=f"$a_n = {ans}$: {why}.",
    )


# ---------------------------------------------------------------------------
# Asymptotic notation
# ---------------------------------------------------------------------------

_BIGO = [
    ("3n^2 + 100n + 7", 2, "the $n^2$ term dominates; constants don't matter"),
    ("n\\log n + 50n", 3, "$n \\log n$ grows faster than $n$"),
    ("2^n + n^{100}", 5, "every exponential beats every polynomial eventually"),
    ("\\log(n^3)", 0, "$\\log n^3 = 3\\log n$"),
    ("\\sqrt n + \\log n", 4, "$\\sqrt n = n^{1/2}$ beats $\\log n$"),
    ("\\frac{n^2 + 1}{n}", 1, "it's $n + \\frac1n$"),
    ("\\sum_{i=1}^{n} i", 2, "$\\frac{n(n+1)}{2} \\sim \\frac{n^2}{2}$"),
    ("\\log_2 n + \\log_{10} n", 0, "the base only changes a constant factor"),
]
_BIGO_OPTS = ["\\Theta(\\log n)", "\\Theta(n)", "\\Theta(n^2)", "\\Theta(n\\log n)", "\\Theta(\\sqrt n)", "\\Theta(2^n)"]


@quiz("asymptotics")
def tight_bound(rng: random.Random) -> Question:
    f, a, why = rng.choice(_BIGO)
    return Question(
        prompt=f"Give the tightest bound for $f(n) = {f}$.",
        kind="choice", answer=a, choices=[f"${o}$" for o in _BIGO_OPTS],
        solution=f"${_BIGO_OPTS[a]}$: {why}.",
    )


@quiz("asymptotics")
def witness_c(rng: random.Random) -> Question:
    a, b, n0 = rng.randint(2, 6), rng.randint(1, 9), rng.choice([1, 2, 5, 10])
    # f = a n + b <= c n for n >= n0  =>  c >= a + b / n0
    from fractions import Fraction
    c = Fraction(a) + Fraction(b, n0)
    return Question(
        prompt=f"To show $f(n) = {a}n + {b}$ is $O(n)$, what is the smallest $c$ with $f(n) \\le cn$ for all $n \\ge {n0}$?",
        kind="number", answer=c, placeholder="c",
        solution=(f"${a}n + {b} \\le cn \\iff c \\ge {a} + \\frac{{{b}}}{{n}}$. The right side is largest at $n = {n0}$, "
                  f"so $c = {a} + \\frac{{{b}}}{{{n0}}} = {c}$."),
    )


@quiz("asymptotics")
def loop_complexity(rng: random.Random) -> Question:
    cases = [
        ("for i in range(n):\n    for j in range(n):\n        work()", 2, "$n \\cdot n = n^2$ calls"),
        ("for i in range(n):\n    for j in range(i):\n        work()", 2, "$\\sum_i i = \\frac{n(n-1)}2 = \\Theta(n^2)$"),
        ("i = n\nwhile i > 1:\n    i //= 2\n    work()", 0, "$i$ halves each time, so there are $\\log_2 n$ iterations"),
        ("for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2\n        work()", 3, "$n$ outer iterations $\\times$ $\\log n$ inner ones"),
        ("for i in range(n):\n    work()\nfor j in range(n):\n    work()", 1, "$n + n = 2n = \\Theta(n)$: sequential loops add"),
        ("i = 1\nwhile i * i <= n:\n    i += 1\n    work()", 4, "the loop stops when $i > \\sqrt n$"),
    ]
    code, a, why = rng.choice(cases)
    return Question(
        prompt=f"How many times is `work()` called?\n\n```python\n{code}\n```",
        kind="choice", answer=a, choices=[f"${o}$" for o in _BIGO_OPTS],
        solution=f"${_BIGO_OPTS[a]}$: {why}.",
    )


# ---------------------------------------------------------------------------
# Recurrence relations
# ---------------------------------------------------------------------------

_MASTER_OPTS = ["\\Theta(n\\log n)", "\\Theta(n)", "\\Theta(n^2)", "\\Theta(n^3)", "\\Theta(\\sqrt n)", "\\Theta(\\log n)", "\\Theta(n^2\\log n)"]


@quiz("recurrences")
def master_theorem(rng: random.Random) -> Question:
    # (a, b, f(n), index into _MASTER_OPTS, reason)
    cases = [
        (2, 2, "n", 0, "$\\log_2 2 = 1 = d$: every level costs the same (case 2)"),
        (1, 2, "1", 5, "$\\log_2 1 = 0 = d$: case 2"),
        (4, 2, "n", 2, "$\\log_2 4 = 2 > d = 1$: the leaves dominate"),
        (2, 2, "n^2", 2, "$\\log_2 2 = 1 < d = 2$: the root dominates"),
        (8, 2, "n^2", 3, "$\\log_2 8 = 3 > d = 2$: the leaves dominate"),
        (9, 3, "n^2", 6, "$\\log_3 9 = 2 = d$: case 2"),
        (2, 4, "1", 4, "$\\log_4 2 = \\tfrac12 > d = 0$: the leaves dominate, giving $n^{1/2}$"),
        (3, 3, "n", 0, "$\\log_3 3 = 1 = d$: case 2"),
        (1, 2, "n", 1, "$\\log_2 1 = 0 < d = 1$: the root dominates"),
    ]
    a, b, f, ans, why = rng.choice(cases)
    return Question(
        prompt=f"Solve $T(n) = {'' if a == 1 else a}T(n/{b}) + {f}$.",
        kind="choice", answer=ans, choices=[f"${o}$" for o in _MASTER_OPTS],
        solution=f"Master theorem with $a = {a}$, $b = {b}$: {why}. So $T(n) = {_MASTER_OPTS[ans]}$.",
    )


@quiz("recurrences")
def unroll(rng: random.Random) -> Question:
    c, a0 = rng.randint(1, 5), rng.randint(0, 5)
    n = rng.randint(5, 12)
    kind = rng.choice(["add", "double"])
    if kind == "add":
        ans = a0 + c * n
        return Question(
            prompt=f"$a_n = a_{{n-1}} + {c}$ with $a_0 = {a0}$. Find $a_{{{n}}}$.",
            kind="number", answer=ans, placeholder=f"a_{n}",
            solution=f"Unrolling adds ${c}$ each step: $a_n = a_0 + {c}n = {a0} + {c}\\cdot{n} = {ans}$.",
        )
    ans = 2 ** n * (a0 + c) - c
    return Question(
        prompt=f"$a_n = 2a_{{n-1}} + {c}$ with $a_0 = {a0}$. Find $a_{{{n}}}$.",
        kind="number", answer=ans, placeholder=f"a_{n}",
        solution=(f"The fixed point is $a = -{c}$. Let $b_n = a_n + {c}$; then $b_n = 2b_{{n-1}}$, so $b_n = 2^n({a0} + {c})$. "
                  f"Hence $a_{{{n}}} = 2^{{{n}}}\\cdot{a0 + c} - {c} = {ans}$."),
    )


@quiz("recurrences")
def characteristic_roots(rng: random.Random) -> Question:
    r1, r2 = rng.sample([-3, -2, -1, 2, 3, 4, 5], 2)
    c1, c2 = r1 + r2, -r1 * r2
    A, B = rng.randint(-2, 3), rng.randint(-2, 3)
    if A == 0 and B == 0:
        A = 1
    a0, a1 = A + B, A * r1 + B * r2
    n = rng.randint(3, 5)
    ans = A * r1 ** n + B * r2 ** n
    def _two(u, v):   # c1*u + c2*v, with 0 and 1 coefficients tidied
        out = ""
        for k, sym in ((c1, u), (c2, v)):
            if k == 0:
                continue
            mag = "" if abs(k) == 1 and sym else str(abs(k))
            out += (("-" if k < 0 else "") if not out else (" - " if k < 0 else " + ")) + mag + sym
        return out or "0"
    rhs_a = _two("a_{n-1}", "a_{n-2}")
    rhs_r = _two("r", "")
    return Question(
        prompt=(f"$a_n = {rhs_a}$ with $a_0 = {a0}$, $a_1 = {a1}$. "
                f"Find $a_{{{n}}}$ (using the closed form or by iterating)."),
        kind="number", answer=ans, placeholder=f"a_{n}",
        solution=(f"The characteristic equation $r^2 = {rhs_r}$ has roots $r = {r1}, {r2}$. "
                  f"So $a_n = A({r1})^n + B({r2})^n$, and the initial values give $A = {A}$, $B = {B}$. "
                  f"Then $a_{{{n}}} = {ans}$."),
    )


# ---------------------------------------------------------------------------
# Shortest paths & spanning trees
# ---------------------------------------------------------------------------

def _rand_graph(rng: random.Random, n: int = 5):
    edges = {}
    order = list(range(n))
    rng.shuffle(order)
    for i in range(1, n):  # random spanning tree for connectivity
        u, v = order[i], order[rng.randrange(i)]
        edges[tuple(sorted((u, v)))] = rng.randint(1, 9)
    for _ in range(rng.randint(2, 4)):
        u, v = rng.sample(range(n), 2)
        edges.setdefault(tuple(sorted((u, v))), rng.randint(1, 9))
    return edges


def _edge_list_tex(edges) -> str:
    return ",\\ ".join(f"{'ABCDEF'[u]}{'ABCDEF'[v]}\\!:\\!{w}" for (u, v), w in sorted(edges.items()))


@quiz("graph-algorithms")
def shortest_path(rng: random.Random) -> Question:
    import heapq
    E = _rand_graph(rng)
    adj = {i: [] for i in range(5)}
    for (u, v), w in E.items():
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = {0: 0}
    pq = [(0, 0)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, 1e9):
            continue
        for v, w in adj[u]:
            if d + w < dist.get(v, 1e9):
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    t = rng.randint(1, 4)
    return Question(
        prompt=f"A weighted graph has edges ${_edge_list_tex(E)}$. What is the shortest-path distance from A to {'ABCDE'[t]}?",
        kind="number", answer=dist[t], placeholder="distance",
        solution=("Run Dijkstra from A. Settled distances: " + ", ".join(f"{'ABCDE'[k]} = {v}" for k, v in sorted(dist.items())) +
                  f". So $d(A, {'ABCDE'[t]}) = {dist[t]}$."),
    )


@quiz("graph-algorithms")
def mst_weight(rng: random.Random) -> Question:
    E = _rand_graph(rng)
    parent = list(range(5))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, chosen = 0, []
    for (u, v), w in sorted(E.items(), key=lambda kv: kv[1]):
        if find(u) != find(v):
            parent[find(u)] = find(v)
            total += w
            chosen.append(f"{'ABCDE'[u]}{'ABCDE'[v]}")
    return Question(
        prompt=f"Find the total weight of a minimum spanning tree of the graph with edges ${_edge_list_tex(E)}$.",
        kind="number", answer=total, placeholder="weight",
        solution=f"Kruskal: take edges in increasing weight order, skipping any that make a cycle. This picks {', '.join(chosen)}, for a total of ${total}$.",
    )


@quiz("graph-algorithms")
def algorithm_facts(rng: random.Random) -> Question:
    cases = [
        ("Dijkstra's algorithm can give wrong answers when…", ["some edge weights are negative", "the graph has cycles", "the graph is undirected", "two edges have equal weight"], 0,
         "it settles a vertex permanently, assuming no later path can be shorter. Negative edges break that (use Bellman–Ford)."),
        ("A spanning tree of a connected graph with $n$ vertices has how many edges?", ["$n - 1$", "$n$", "$n + 1$", "$2n - 2$"], 0,
         "any tree on $n$ vertices has exactly $n - 1$ edges."),
        ("Kruskal's algorithm uses which data structure to detect cycles efficiently?", ["Union–find (disjoint sets)", "A stack", "A hash map of weights", "An adjacency matrix"], 0,
         "union–find tells you in near-constant time whether two vertices are already connected."),
        ("With a binary heap, Dijkstra runs in…", ["$O((V + E)\\log V)$", "$O(V + E)$", "$O(V^3)$", "$O(E^2)$"], 0,
         "each edge may trigger a heap decrease-key costing $O(\\log V)$."),
        ("The minimum spanning tree is unique when…", ["all edge weights are distinct", "the graph is planar", "the graph is bipartite", "there are no cycles of length 3"], 0,
         "with distinct weights, the cut property forces every choice."),
    ]
    q, opts, a, why = rng.choice(cases)
    return Question(prompt=q, kind="choice", answer=a, choices=opts, solution=f"{opts[a]}: {why}")


# ---------------------------------------------------------------------------
# Planarity & Hamilton cycles
# ---------------------------------------------------------------------------

@quiz("planar-graphs")
def euler_faces(rng: random.Random) -> Question:
    v = rng.randint(5, 12)
    e = rng.randint(v, 3 * v - 6)
    return Question(
        prompt=f"A connected planar graph has ${v}$ vertices and ${e}$ edges. How many faces does any plane drawing of it have (including the outer face)?",
        kind="number", answer=e - v + 2, placeholder="faces",
        solution=f"Euler's formula: $V - E + F = 2$, so $F = 2 - {v} + {e} = {e - v + 2}$.",
    )


@quiz("planar-graphs")
def can_be_planar(rng: random.Random) -> Question:
    cases = [
        ("$K_5$", 1, "$E = 10 > 3V - 6 = 9$"),
        ("$K_{3,3}$", 1, "it's bipartite (no triangles), so a planar drawing needs $E \\le 2V - 4 = 8$, but $E = 9$"),
        ("$K_4$", 0, "draw one vertex inside the triangle formed by the other three"),
        ("the cube graph $Q_3$", 0, "the standard drawing is a square inside a square"),
        ("$K_6$", 1, "it contains $K_5$"),
        ("$K_{2,5}$", 0, "put the two vertices on either side of a line of five"),
        ("a graph with $V = 8$, $E = 20$", 1, "$E = 20 > 3V - 6 = 18$"),
        ("the Petersen graph", 1, "it contains a subdivision of $K_{3,3}$ (Kuratowski's theorem)"),
        ("any tree", 0, "a tree has no cycles, so it can always be drawn without crossings"),
    ]
    s, a, why = rng.choice(cases)
    return Question(
        prompt=f"Is {s} planar?",
        kind="choice", answer=a, choices=["Planar", "Not planar"],
        solution=f"{'Planar' if a == 0 else 'Not planar'}: {why}.",
    )


def _graphical(degs: list[int]) -> bool:
    """Erdős–Gallai: can this (descending) degree sequence be realised by a simple graph?"""
    if sum(degs) % 2:
        return False
    n = len(degs)
    for k in range(1, n + 1):
        if sum(degs[:k]) > k * (k - 1) + sum(min(d, k) for d in degs[k:]):
            return False
    return True


@quiz("planar-graphs")
def euler_tour(rng: random.Random) -> Question:
    n = rng.randint(5, 8)
    odd = rng.choice([0, 0, 2, 2, 4])
    while True:
        degs = sorted((rng.randint(1, min(5, n - 1)) for _ in range(n)), reverse=True)
        if sum(d % 2 for d in degs) == odd and sum(degs) >= 2 * (n - 1) and _graphical(degs):  # connected realisation exists
            break
    ans = 0 if odd == 0 else 1 if odd == 2 else 2
    return Question(
        prompt=f"A connected graph has degree sequence ${', '.join(map(str, sorted(degs, reverse=True)))}$. Does it have an Euler circuit, only an Euler path, or neither?",
        kind="choice", answer=ans, choices=["Euler circuit", "Euler path only", "Neither"],
        solution=(f"It has {odd} odd-degree vertices. Euler's theorem: 0 odd vertices gives an Euler circuit, exactly 2 gives an Euler path (between them), "
                  f"and more gives neither. So the answer is **{['an Euler circuit', 'an Euler path only', 'neither'][ans]}**. "
                  "(Contrast Hamilton cycles, for which no such simple test is known.)"),
    )


# ---------------------------------------------------------------- extra question types for the core topics

@quiz("relations-functions")
def count_injections(rng: random.Random) -> Question:
    m, n = rng.randint(2, 4), rng.randint(3, 7)
    if m > n:
        m, n = n, m
    ans = perm(n, m)
    chain = " \\cdot ".join(str(n - i) for i in range(m))
    return Question(
        prompt=f"How many **injective** functions are there from a ${m}$-element set to a ${n}$-element set?",
        kind="number", answer=ans, placeholder="count",
        solution=(f"Send the first element anywhere (${n}$ choices), the second anywhere else (${n - 1}$), and so on: "
                  f"${chain} = {ans} = P({n}, {m})$. "
                  "If the domain were larger than the codomain there would be none (the pigeonhole principle)."),
    )


@quiz("counting")
def divisible_by_either(rng: random.Random) -> Question:
    from math import gcd
    a, b = rng.sample([2, 3, 4, 5, 6, 7], 2)
    N = rng.choice([50, 60, 100, 120, 200, 500, 1000])
    l = a * b // gcd(a, b)
    ans = N // a + N // b - N // l
    return Question(
        prompt=f"How many integers from $1$ to ${N}$ are divisible by ${a}$ or ${b}$ (or both)?",
        kind="number", answer=ans, placeholder="count",
        solution=(f"Inclusion–exclusion: $\\lfloor {N}/{a} \\rfloor + \\lfloor {N}/{b} \\rfloor - \\lfloor {N}/{l} \\rfloor = "
                  f"{N // a} + {N // b} - {N // l} = {ans}$. Subtract the multiples of $\\operatorname{{lcm}}({a}, {b}) = {l}$, which were counted twice."),
    )


@quiz("graph-theory")
def tree_leaves(rng: random.Random) -> Question:
    d3, d4 = rng.randint(0, 4), rng.randint(0, 3)
    if d3 + d4 == 0:
        d3 = 2
    leaves = 2 + d3 + 2 * d4
    parts = [f"${d3}$ vertices of degree $3$"] * bool(d3) + [f"${d4}$ of degree $4$"] * bool(d4)
    n = leaves + d3 + d4
    return Question(
        prompt=f"A tree has {' and '.join(parts)}; every other vertex is a leaf (degree $1$). How many leaves does it have?",
        kind="number", answer=leaves, placeholder="leaves",
        solution=(f"Let $\\ell$ be the number of leaves. Then $V = \\ell + {d3 + d4}$ and $E = V - 1$. The handshake lemma gives "
                  f"$\\ell + {3 * d3 + 4 * d4} = 2(\\ell + {d3 + d4} - 1)$, so $\\ell = {leaves}$. "
                  f"The tree has ${n}$ vertices and ${n - 1}$ edges."),
    )


# ---------------------------------------------------------------- directed graphs

_DG = "12345"


def _rand_digraph(rng: random.Random, n: int = 5, p: float = 0.35) -> set[tuple[int, int]]:
    while True:
        E = {(u, v) for u in range(n) for v in range(n) if u != v and rng.random() < p}
        if 4 <= len(E) <= 9:
            return E


def _edges_tex(E) -> str:
    return ",\\ ".join(f"{_DG[u]} \\to {_DG[v]}" for u, v in sorted(E))


def _walks(E, n, i, j, k) -> list[list[int]]:
    out = []
    def go(u, path):
        if len(path) == k + 1:
            if u == j:
                out.append(path)
            return
        for v in range(n):
            if (u, v) in E:
                go(v, path + [v])
    go(i, [i])
    return out


_ON = "a digraph on the vertices $1$ to $5$"


@quiz("directed-graphs")
def digraph_in_degree(rng: random.Random) -> Question:
    E = _rand_digraph(rng)
    v = rng.randrange(5)
    which = rng.choice(["in", "out"])
    hits = [f"{_DG[a]} \\to {_DG[b]}" for a, b in sorted(E) if (b if which == "in" else a) == v]
    return Question(
        prompt=f"{_ON.capitalize()} has edges ${_edges_tex(E)}$. What is the {which}-degree of vertex ${_DG[v]}$?",
        kind="number", answer=len(hits), placeholder="a whole number",
        solution=(f"Count the edges {'arriving at' if which == 'in' else 'leaving'} ${_DG[v]}$: "
                  + (f"${_SEP.join(hits)}$, so it's ${len(hits)}$." if hits else "there are none, so it's $0$.")),
    )


@quiz("directed-graphs")
def digraph_walks(rng: random.Random) -> Question:
    while True:
        E = _rand_digraph(rng, p=0.45)
        i, j, k = rng.randrange(5), rng.randrange(5), rng.choice([2, 2, 3])
        W = _walks(E, 5, i, j, k)
        if 1 <= len(W) <= 6 or (not W and rng.random() < 0.15):
            break
    listed = ",\\ ".join(" \\to ".join(_DG[v] for v in w) for w in W)
    return Question(
        prompt=(f"{_ON.capitalize()} has edges ${_edges_tex(E)}$, and $A$ is its adjacency matrix. "
                f"What is $(A^{k})_{{{_DG[i]},{_DG[j]}}}$, the number of walks of length ${k}$ from ${_DG[i]}$ to ${_DG[j]}$?"),
        kind="number", answer=len(W), placeholder="a whole number",
        solution=(f"List the walks of exactly ${k}$ edges from ${_DG[i]}$ to ${_DG[j]}$: "
                  + (f"${listed}$. That's ${len(W)}$." if W else "there are none, so the entry is $0$.")),
    )


def _sccs(E, n):
    reach = [[i == j or (i, j) in E for j in range(n)] for i in range(n)]
    for t in range(n):
        for a in range(n):
            for b in range(n):
                reach[a][b] = reach[a][b] or (reach[a][t] and reach[t][b])
    comps, seen = [], set()
    for v in range(n):
        if v not in seen:
            c = {u for u in range(n) if reach[v][u] and reach[u][v]}
            seen |= c
            comps.append(sorted(c))
    return comps


@quiz("directed-graphs")
def digraph_scc_count(rng: random.Random) -> Question:
    E = _rand_digraph(rng, p=0.3)
    comps = _sccs(E, 5)
    return Question(
        prompt=f"{_ON.capitalize()} has edges ${_edges_tex(E)}$. How many strongly connected components does it have?",
        kind="number", answer=len(comps), placeholder="a whole number",
        solution=("Group the vertices that can each reach the other: "
                  + ", ".join("$\\{" + ", ".join(_DG[v] for v in c) + "\\}$" for c in comps) + f". That's ${len(comps)}$ components."),
    )


@quiz("directed-graphs")
def digraph_is_dag(rng: random.Random) -> Question:
    E = _rand_digraph(rng, p=0.3)
    comps = _sccs(E, 5)
    cyc = next((c for c in comps if len(c) > 1), None)
    return Question(
        prompt=f"{_ON.capitalize()} has edges ${_edges_tex(E)}$. Is it a DAG (does it have no directed cycle)?",
        kind="choice", answer=0 if cyc is None else 1, choices=["Yes, it's a DAG", "No, it has a cycle"],
        solution=("Every strongly connected component is a single vertex, so there's no directed cycle: it's a DAG." if cyc is None else
                  "Vertices $" + ", ".join(_DG[v] for v in cyc) + "$ can all reach one another, so there's a directed cycle through them: not a DAG."),
    )


@quiz("directed-graphs")
def matrix_memory(rng: random.Random) -> Question:
    e = rng.choice([4, 5, 6])
    deg = rng.choice([10, 20, 50])
    ratio = 10 ** e // deg
    return Question(
        prompt=(f"A sparse digraph has $V = 10^{{{e}}}$ vertices and about ${deg}$ out-edges per vertex. "
                f"How many times more entries does an adjacency matrix store than an adjacency list ($V^2$ versus $E$)?"),
        kind="number", answer=ratio, placeholder="a whole number",
        solution=(f"The matrix has $V^2 = 10^{{{2 * e}}}$ entries. The list has $E \\approx {deg}V = {deg} \\times 10^{{{e}}}$ entries. "
                  f"The ratio is $\\frac{{V}}{{{deg}}} = \\frac{{10^{{{e}}}}}{{{deg}}} = {ratio}$."),
    )


# ---------------------------------------------------------------- asymptotic estimation

@quiz("asymptotic-estimation")
def harmonic_estimate(rng: random.Random) -> Question:
    n = rng.choice([100, 1000, 10_000, 10 ** 6])
    est = math.log(n) + 0.5772156649
    return Question(
        prompt=f"Estimate $H_{{{n}}} = \\sum_{{k=1}}^{{{n}}} \\tfrac1k$ using $H_n \\approx \\ln n + \\gamma$ with $\\gamma \\approx 0.5772$.",
        kind="number", answer=est, placeholder="3 s.f. or better",
        solution=(f"$\\ln {n} \\approx {math.log(n):.4f}$, so $H_{{{n}}} \\approx {est:.4f}$. "
                  f"(The bounds $\\ln({n} + 1) \\le H_n \\le 1 + \\ln {n}$ trap it within $1$; the error in $\\ln n + \\gamma$ is about $\\tfrac{{1}}{{2n}}$.)"),
    )


@quiz("asymptotic-estimation")
def sorting_lower_bound(rng: random.Random) -> Question:
    n = rng.randint(4, 13)
    lb = math.ceil(math.log2(math.factorial(n)))
    fact = f"{math.factorial(n):,}".replace(",", "{,}")
    return Question(
        prompt=f"What lower bound does the decision-tree argument give for the worst-case number of comparisons any comparison sort needs to sort ${n}$ distinct items?",
        kind="number", answer=lb, placeholder="a whole number",
        solution=(f"There are ${n}! = {fact}$ orders, so the decision tree needs at least that many leaves, and height "
                  f"$h \\ge \\log_2 {n}! \\approx {math.log2(math.factorial(n)):.3f}$. Since $h$ is a whole number, $h \\ge {lb}$. (This is a lower bound: for some $n$, such as $12$, the true optimum is higher.)"),
    )


@quiz("asymptotic-estimation")
def power_sum_constant(rng: random.Random) -> Question:
    p = rng.choice([1, 2, 3, 4, 5, F(1, 2), F(3, 2)])
    c = 1 / (F(p) + 1)
    ptex = _ftex(F(p)) if isinstance(p, F) else str(p)
    return Question(
        prompt=f"$\\sum_{{k=1}}^{{n}} k^{{{ptex}}} \\sim c\\,n^{{{_ftex(F(p) + 1)}}}$. What is $c$?",
        kind="number", answer=c, placeholder="a fraction",
        solution=(f"Compare with the integral: $\\int_0^n x^{{{ptex}}}\\,dx = \\frac{{n^{{{_ftex(F(p) + 1)}}}}}{{{_ftex(F(p) + 1)}}}$, and the bars differ from the area "
                  f"by at most the last term, which is of lower order. So $c = {_ftex(c)}$."),
    )


@quiz("asymptotic-estimation")
def dynamic_array_cost(rng: random.Random) -> Question:
    n = rng.randint(5, 40)
    copies, c = 0, 1
    while c <= n - 1:
        copies += c; c *= 2
    total = n + copies
    sizes = []
    c = 1
    while c <= n - 1:
        sizes.append(c); c *= 2
    return Question(
        prompt=(f"A dynamic array starts with capacity $1$ and doubles when full, copying every element. Counting one unit per element written or copied, "
                f"what is the total cost of ${n}$ appends?"),
        kind="number", answer=total, placeholder="a whole number",
        solution=(f"Resizes happen when the array holds ${', '.join(map(str, sizes))}$ elements, copying ${' + '.join(map(str, sizes))} = {copies}$ in total. "
                  f"Add the ${n}$ writes: ${total}$, under the $3n = {3 * n}$ bound."),
    )


@quiz("asymptotic-estimation")
def tilde_choice(rng: random.Random) -> Question:
    pool_yes = ["$n^2 + 100n$", "$(n + 1)^2$", "$\\binom{n}{2} \\cdot 2$", "$n^2 - \\sqrt n$", "$\\frac{n^3}{n - 1}$"]
    pool_no = ["$2n^2$", "$n^2\\log n$", "$\\frac{n^2}{2}$", "$n^{2.01}$", "$(2n)^2$"]
    pick = rng.choice(pool_yes)
    opts = rng.sample(pool_no, 3) + [pick]
    rng.shuffle(opts)
    return Question(
        prompt="Which of these is asymptotic to $n^2$ (written $\\sim n^2$)?",
        kind="choice", answer=opts.index(pick), choices=opts,
        solution=(f"$f \\sim n^2$ means $f(n)/n^2 \\to 1$. For {pick} the ratio tends to $1$. The others are off by a constant factor "
                  "(like $2n^2$ or $n^2/2$, which are still $\\Theta(n^2)$) or grow at a different rate."),
    )


@quiz("asymptotic-estimation")
def binary_counter_flips(rng: random.Random) -> Question:
    n = rng.randint(5, 64)
    flips = 2 * n - bin(n).count("1")
    return Question(
        prompt=f"A binary counter starts at $0$ and is incremented ${n}$ times. Each increment flips the trailing $1$s to $0$ and one $0$ to $1$. How many bit flips happen in total?",
        kind="number", answer=flips, placeholder="a whole number",
        solution=(f"Bit $i$ flips once every $2^i$ increments, so the total is $\\sum_i \\lfloor {n}/2^i \\rfloor = {' + '.join(str(n >> i) for i in range(n.bit_length()))} = {flips}$, "
                  f"which is $2n - (\\text{{number of 1s in }} {n}) = {flips} < 2n$: $O(1)$ amortised per increment."),
    )


# ---------------------------------------------------------------- matchings & flows

def _maxflow(edges: list[tuple[str, str, int]]) -> tuple[int, set[str]]:
    cap: dict[tuple[str, str], int] = {}
    for u, v, c in edges:
        cap[(u, v)] = cap.get((u, v), 0) + c
        cap.setdefault((v, u), 0)
    total = 0
    while True:
        prev: dict[str, str | None] = {"s": None}
        q = ["s"]
        while q:
            x = q.pop(0)
            for (a, b), c in cap.items():
                if a == x and c > 0 and b not in prev:
                    prev[b] = a
                    q.append(b)
        if "t" not in prev:
            return total, set(prev)
        path, x = [], "t"
        while prev[x] is not None:
            path.append((prev[x], x))
            x = prev[x]
        bn = min(cap[e] for e in path)
        for a, b in path:
            cap[(a, b)] -= bn
            cap[(b, a)] += bn
        total += bn


def _rand_net(rng: random.Random) -> list[tuple[str, str, int]]:
    shape = rng.choice([
        [("s", "a"), ("s", "b"), ("a", "b"), ("a", "t"), ("b", "t")],
        [("s", "a"), ("s", "b"), ("a", "c"), ("b", "c"), ("a", "t"), ("c", "t")],
        [("s", "a"), ("s", "b"), ("a", "c"), ("b", "c"), ("b", "d"), ("c", "t"), ("d", "t")],
        [("s", "a"), ("s", "b"), ("b", "a"), ("a", "c"), ("b", "c"), ("c", "t"), ("a", "t")],
    ])
    return [(u, v, rng.randint(1, 9)) for u, v in shape]


def _net_tex(edges) -> str:
    return ",\\ ".join(f"{u} \\to {v}\\ ({c})" for u, v, c in edges)


@quiz("matchings-flows")
def max_flow_value(rng: random.Random) -> Question:
    E = _rand_net(rng)
    val, S = _maxflow(E)
    cut = [(u, v, c) for u, v, c in E if u in S and v not in S]
    s_tex = ", ".join(sorted(S, key=lambda x: (x != "s", x)))
    cut_tex = ",\\ ".join(u + " \\to " + v for u, v, _ in cut)
    caps = " + ".join(str(c) for _, _, c in cut)
    return Question(
        prompt=f"A network has edges (with capacities) ${_net_tex(E)}$. What is the maximum flow from $s$ to $t$?",
        kind="number", answer=val, placeholder="a whole number",
        solution=(f"Augment along paths until none is left; the maximum flow is ${val}$. A certificate: the cut "
                  f"$S = \\{{{s_tex}\\}}$ is crossed by ${cut_tex}$ with total capacity ${caps} = {val}$, and no flow can exceed a cut."),
    )


@quiz("matchings-flows")
def cut_capacity(rng: random.Random) -> Question:
    E = _rand_net(rng)
    nodes = sorted({u for u, _, _ in E} | {v for _, v, _ in E} - {"s", "t"})
    S = {"s"} | {n for n in nodes if rng.random() < 0.5}
    cut = [(u, v, c) for u, v, c in E if u in S and v not in S]
    back = [(u, v, c) for u, v, c in E if v in S and u not in S]
    val = sum(c for _, _, c in cut)
    s_tex = ", ".join(sorted(S, key=lambda x: (x != "s", x)))
    cut_tex = ",\\ ".join(f"{u} \\to {v}" for u, v, _ in cut) if cut else "nothing"
    caps = " + ".join(str(c) for _, _, c in cut) or "0"
    note = ((" The edges " if len(back) > 1 else " The edge ") + ", ".join(f"${u} \\to {v}$" for u, v, _ in back)
            + (" point back into $S$, so they don't count." if len(back) > 1 else " points back into $S$, so it doesn't count.")) if back else ""
    return Question(
        prompt=f"A network has edges ${_net_tex(E)}$. What is the capacity of the cut $S = \\{{{s_tex}\\}}$ (everything else on the $t$ side)?",
        kind="number", answer=val, placeholder="a whole number",
        solution=f"Add the capacities of edges from $S$ to the other side: ${cut_tex}$, giving ${caps} = {val}$.{note}",
    )


def _max_matching(adj: list[list[int]], nR: int) -> int:
    mR = [-1] * nR

    def try_(u: int, seen: set[int]) -> bool:
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                if mR[v] < 0 or try_(mR[v], seen):
                    mR[v] = u
                    return True
        return False

    return sum(try_(u, set()) for u in range(len(adj)))


def _hall_witness(adj: list[list[int]]) -> tuple[list[int], set[int]] | None:
    import itertools as _it
    n, best = len(adj), None
    for r in range(1, n + 1):
        for S in _it.combinations(range(n), r):
            N = set().union(*(set(adj[i]) for i in S))
            if len(N) < len(S) and (best is None or len(S) - len(N) > len(best[0]) - len(best[1])):
                best = (list(S), N)
    return best   # the set with the largest deficiency |S| - |N(S)|


def _rand_bip(rng: random.Random, n: int) -> list[list[int]]:
    return [sorted(rng.sample(range(n), rng.randint(1, 2))) for _ in range(n)]


_WORK = "ABCDE"


def _bip_tex(adj) -> str:
    return "; ".join(f"{_WORK[i]}: " + ", ".join(str(j + 1) for j in a) for i, a in enumerate(adj))


@quiz("matchings-flows")
def matching_size(rng: random.Random) -> Question:
    n = rng.randint(4, 5)
    adj = _rand_bip(rng, n)
    m = _max_matching(adj, n)
    w = _hall_witness(adj)
    if w:
        d = len(w[0]) - len(w[1])
        why = (f"Augmenting paths reach a matching of size ${m}$, and no more is possible: the ${len(w[0])}$ workers $\\{{{', '.join(_WORK[i] for i in w[0])}\\}}$ "
               f"can only do the ${len(w[1])}$ jobs $\\{{{', '.join(str(j + 1) for j in sorted(w[1]))}\\}}$, so at least ${d}$ of them must go without, "
               f"leaving at most ${n} - {d} = {n - d}$ (Hall's deficiency bound).")
    else:
        why = f"Every set of workers can do at least as many jobs as it has workers, so Hall's condition holds and all ${n}$ can be assigned."
    return Question(
        prompt=f"Workers and the jobs each can do: {_bip_tex(adj)}. Each worker takes at most one job and each job one worker. What is the largest number of workers that can be assigned?",
        kind="number", answer=m, placeholder="a whole number",
        solution=why,
    )


@quiz("matchings-flows")
def hall_condition(rng: random.Random) -> Question:
    n = 4
    adj = _rand_bip(rng, n)
    w = _hall_witness(adj)
    ok = w is None
    sol = ("Yes. No set of workers has fewer possible jobs than workers, so Hall's condition holds and a perfect matching exists." if ok else
           f"No. The workers $\\{{{', '.join(_WORK[i] for i in w[0])}\\}}$ can only do $\\{{{', '.join(str(j + 1) for j in sorted(w[1]))}\\}}$: "
           f"${len(w[0])}$ workers, ${len(w[1])}$ jobs, so Hall's condition fails.")
    return Question(
        prompt=f"Workers and the jobs each can do: {_bip_tex(adj)}. Can every worker be given a different job?",
        kind="choice", answer=0 if ok else 1, choices=["Yes", "No"],
        solution=sol,
    )


@quiz("matchings-flows")
def augmenting_path(rng: random.Random) -> Question:
    k = rng.randint(2, 7)
    j = rng.randint(1, min(k, 4))
    L = 2 * j + 1
    ask_new = rng.random() < 0.5
    if ask_new:
        return Question(
            prompt=f"A matching has ${k}$ edges, and you find an augmenting path with ${L}$ edges. How many edges does the matching have after flipping the path?",
            kind="number", answer=k + 1, placeholder="a whole number",
            solution=(f"An augmenting path alternates non-matching and matching edges and starts and ends with non-matching ones: ${j + 1}$ outside the matching and ${j}$ inside. "
                      f"Flipping removes ${j}$ and adds ${j + 1}$, so the size goes from ${k}$ to ${k + 1}$."),
        )
    return Question(
        prompt=f"An augmenting path for a matching $M$ has ${L}$ edges. How many of them are **not** in $M$?",
        kind="number", answer=j + 1, placeholder="a whole number",
        solution=f"It alternates, starting and ending outside $M$ (both ends are unmatched): ${j + 1}$ edges outside $M$ and ${j}$ in it.",
    )


@quiz("matchings-flows")
def conservation(rng: random.Random) -> Question:
    while True:
        ins = [rng.randint(1, 8) for _ in range(rng.randint(2, 3))]
        outs = [rng.randint(1, 6) for _ in range(rng.randint(1, 2))]
        if sum(outs) < sum(ins):
            break
    x = sum(ins) - sum(outs)
    return Question(
        prompt=(f"Flows of ${', '.join(map(str, ins))}$ enter vertex $v$ (not $s$ or $t$). "
                + (f"Flows of ${', '.join(map(str, outs))}$ leave it on two edges" if len(outs) > 1 else f"A flow of ${outs[0]}$ leaves it on one edge")
                + ", and there is one more outgoing edge. What flow must that edge carry?"),
        kind="number", answer=x, placeholder="a number",
        solution=f"Conservation: in $=$ out, so ${' + '.join(map(str, ins))} = {' + '.join(map(str, outs))} + x$, giving $x = {x}$.",
    )
