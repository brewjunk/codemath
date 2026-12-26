"""Quick-check generators for the Computation & complexity section."""
from __future__ import annotations

import random

from . import Question, quiz

_EMPTYSET = "\\emptyset"
_TIMES = " \\times "


def _bits(rng: random.Random, lo: int = 3, hi: int = 8) -> str:
    return "".join(rng.choice("01") for _ in range(rng.randint(lo, hi)))


# ---------------------------------------------------------------- finite automata

@quiz("finite-automata")
def mod_dfa_state(rng: random.Random) -> Question:
    k = rng.choice([3, 4, 5])
    w = "1" + _bits(rng, 2, 6)
    trace, r = [0], 0
    for b in w:
        r = (2 * r + int(b)) % k
        trace.append(r)
    path = " \\to ".join(f"r_{{{t}}}" for t in trace)
    return Question(
        prompt=(f"A DFA for binary numbers has states $r_0, \\dots, r_{{{k - 1}}}$, starts in $r_0$, and moves $\\delta(r_i, b) = r_{{(2i + b) \\bmod {k}}}$. "
                f"After reading `{w}`, it is in state $r_j$. What is $j$?"),
        kind="number", answer=r, placeholder="a whole number",
        solution=f"Trace it: ${path}$. So $j = {r}$, which is ${int(w, 2)} \\bmod {k}$, because ${w}_2 = {int(w, 2)}$.",
    )


_ENDS01 = {("s", "0"): "s0", ("s", "1"): "s", ("s0", "0"): "s0", ("s0", "1"): "s01", ("s01", "0"): "s0", ("s01", "1"): "s"}


@quiz("finite-automata")
def dfa_accepts(rng: random.Random) -> Question:
    kind = rng.choice(["ends01", "even1"])
    w = _bits(rng, 3, 8)
    if kind == "ends01":
        q, trace = "s", ["s"]
        for b in w:
            q = _ENDS01[q, b]; trace.append(q)
        ok = q == "s01"
        desc = ("states $s, s_0, s_{01}$ (remembering how much of `01` was just seen), start $s$, accepting $s_{01}$, with "
                "$s \\xrightarrow{0} s_0$, $s \\xrightarrow{1} s$, $s_0 \\xrightarrow{0} s_0$, $s_0 \\xrightarrow{1} s_{01}$, "
                "$s_{01} \\xrightarrow{0} s_0$, $s_{01} \\xrightarrow{1} s$")
        tr = " \\to ".join({"s": "s", "s0": "s_0", "s01": "s_{01}"}[t] for t in trace)
    else:
        q, trace = "E", ["E"]
        for b in w:
            q = {"E": "O", "O": "E"}[q] if b == "1" else q; trace.append(q)
        ok = q == "E"
        desc = "states $E$ and $O$ (an even or odd number of `1`s so far), start $E$, accepting $E$; a `1` swaps the state and a `0` stays put"
        tr = " \\to ".join(trace)
    return Question(
        prompt=f"A DFA has {desc}. Does it accept `{w}`?",
        kind="choice", answer=0 if ok else 1, choices=["Accepts", "Rejects"],
        solution=f"Trace it: ${tr}$. It ends in {'an accepting' if ok else 'a non-accepting'} state, so it {'accepts' if ok else 'rejects'}.",
    )


@quiz("finite-automata")
def nfa_state_set(rng: random.Random) -> Question:
    delta = {("q0", "0"): {"q0"}, ("q0", "1"): {"q0", "q1"}, ("q1", "1"): {"q2"}, ("q2", "0"): {"q2"}, ("q2", "1"): {"q2"}}
    w = _bits(rng, 3, 6)
    cur, steps = {"q0"}, []
    for b in w:
        cur = set().union(*(delta.get((q, b), set()) for q in cur))
        steps.append(cur)
    fmt = lambda s: "\\{" + ", ".join(f"q_{q[1]}" for q in sorted(s)) + "\\}"
    good = fmt(cur)
    opts = list(dict.fromkeys([good, fmt({"q0"}), fmt({"q0", "q1"}), fmt({"q0", "q2"}), fmt({"q0", "q1", "q2"}), fmt({"q2"})]))[:4]
    if good not in opts:
        opts[3] = good
    rng.shuffle(opts)
    return Question(
        prompt=("An NFA for \"contains `11`\" has states $q_0, q_1, q_2$, start $q_0$ and accepting $q_2$. Its moves: $q_0$ goes to $q_0$ on both symbols, "
                f"and also to $q_1$ on `1`; $q_1 \\xrightarrow{{1}} q_2$; $q_2$ goes to $q_2$ on both. Which set of states is it in after reading `{w}`?"),
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution="Track the set: $\\{q_0\\}" + "".join(f" \\xrightarrow{{{b}}} {fmt(s) if s else _EMPTYSET}" for b, s in zip(w, steps)) + "$.",
    )


