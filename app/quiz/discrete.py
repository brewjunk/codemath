from __future__ import annotations

import random
from collections import Counter
from math import comb, factorial, perm

from . import Question, quiz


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