@quiz("finite-automata")
def subset_bound(rng: random.Random) -> Question:
    n = rng.randint(3, 10)
    return Question(
        prompt=f"An NFA has ${n}$ states. At most how many states can the DFA from the subset construction have?",
        kind="number", answer=2 ** n, placeholder="a whole number",
        solution=f"Each DFA state is a set of NFA states, and there are $2^{{{n}}} = {2 ** n}$ subsets of ${n}$ states. Only the reachable ones are built, so this is an upper bound.",
    )


@quiz("finite-automata")
def product_construction(rng: random.Random) -> Question:
    a, b = rng.randint(2, 7), rng.randint(2, 7)
    op = rng.choice(["intersection", "union"])
    return Question(
        prompt=f"DFAs with ${a}$ and ${b}$ states recognise $L_1$ and $L_2$. How many states does the product construction use for their {op}?",
        kind="number", answer=a * b, placeholder="a whole number",
        solution=(f"The product DFA runs both at once, so its states are pairs $(p, q)$: ${a} \\times {b} = {a * b}$. "
                  f"For the {op}, a pair accepts when {'both' if op == 'intersection' else 'either'} of its parts accept."),
    )


@quiz("finite-automata")
def complement_accepting(rng: random.Random) -> Question:
    n = rng.randint(3, 9)
    k = rng.randint(1, n - 1)
    return Question(
        prompt=f"A DFA (with a move for every state and symbol) has ${n}$ states, ${k}$ of them accepting. How many accepting states does the DFA for the complement language have?",
        kind="number", answer=n - k, placeholder="a whole number",
        solution=f"Swap accepting and non-accepting: the ${n - k}$ states that rejected now accept. This works because a complete DFA has exactly one run on every string.",
    )


# ---------------------------------------------------------------- regular expressions

import itertools  # noqa: E402
import re  # noqa: E402

_REGEXES = [
    ("(a|b)*abb", "strings ending in $abb$"),
    ("a*b*", "some $a$'s followed by some $b$'s"),
    ("(ab)*", "repeats of $ab$"),
    ("(a|b)*a(a|b)", "strings whose second-to-last symbol is $a$"),
    ("b*(ab*ab*)*", "an even number of $a$'s"),
    ("(a|b)*aa(a|b)*", "strings containing $aa$"),
    ("a(a|b)*b", "starting with $a$ and ending with $b$"),
    ("((a|b)(a|b))*", "even length"),
]


def _strings(n: int) -> list[str]:
    return ["".join(p) for p in itertools.product("ab", repeat=n)]


def _rtex(r: str) -> str:
    return r.replace("|", " \\mid ").replace("*", "^*")


@quiz("regular-languages")
def regex_which_matches(rng: random.Random) -> Question:
    r, desc = rng.choice(_REGEXES)
    pool = [s for n in range(2, 6) for s in _strings(n)]
    yes = [s for s in pool if re.fullmatch(r, s)]
    no = [s for s in pool if not re.fullmatch(r, s)]
    good = rng.choice(yes)
    opts = [good] + rng.sample(no, 3)
    rng.shuffle(opts)
    return Question(
        prompt=f"Which string matches the regular expression ${_rtex(r)}$?",
        kind="choice", answer=opts.index(good), choices=[f"`{o}`" for o in opts],
        solution=f"${_rtex(r)}$ describes {desc}. Only `{good}` fits; the others don't.",
    )


@quiz("regular-languages")
def regex_count_length(rng: random.Random) -> Question:
    r, desc = rng.choice(_REGEXES)
    n = rng.randint(3, 5)
    hits = [s for s in _strings(n) if re.fullmatch(r, s)]
    shown = ", ".join(f"`{s}`" for s in hits[:6]) + (", …" if len(hits) > 6 else "")
    return Question(
        prompt=f"How many strings of length exactly ${n}$ over $\\{{a, b\\}}$ match ${_rtex(r)}$?",
        kind="number", answer=len(hits), placeholder="a whole number",
        solution=f"${_rtex(r)}$ describes {desc}. Of the $2^{{{n}}} = {2 ** n}$ strings of length ${n}$, ${len(hits)}$ fit" + (f": {shown}." if hits else "."),
    )


@quiz("regular-languages")
def regex_shortest(rng: random.Random) -> Question:
    r, desc = rng.choice([x for x in _REGEXES if x[0] not in ("a*b*", "(ab)*", "b*(ab*ab*)*", "((a|b)(a|b))*")])
    n = next(k for k in range(0, 8) if any(re.fullmatch(r, s) for s in _strings(k)))
    ex = next(s for s in _strings(n) if re.fullmatch(r, s))
    return Question(
        prompt=f"What is the length of the shortest string that matches ${_rtex(r)}$?",
        kind="number", answer=n, placeholder="a whole number",
        solution=f"${_rtex(r)}$ describes {desc}. The starred parts can be empty, so the shortest match is `{ex}`, of length ${n}$.",
    )


@quiz("regular-languages")
def pumping_count(rng: random.Random) -> Question:
    p = rng.randint(3, 7)
    k = rng.randint(0, p - 1)
    m = rng.randint(1, p - k)
    i = rng.choice([0, 2, 3])
    na = p + (i - 1) * m
    return Question(
        prompt=(f"Proving $\\{{a^nb^n\\}}$ isn't regular with $p = {p}$, you choose $s = a^{{{p}}}b^{{{p}}}$. The adversary splits it with "
                f"$|x| = {k}$ and $|y| = {m}$. How many $a$'s does $xy^{{{i}}}z$ have?"),
        kind="number", answer=na, placeholder="a whole number",
        solution=(f"$|xy| = {k + m} \\le {p}$, so $y$ lies inside the first ${p}$ symbols: $y = a^{{{m}}}$. "
                  f"Pumping to $i = {i}$ changes the number of $a$'s by $({i} - 1)\\times{m}$, giving ${p} {'+' if i > 1 else '-'} {abs(i - 1) * m} = {na}$ $a$'s "
                  f"against ${p}$ $b$'s, so $xy^{{{i}}}z \\notin L$."),
    )


_LANGS = [
    ("\\{a^nb^n : n \\ge 0\\}", False, "It would need to count the $a$'s without bound; pumping $a^pb^p$ breaks it."),
    ("\\{a^nb^m : n, m \\ge 0\\}", True, "It's $a^*b^*$."),
    ("\\{w \\in \\{a,b\\}^* : w \\text{ has an even number of } a\\text{'s}\\}", True, "A two-state DFA tracks the parity of the $a$'s."),
    ("\\{ww : w \\in \\{a,b\\}^*\\}", False, "Pump $s = a^pba^pb$: $y$ is inside the first block of $a$'s, and pumping breaks the two halves apart."),
    ("\\{a^{n^2} : n \\ge 0\\}", False, "The gaps between squares grow without bound, but pumping adds a fixed $|y| \\le p$ each time."),
    ("\\{w : w \\text{ ends in } abb\\}", True, "It's $(a \\mid b)^*abb$."),
    ("\\{a^nb^n : n \\le 100\\}", True, "It's a finite language, and every finite language is regular: list its strings with $\\mid$."),
    ("\\text{balanced brackets}", False, "Intersect with $(^*)^*$ to get $\\{(^n)^n\\}$, which isn't regular."),
    ("\\{w : w \\text{ has equal numbers of } ab \\text{ and } ba \\text{ substrings}\\}", True, "Surprisingly regular: they're equal exactly when $w$ is empty or starts and ends with the same symbol."),
]


@quiz("regular-languages")
def regular_or_not(rng: random.Random) -> Question:
    L, reg, why = rng.choice(_LANGS)
    return Question(
        prompt=f"Is the language ${L}$ regular?",
        kind="choice", answer=0 if reg else 1, choices=["Regular", "Not regular"],
        solution=why,
    )


# ---------------------------------------------------------------- context-free grammars

from functools import lru_cache  # noqa: E402
from math import comb  # noqa: E402


def _generates(rules: dict, start: str, w: str) -> bool:
    @lru_cache(maxsize=None)
    def nt(A: str, i: int, j: int, depth: int = 0) -> bool:
        if depth > 2 * len(w) + 4:
            return False
        return any(seq(tuple(r), 0, i, j, depth) for r in rules[A])

    def seq(r, k, i, j, depth):
        if k == len(r):
            return i == j
        x = r[k]
        if x not in rules:
            return i < j and w[i] == x and seq(r, k + 1, i + 1, j, depth)
        return any(nt(x, i, m, depth + 1) and seq(r, k + 1, m, j, depth) for m in range(i, j + 1))

    return nt(start, 0, len(w))


_CFGS = [
    ({"S": [["a", "S", "b"], []]}, "S \\to aSb \\mid \\varepsilon", "$a^nb^n$: equal numbers of $a$'s then $b$'s", "ab"),
    ({"S": [["a", "S", "a"], ["b", "S", "b"], ["a"], ["b"], []]}, "S \\to aSa \\mid bSb \\mid a \\mid b \\mid \\varepsilon", "palindromes", "ab"),
    ({"S": [["(", "S", ")", "S"], []]}, "S \\to (S)S \\mid \\varepsilon", "balanced brackets", "()"),
    ({"S": [["a", "S", "b", "b"], []]}, "S \\to aSbb \\mid \\varepsilon", "$a^nb^{2n}$", "ab"),
]


def _random_derivation(rules: dict, rng: random.Random, depth: int) -> str:
    def go(A: str, d: int) -> str:
        alts = rules[A]
        rec = [r for r in alts if any(x in rules for x in r)]
        stop = [r for r in alts if not any(x in rules for x in r)]
        r = rng.choice(rec if d < depth else stop)
        return "".join(go(x, d + 1) if x in rules else x for x in r)
    return go("S", 0)


@quiz("context-free-grammars")
def cfg_which_generated(rng: random.Random) -> Question:
    rules, tex, desc, alpha = rng.choice(_CFGS)
    good = ""
    while not 4 <= len(good) <= 9:
        good = _random_derivation(rules, rng, rng.randint(2, 4))
    near = set()
    for _ in range(400):
        if len(near) == 3:
            break
        t = list(good)
        i = rng.randrange(len(t))
        if rng.random() < 0.5 and i + 1 < len(t):
            t[i], t[i + 1] = t[i + 1], t[i]          # swap two neighbours
        elif rng.random() < 0.5:
            t[i] = alpha[1] if t[i] == alpha[0] else alpha[0]   # flip one symbol
        else:
            del t[i]                                  # drop one symbol
        t = "".join(t)
        if t and t not in near and not _generates(rules, "S", t):
            near.add(t)
    while len(near) < 3:
        t = "".join(rng.choice(alpha) for _ in range(len(good)))
        if not _generates(rules, "S", t):
            near.add(t)
    opts = [good] + sorted(near)
    rng.shuffle(opts)
    return Question(
        prompt=f"Which string does the grammar ${tex}$ generate?",
        kind="choice", answer=opts.index(good), choices=[f"`{o}`" for o in opts],
        solution=f"The grammar generates {desc}. Of the options only `{good}` is one.",
    )


@quiz("context-free-grammars")
def cfg_derivation_steps(rng: random.Random) -> Question:
    n = rng.randint(2, 7)
    kind = rng.choice(["anbn", "anb2n"])
    w = "a" * n + "b" * (n if kind == "anbn" else 2 * n)
    rule = "aSb" if kind == "anbn" else "aSbb"
    return Question(
        prompt=f"With the grammar $S \\to {rule} \\mid \\varepsilon$, how many derivation steps does it take to derive `{w}` from $S$?",
        kind="number", answer=n + 1, placeholder="a whole number",
        solution=f"Each use of $S \\to {rule}$ adds one $a$, so you need ${n}$ of them, then one $S \\to \\varepsilon$ to finish: ${n} + 1 = {n + 1}$ steps.",
    )


@quiz("context-free-grammars")
def ambiguous_tree_count(rng: random.Random) -> Question:
    k = rng.randint(3, 6)
    c = comb(2 * k - 2, k - 1) // k
    s = " + ".join(["a"] * k)
    return Question(
        prompt=f"In the ambiguous grammar $E \\to E + E \\mid a$, how many different parse trees does ${s}$ have?",
        kind="number", answer=c, placeholder="a whole number",
        solution=(f"Each tree is a way to fully bracket ${k}$ operands, and the root $+$ can split them anywhere. That's the Catalan number "
                  f"$C_{{{k - 1}}} = \\frac{{1}}{{{k}}}\\binom{{{2 * k - 2}}}{{{k - 1}}} = {c}$."),
    )


@quiz("context-free-grammars")
def precedence_value(rng: random.Random) -> Question:
    a, b, c = rng.randint(2, 9), rng.randint(2, 9), rng.randint(2, 9)
    expr = rng.choice([f"{a}+{b}*{c}", f"{a}*{b}+{c}", f"{a}+{b}*{c}+{a}"])
    val = eval(expr)  # digits and + * only
    return Question(
        prompt=(f"The grammar $E \\to E + T \\mid T$, $T \\to T * F \\mid F$, $F \\to (E) \\mid n$ gives the string ${expr.replace('*', ' * ').replace('+', ' + ')}$ exactly one parse tree. "
                "Evaluating that tree from the leaves up, what value do you get?"),
        kind="number", answer=val, placeholder="a whole number",
        solution=("A $*$ can only be built inside a $T$, so it sits lower in the tree than any $+$ and is evaluated first. "
                  f"So ${expr.replace('*', _TIMES).replace('+', ' + ')} = {val}$, the usual precedence."),
    )


@quiz("context-free-grammars")
def cnf_steps(rng: random.Random) -> Question:
    n = rng.randint(3, 20)
    return Question(
        prompt=f"A grammar is in Chomsky normal form (every rule is $A \\to BC$ or $A \\to a$). How many derivation steps does any string of length ${n}$ take?",
        kind="number", answer=2 * n - 1, placeholder="a whole number",
        solution=(f"Each $A \\to BC$ step adds one nonterminal, so it takes ${n} - 1 = {n - 1}$ of them to get from $S$ to ${n}$ nonterminals. "
                  f"Then ${n}$ steps of $A \\to a$ turn them into terminals. In total ${n - 1} + {n} = {2 * n - 1}$."),
    )


# ---------------------------------------------------------------- Turing machines

_TM_INC = {("right", "0"): ("0", 1, "right"), ("right", "1"): ("1", 1, "right"), ("right", "_"): ("_", -1, "carry"),
           ("carry", "1"): ("0", -1, "carry"), ("carry", "0"): ("1", -1, "accept"), ("carry", "_"): ("1", -1, "accept")}
_TM_ANBN = {("q0", "a"): ("X", 1, "q1"), ("q0", "Y"): ("Y", 1, "q3"), ("q0", "_"): ("_", 1, "accept"),
            ("q1", "a"): ("a", 1, "q1"), ("q1", "Y"): ("Y", 1, "q1"), ("q1", "b"): ("Y", -1, "q2"),
            ("q2", "a"): ("a", -1, "q2"), ("q2", "Y"): ("Y", -1, "q2"), ("q2", "X"): ("X", 1, "q0"),
            ("q3", "Y"): ("Y", 1, "q3"), ("q3", "_"): ("_", 1, "accept")}


def _run_tm(delta: dict, start: str, w: str, cap: int = 10000) -> tuple[str, str, int]:
    tape, head, q, steps = dict(enumerate(w)), 0, start, 0
    while q not in ("accept", "reject") and steps < cap:
        rule = delta.get((q, tape.get(head, "_")))
        if rule is None:
            q = "reject"
            break
        wr, mv, q = rule
        if wr == "_":
            tape.pop(head, None)
        else:
            tape[head] = wr
        head += mv
        steps += 1
    return q, "".join(tape[k] for k in sorted(tape)), steps


@quiz("computability")
def tm_increment_steps(rng: random.Random) -> Question:
    w = "1" + _bits(rng, 2, 6)
    _, out, steps = _run_tm(_TM_INC, "right", w)
    t = len(w) - len(w.rstrip("1"))
    return Question(
        prompt=("The binary +1 machine starts on the leftmost bit. It moves right to the first blank, steps back, then turns trailing 1s into 0s "
                f"moving left, until it writes a 1 and accepts. How many steps does it take on input `{w}`?"),
        kind="number", answer=steps, placeholder="a whole number",
        solution=(f"Moving right over ${len(w)}$ bits and onto the blank takes ${len(w) + 1}$ steps. The carry phase then turns ${t}$ trailing 1s into 0s "
                  f"and writes one 1: ${t + 1}$ more step{'s' if t else ''}. Total ${steps}$, leaving `{out}`, which is ${int(w, 2)} + 1 = {int(out, 2)}$."),
    )


@quiz("computability")
def tm_anbn_accepts(rng: random.Random) -> Question:
    n = rng.randint(1, 4)
    kind = rng.choice(["good", "more_a", "more_b", "mixed"])
    w = {"good": "a" * n + "b" * n, "more_a": "a" * (n + 1) + "b" * n, "more_b": "a" * n + "b" * (n + 1),
         "mixed": "a" * n + "b" + "a" + "b" * (n - 1) if n > 1 else "ba"}[kind]
    q, _, steps = _run_tm(_TM_ANBN, "q0", w)
    why = {"good": "Each pass crosses off one $a$ (as $X$) and one $b$ (as $Y$). When the $a$'s run out, only $Y$'s are left, so it accepts.",
           "more_a": "After every $b$ is crossed off, $q_1$ looks for another $b$ for the extra $a$, reaches a blank and finds no rule, so it rejects.",
           "more_b": "When the $a$'s run out, $q_3$ checks for only $Y$'s but finds an uncrossed $b$, with no rule, so it rejects.",
           "mixed": "An $a$ appears after a $b$. The machine eventually hits a symbol it has no rule for, so it rejects."}[kind]
    return Question(
        prompt=f"Run the $a^nb^n$ machine from the lesson (cross off an $a$, then the matching $b$, and repeat) on `{w}`. Does it accept?",
        kind="choice", answer=0 if q == "accept" else 1, choices=["Accepts", "Rejects"],
        solution=why + f" It halts after ${steps}$ steps.",
    )


_DECIDE = [
    ("Does a given DFA accept a given string?", True, "Simulate the DFA: it always finishes after $|w|$ steps."),
    ("Does a given CFG generate a given string?", True, "Convert to Chomsky normal form and run CYK, which always halts."),
    ("Does a given program halt on a given input?", False, "That's the halting problem."),
    ("Does a given TM accept no strings at all?", False, "Reduce $A_{TM}$ to it, or apply Rice's theorem."),
    ("Does a given TM halt within $1000$ steps on input $w$?", True, "Run it for $1000$ steps and see: a bounded simulation always finishes."),
    ("Do two given TMs recognise the same language?", False, "A non-trivial property of the language, so Rice's theorem applies."),
    ("Is the language of a given TM regular?", False, "Rice's theorem: being regular is a non-trivial property of the language."),
    ("Is a given number prime?", True, "Trial division always terminates."),
    ("Do two given DFAs accept the same language?", True, "Minimise both and compare, or check that the symmetric difference (a product DFA) is empty."),
    ("Is a given CFG ambiguous?", False, "Undecidable: proved by reduction from Post's correspondence problem."),
]


@quiz("computability")
def decidable_or_not(rng: random.Random) -> Question:
    q, dec, why = rng.choice(_DECIDE)
    return Question(
        prompt=q + " Is this problem decidable?",
        kind="choice", answer=0 if dec else 1, choices=["Decidable", "Undecidable"],
        solution=why,
    )


@quiz("computability")
def diagonal_row(rng: random.Random) -> Question:
    n = 4
    T = [[rng.randint(0, 1) for _ in range(n)] for _ in range(n)]
    d = "".join(str(1 - T[i][i]) for i in range(n))
    opts = {d}
    while len(opts) < 4:
        opts.add("".join(rng.choice("01") for _ in range(n)))
    opts = sorted(opts)
    rng.shuffle(opts)
    rows = " \\\\ ".join(f"M_{i + 1} & " + " & ".join(str(x) for x in T[i]) for i in range(n))
    tbl = "\\begin{array}{c|cccc} & w_1 & w_2 & w_3 & w_4 \\\\ \\hline " + rows + " \\end{array}"
    diag = "".join(str(T[i][i]) for i in range(n))
    return Question(
        prompt=f"Entry $(i, j)$ is $1$ if $M_i$ accepts $w_j$. Which row does the diagonal machine $D$ (accept $w_i$ exactly when $M_i$ doesn't) have?  $${tbl}$$",
        kind="choice", answer=opts.index(d), choices=[f"`{o}`" for o in opts],
        solution=f"Read the diagonal, `{diag}`, and flip each bit: `{d}`. It differs from row $i$ in column $i$, so $D$ isn't any $M_i$.",
    )


@quiz("computability")
def reduction_direction(rng: random.Random) -> Question:
    target = rng.choice(["$E_{TM}$ (does $M$ accept nothing?)", "$\\mathrm{REG}_{TM}$ (is $L(M)$ regular?)", "$EQ_{TM}$ (do $M_1$ and $M_2$ accept the same language?)"])
    opts = ["Show $A_{TM} \\le B$: a decider for $B$ would give a decider for $A_{TM}$",
            "Show $B \\le A_{TM}$: a decider for $A_{TM}$ would give a decider for $B$",
            "Show that $B$ is recognisable",
            "Find one input on which every TM loops"]
    order = list(range(4))
    rng.shuffle(order)
    return Question(
        prompt=f"You know $A_{{TM}}$ is undecidable. To prove that $B$ = {target} is undecidable, what do you show?",
        kind="choice", answer=order.index(0), choices=[opts[k] for k in order],
        solution=("Reduce the known hard problem to the new one: if $B$ were decidable, you could decide $A_{TM}$, which is impossible. "
                  "Reducing the other way only shows $B$ is no harder than $A_{TM}$, which proves nothing."),
    )


@quiz("computability")
def count_programs(rng: random.Random) -> Question:
    n = rng.randint(3, 12)
    return Question(
        prompt=f"How many binary strings (possible program encodings) have length at most ${n}$, counting the empty string?",
        kind="number", answer=2 ** (n + 1) - 1, placeholder="a whole number",
        solution=(f"$\\sum_{{k=0}}^{{{n}}} 2^k = 2^{{{n + 1}}} - 1 = {2 ** (n + 1) - 1}$. Listing them by length gives every program a place in a list, "
                  "so there are only countably many programs, but uncountably many languages."),
    )


# ---------------------------------------------------------------- P, NP and NP-completeness

def _g(x) -> str:
    """Group digits with thin commas for KaTeX."""
    return f"{x:,}".replace(",", "{,}")


def _rand_3cnf(rng: random.Random, n: int, m: int) -> list[list[tuple[int, bool]]]:
    return [[(v, rng.random() < 0.5) for v in rng.sample(range(n), 3)] for _ in range(m)]


def _cnf_tex(f) -> str:
    return " \\land ".join("(" + " \\lor ".join(("\\lnot " if neg else "") + f"x_{v + 1}" for v, neg in c) + ")" for c in f)


@quiz("complexity")
def poly_vs_exp(rng: random.Random) -> Question:
    k = rng.choice([2, 3, 4])
    n = next(n for n in range(2, 100) if 2 ** n > n ** k and all(2 ** t > t ** k for t in range(n, n + 50)))
    return Question(
        prompt=f"What is the smallest whole number $n$ from which $2^n > n^{k}$ holds for good (for $n$ and every larger number)?",
        kind="number", answer=n, placeholder="a whole number",
        solution=(f"Compare: $2^{{{n - 1}}} = {_g(2 ** (n - 1))}$, which is not more than ${n - 1}^{k} = {_g((n - 1) ** k)}$; but $2^{{{n}}} = {_g(2 ** n)} > {n}^{k} = {_g(n ** k)}$. "
                  "From there the exponential pulls away for ever: every polynomial is eventually beaten by $2^n$."),
    )


@quiz("complexity")
def sat_certificate(rng: random.Random) -> Question:
    n, m = 4, rng.randint(3, 4)
    f = _rand_3cnf(rng, n, m)
    x = [rng.random() < 0.5 for _ in range(n)]
    ok = [any(x[v] != neg for v, neg in c) for c in f]
    asg = ",\\ ".join(f"x_{v + 1} = {'T' if x[v] else 'F'}" for v in range(n))
    return Question(
        prompt=f"Check this certificate. Does ${asg}$ satisfy $${_cnf_tex(f)}$$",
        kind="choice", answer=0 if all(ok) else 1, choices=["Yes, every clause is true", "No, some clause is false"],
        solution=("Evaluate clause by clause: " + ", ".join(f"clause {i + 1} is {'true' if o else 'false'}" for i, o in enumerate(ok))
                  + (". All true, so it satisfies the formula." if all(ok) else ". A false clause makes the whole AND false.")
                  + " That's one pass over the formula: polynomial time."),
    )


@quiz("complexity")
def sat_to_is_size(rng: random.Random) -> Question:
    n, m = rng.randint(3, 4), rng.randint(3, 5)
    f = _rand_3cnf(rng, n, m)
    lits = [(i, v, neg) for i, c in enumerate(f) for v, neg in c]
    cross = sum(1 for a in range(len(lits)) for b in range(a + 1, len(lits))
                if lits[a][0] != lits[b][0] and lits[a][1] == lits[b][1] and lits[a][2] != lits[b][2])
    what = rng.choice(["edges", "vertices"])
    ans = 3 * m + cross if what == "edges" else 3 * m
    sol = (f"Each of the ${m}$ clauses gives a triangle: ${3 * m}$ vertices" +
           (f" and ${3 * m}$ triangle edges. Add one edge for each pair of complementary literals in different clauses, ${cross}$ of them, so ${3 * m} + {cross} = {ans}$ edges." if what == "edges" else "."))
    return Question(
        prompt=f"The reduction from 3-SAT to Independent Set is applied to $${_cnf_tex(f)}$$ How many {what} does the graph have?",
        kind="number", answer=ans, placeholder="a whole number",
        solution=sol,
    )


@quiz("complexity")
def is_to_vc(rng: random.Random) -> Question:
    n = rng.randint(6, 30)
    k = rng.randint(2, n - 2)
    return Question(
        prompt=f"A graph has ${n}$ vertices and its largest independent set has ${k}$ vertices. What is the size of its smallest vertex cover?",
        kind="number", answer=n - k, placeholder="a whole number",
        solution=(f"$S$ is independent exactly when $V \\setminus S$ touches every edge. So the smallest cover is the complement of the largest independent set: "
                  f"${n} - {k} = {n - k}$."),
    )


_CLASSES = [
    ("Shortest path in a weighted graph (non-negative weights)", 0, "Dijkstra's algorithm runs in polynomial time."),
    ("Does a graph have an Euler circuit?", 0, "Check it's connected and every degree is even."),
    ("Does a graph have a Hamilton cycle?", 1, "A classic NP-complete problem: the cycle is easy to check, but no polynomial algorithm is known."),
    ("Is a graph 2-colourable?", 0, "Breadth-first search tests whether it's bipartite."),
    ("Is a graph 3-colourable?", 1, "NP-complete, even for planar graphs."),
    ("Is a number prime?", 0, "In P since the AKS algorithm (2002)."),
    ("2-SAT: is a CNF formula with two literals per clause satisfiable?", 0, "In P, via strongly connected components of the implication graph."),
    ("3-SAT", 1, "NP-complete (Cook–Levin, then a reduction from SAT)."),
    ("Does a program halt on a given input?", 2, "Undecidable: no algorithm at all, fast or slow."),
    ("Minimum spanning tree", 0, "Kruskal's or Prim's algorithm runs in polynomial time."),
    ("Subset sum: do some of these numbers add up to exactly $t$?", 1, "NP-complete. Dynamic programming is pseudo-polynomial: it's polynomial in $t$, not in the number of digits of $t$."),
    ("Does a graph have a clique of size $k$ ($k$ part of the input)?", 1, "NP-complete: it's Independent Set in the complement graph."),
    ("Maximum matching in a graph", 0, "Edmonds' blossom algorithm runs in polynomial time."),
]


@quiz("complexity")
def classify_problem(rng: random.Random) -> Question:
    q, c, why = rng.choice(_CLASSES)
    return Question(
        prompt=f"{q}. Which describes this problem?",
        kind="choice", answer=c, choices=["In P", "NP-complete", "Undecidable"],
        solution=why,
    )


@quiz("complexity")
def brute_force_time(rng: random.Random) -> Question:
    n = rng.choice([30, 35, 40, 45, 50])
    secs = 2 ** n / 1e9
    days = f" That's about ${secs / 86400:.3g}$ days." if secs > 86400 else ""
    return Question(
        prompt=f"A brute-force SAT solver tries all $2^n$ assignments at $10^9$ per second. How many seconds does it take for $n = {n}$ variables? (Give at least 3 significant figures.)",
        kind="number", answer=secs, placeholder="seconds",
        solution=f"$2^{{{n}}} / 10^9 = {_g(2 ** n)} / 10^9 \\approx {_g(round(secs, 1))}$ seconds.{days} Each extra variable doubles it.",
    )
