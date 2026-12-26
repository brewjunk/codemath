from __future__ import annotations

import math
import random

from . import Question, quiz


def _phi(n: int) -> int:
    return sum(1 for k in range(1, n + 1) if math.gcd(k, n) == 1)


# ---------------------------------------------------------------- groups

@quiz("groups")
def order_in_zn(rng: random.Random) -> Question:
    n = rng.choice([6, 8, 9, 10, 12, 15, 18, 20, 24])
    a = rng.randint(1, n - 1)
    o = n // math.gcd(a, n)
    return Question(
        prompt=f"What is the order of ${a}$ in the group $(\\mathbb Z_{{{n}}}, +)$?",
        kind="number", answer=o, placeholder="order",
        solution=(f"The order is the smallest $k \\ge 1$ with $k\\cdot{a} \\equiv 0 \\pmod{{{n}}}$. That is $\\frac{{n}}{{\\gcd(a, n)}} = \\frac{{{n}}}{{{math.gcd(a, n)}}} = {o}$. "
                  f"Check: ${o}\\times{a} = {o * a} = {o * a // n}\\times{n}$."),
    )


_STRUCTS = [
    ("(\\mathbb Z, +)", True, "closed, associative, identity $0$, inverse $-a$"),
    ("(\\mathbb Z, \\times)", False, "$2$ has no multiplicative inverse in $\\mathbb Z$"),
    ("(\\mathbb N, +)", False, "no inverses: there's no natural number $n$ with $3 + n = 0$"),
    ("(\\mathbb Q \\setminus \\{0\\}, \\times)", True, "identity $1$, inverse $1/q$, and the product of nonzero rationals is nonzero"),
    ("(\\{\\text{odd integers}\\}, +)", False, "not closed: odd + odd is even (and there's no identity)"),
    ("(\\{\\text{even integers}\\}, +)", True, "closed, identity $0$, inverse $-a$ is even"),
    ("(\\mathbb Z_6 \\setminus \\{0\\}, \\times \\bmod 6)", False, "not closed: $2\\times3 \\equiv 0$, which is not in the set"),
    ("(\\mathbb Z_7 \\setminus \\{0\\}, \\times \\bmod 7)", True, "$7$ is prime, so every nonzero residue has an inverse"),
    ("(\\{1, -1, i, -i\\}, \\times)", True, "closed (these are the 4th roots of unity), identity $1$, inverses $1/z = \\bar z$"),
    ("(\\text{all } 2\\times2 \\text{ real matrices}, \\times)", False, "singular matrices (det $= 0$) have no inverse"),
    ("(\\text{invertible } 2\\times2 \\text{ matrices}, \\times)", True, "$\\det(AB) = \\det A\\det B \\ne 0$, so closed; identity $I$; inverse $A^{-1}$"),
    ("(\\mathbb R, -)", False, "subtraction isn't associative: $(1 - 2) - 3 \\ne 1 - (2 - 3)$"),
]


@quiz("groups")
def is_group(rng: random.Random) -> Question:
    s, ok, why = rng.choice(_STRUCTS)
    return Question(
        prompt=f"Is ${s}$ a group?",
        kind="choice", choices=["Yes", "No"], answer=0 if ok else 1,
        solution=("**Yes**: " if ok else "**No**: ") + why + ". A group needs closure, associativity, an identity and inverses.",
    )


@quiz("groups")
def lagrange(rng: random.Random) -> Question:
    n = rng.choice([12, 15, 18, 20, 24, 30, 36])
    divs = [d for d in range(1, n + 1) if n % d == 0]
    bad = rng.choice([d for d in range(2, n) if n % d])
    pool = [d for d in divs if d != 1]
    opts = rng.sample(pool, min(3, len(pool))) + [bad]
    rng.shuffle(opts)
    return Question(
        prompt=f"A group $G$ has order ${n}$. Which of these **cannot** be the order of a subgroup of $G$?",
        kind="choice", choices=[f"${o}$" for o in opts], answer=opts.index(bad),
        solution=(f"**Lagrange's theorem:** the order of a subgroup divides $|G|$. The divisors of ${n}$ are "
                  f"${', '.join(map(str, divs))}$, and ${bad}$ is not among them."),
    )


@quiz("groups")
def generators_count(rng: random.Random) -> Question:
    n = rng.choice([5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20])
    gens = [k for k in range(1, n) if math.gcd(k, n) == 1]
    return Question(
        prompt=f"How many elements generate the cyclic group $(\\mathbb Z_{{{n}}}, +)$?",
        kind="number", answer=len(gens), placeholder="count",
        solution=(f"$k$ generates $\\mathbb Z_{{{n}}}$ iff its order $\\frac{{{n}}}{{\\gcd(k, {n})}}$ is ${n}$, i.e. $\\gcd(k, {n}) = 1$. "
                  f"Those are ${', '.join(map(str, gens))}$: $\\varphi({n}) = {len(gens)}$ generators."),
    )


@quiz("groups")
def dihedral_product(rng: random.Random) -> Question:
    n = rng.choice([3, 4, 5, 6])
    a, b = rng.randrange(n), rng.randrange(1, n)
    k = (a - b) % n
    lab = lambda e, f: ("e" if e == 0 and not f else ("" if e == 0 else ("r" if e == 1 else f"r^{{{e}}}")) + ("s" if f else ""))
    ans = lab(k, 1)
    opts = list(dict.fromkeys([ans, lab((a + b) % n, 1), lab((a - b) % n, 0), lab((b - a) % n, 1), lab((a + b) % n, 0)]))[:4]
    rng.shuffle(opts)
    return Question(
        prompt=(f"In the dihedral group $D_{{{n}}}$ (rotation $r$ by $360°/{n}$, reflection $s$, with $srs = r^{{-1}}$), "
                f"simplify ${lab(a, 1)}\\,{lab(b, 0)}$, applying the right-hand factor first."),
        kind="choice", choices=[f"${o}$" for o in opts], answer=opts.index(ans),
        solution=(f"Use $s\\,r^{{b}} = r^{{-b}}s$: ${lab(a, 1)}\\,{lab(b, 0)} = r^{{{a}}}(s\\,r^{{{b}}}) = r^{{{a}}}r^{{-{b}}}s = r^{{{a - b}}}s = {ans}$ "
                  f"(exponents mod ${n}$). Rotations and reflections don't commute: that's why $D_{{{n}}}$ is non-abelian."),
    )


# ---------------------------------------------------------------- rings & fields

@quiz("rings-fields")
def is_field(rng: random.Random) -> Question:
    n = rng.choice([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 21, 23, 25, 29])
    prime = all(n % d for d in range(2, math.isqrt(n) + 1))
    zd = next(((a, n // a) for a in range(2, n) if n % a == 0), None)
    return Question(
        prompt=f"Is $\\mathbb Z_{{{n}}}$ (integers mod ${n}$) a field?",
        kind="choice", choices=["Yes", "No"], answer=0 if prime else 1,
        solution=(f"$\\mathbb Z_n$ is a field iff $n$ is prime. " + (f"${n}$ is prime, so every nonzero element has an inverse: **yes**." if prime else
                  f"${n}$ is composite: ${zd[0]}\\times{zd[1]} \\equiv 0 \\pmod{{{n}}}$, so these are zero divisors and have no inverses. **No**.")),
    )


@quiz("rings-fields")
def zero_divisors(rng: random.Random) -> Question:
    n = rng.choice([6, 8, 9, 10, 12, 14, 15, 16, 18, 20])
    zd = [a for a in range(1, n) if math.gcd(a, n) > 1]
    return Question(
        prompt=f"How many nonzero zero divisors does $\\mathbb Z_{{{n}}}$ have? (Nonzero $a$ such that $ab \\equiv 0$ for some nonzero $b$.)",
        kind="number", answer=len(zd), placeholder="count",
        solution=(f"In $\\mathbb Z_n$, every nonzero element is either a unit ($\\gcd(a, n) = 1$) or a zero divisor ($\\gcd > 1$). "
                  f"So the count is $(n - 1) - \\varphi(n) = {n - 1} - {_phi(n)} = {len(zd)}$: ${', '.join(map(str, zd))}$."),
    )


def _ptex(v: int) -> str:
    t = [("1" if i == 0 else "x" if i == 1 else f"x^{{{i}}}") for i in range(7, -1, -1) if v >> i & 1]
    return " + ".join(t) or "0"


def _pexpr(v: int) -> str:
    t = [("1" if i == 0 else "x" if i == 1 else f"x**{i}") for i in range(7, -1, -1) if v >> i & 1]
    return " + ".join(t) or "0"


def _clmul(a: int, b: int) -> int:
    r = 0
    for i in range(8):
        if b >> i & 1:
            r ^= a << i
    return r


def _mod(v: int, m: int, deg: int) -> int:
    for i in range(15, deg - 1, -1):
        if v >> i & 1:
            v ^= m << (i - deg)
    return v


@quiz("rings-fields")
def gf8_multiply(rng: random.Random) -> Question:
    a, b = rng.randint(2, 7), rng.randint(2, 7)
    prod = _clmul(a, b)
    r = _mod(prod, 0b1011, 3)
    return Question(
        prompt=(f"In $\\mathrm{{GF}}(8) = \\mathbb Z_2[x]/(x^3 + x + 1)$, compute $({_ptex(a)})({_ptex(b)})$. "
                "Give a polynomial of degree less than 3."),
        kind="expr", answer=_pexpr(r), placeholder="e.g. x^2 + 1",
        solution=(f"Multiply with coefficients mod 2 (so $x^k + x^k = 0$): $({_ptex(a)})({_ptex(b)}) = {_ptex(prod)}$. "
                  f"Reduce using $x^3 = x + 1$ (and $x^4 = x^2 + x$): the result is ${_ptex(r)}$."),
    )


@quiz("rings-fields")
def gf256_xtime(rng: random.Random) -> Question:
    a = rng.randint(0x10, 0xff)
    r = (a << 1) ^ (0x11b if a & 0x80 else 0)
    wrong = sorted({(a << 1) & 0xff, r ^ 0x1b, (a >> 1), r}, key=lambda v: rng.random())
    wrong = list(dict.fromkeys(wrong))
    while len(wrong) < 4:
        wrong.append(rng.randint(0, 255))
        wrong = list(dict.fromkeys(wrong))
    return Question(
        prompt=(f"In AES's field $\\mathrm{{GF}}(2^8)$ (reduction polynomial $x^8 + x^4 + x^3 + x + 1$, i.e. `0x11b`), "
                f"compute `0x02` · `0x{a:02x}`."),
        kind="choice", choices=[f"`0x{v:02x}`" for v in wrong], answer=wrong.index(r),
        solution=(f"Multiplying by $x$ shifts left one bit: `0x{a:02x}` → `0x{a << 1:03x}`. "
                  + (f"The top bit overflowed (degree 8), so XOR with `0x11b`: result `0x{r:02x}`." if a & 0x80 else
                     f"No overflow past bit 7, so there's nothing to reduce: result `0x{r:02x}`.")),
    )


@quiz("rings-fields")
def gf2_poly_add(rng: random.Random) -> Question:
    a, b = rng.randint(3, 15), rng.randint(3, 15)
    while a == b:
        b = rng.randint(3, 15)
    r = a ^ b
    return Question(
        prompt=f"Add these polynomials in $\\mathbb Z_2[x]$: $({_ptex(a)}) + ({_ptex(b)})$.",
        kind="expr", answer=_pexpr(r), placeholder="polynomial",
        solution=(f"Coefficients are mod 2, so equal terms cancel ($x^k + x^k = 2x^k = 0$). Addition is XOR of the bit patterns: "
                  f"`{a:04b}` ⊕ `{b:04b}` = `{r:04b}`, giving ${_ptex(r)}$."),
    )


# ---------------------------------------------------------------- homomorphisms

_HOMS = [
    "$x \\mapsto 3x$ from $(\\mathbb Z, +)$ to $(\\mathbb Z, +)$",
    "$x \\mapsto x \\bmod 5$ from $(\\mathbb Z, +)$ to $(\\mathbb Z_5, +)$",
    "$A \\mapsto \\det A$ from invertible $2 \\times 2$ matrices under $\\times$ to $(\\mathbb R \\setminus \\{0\\}, \\times)$",
    "$x \\mapsto e^x$ from $(\\mathbb R, +)$ to $(\\mathbb R_{>0}, \\times)$",
    "$x \\mapsto \\ln x$ from $(\\mathbb R_{>0}, \\times)$ to $(\\mathbb R, +)$",
    "$x \\mapsto x \\bmod 2$ from $(\\mathbb Z_6, +)$ to $(\\mathbb Z_2, +)$",
]
_NON_HOMS = [
    ("$x \\mapsto x + 1$ from $(\\mathbb Z, +)$ to $(\\mathbb Z, +)$", "it sends $0$ to $1$, not to the identity"),
    ("$x \\mapsto x^2$ from $(\\mathbb Z, +)$ to $(\\mathbb Z, +)$", "$(1 + 1)^2 = 4$ but $1^2 + 1^2 = 2$"),
    ("$x \\mapsto 2^x$ from $(\\mathbb Z, +)$ to $(\\mathbb Q, +)$", "it sends $0$ to $2^0 = 1$, not to the identity $0$: $2^{0 + 0} = 1$ but $2^0 + 2^0 = 2$"),
    ("$A \\mapsto A^{\\mathsf T}$ from invertible $2 \\times 2$ matrices under $\\times$ to themselves", "$(AB)^{\\mathsf T} = B^{\\mathsf T}A^{\\mathsf T}$, which is generally not $A^{\\mathsf T}B^{\\mathsf T}$"),
    ("$x \\mapsto \\lvert x\\rvert$ from $(\\mathbb R, +)$ to $(\\mathbb R, +)$", "$\\lvert 1 + (-1)\\rvert = 0$ but $\\lvert 1\\rvert + \\lvert -1\\rvert = 2$"),
    ("$A \\mapsto \\det A$ from $2 \\times 2$ matrices under $+$ to $(\\mathbb R, +)$", "$\\det(I + I) = 4$ but $\\det I + \\det I = 2$"),
    ("$x \\mapsto x \\bmod 4$ from $(\\mathbb Z_6, +)$ to $(\\mathbb Z_4, +)$", "$4$ doesn't divide $6$: $3 + 3 = 0$ in $\\mathbb Z_6$, but $3 + 3 = 2 \\ne 0$ in $\\mathbb Z_4$"),
]


@quiz("homomorphisms")
def which_is_homomorphism(rng: random.Random) -> Question:
    good = rng.choice(_HOMS)
    bad = rng.sample(_NON_HOMS, 3)
    choices = [good] + [b[0] for b in bad]
    order = rng.sample(range(4), 4)
    why = "; ".join(f"{b[0].split(' from ')[0]} fails: {b[1]}" for b in bad)
    return Question(
        prompt="Which of these maps is a homomorphism?",
        kind="choice", answer=order.index(0), choices=[choices[i] for i in order],
        solution=f"{good} satisfies $\\varphi(ab) = \\varphi(a)\\varphi(b)$ with each side's own operation. The others: {why}.",
    )


@quiz("homomorphisms")
def kernel_of_multiply(rng: random.Random) -> Question:
    n = rng.choice([6, 8, 9, 10, 12, 15, 18, 20, 24])
    k = rng.choice([d for d in range(2, n) if math.gcd(d, n) > 1])
    g = math.gcd(k, n)
    ask_image = rng.random() < 0.5
    ker = [x for x in range(n) if k * x % n == 0]
    ans = n // g if ask_image else g
    ker_txt = ", ".join(map(str, ker))
    return Question(
        prompt=f"$\\varphi: \\mathbb Z_{{{n}}} \\to \\mathbb Z_{{{n}}}$, $\\varphi(x) = {k}x \\bmod {n}$, is a homomorphism. How many elements are in its {'image' if ask_image else 'kernel'}?",
        kind="number", answer=ans, placeholder="a whole number",
        solution=(f"The kernel is the $x$ with ${k}x \\equiv 0 \\pmod{{{n}}}$: $\\{{{ker_txt}\\}}$, the multiples of ${n}/\\gcd({k}, {n}) = {n // g}$. That's $\\gcd({k}, {n}) = {g}$ elements. "
                  + (f"By the first isomorphism theorem, $\\lvert\\operatorname{{im}}\\varphi\\rvert = {n}/{g} = {n // g}$." if ask_image else "")),
    )


@quiz("homomorphisms")
def first_iso_count(rng: random.Random) -> Question:
    cases = [  # (G description, |G|, |ker|, what)
        ("$\\det$ on the invertible $2 \\times 2$ matrices over $\\mathbb Z_3$, a group of order $48$, onto $\\mathbb Z_3^* = \\{1, 2\\}$", 48, None, 2),
        ("the sign map from $S_4$ (order $24$) onto $\\{\\pm1\\}$", 24, None, 2),
        ("the sign map from $S_5$ (order $120$) onto $\\{\\pm1\\}$", 120, None, 2),
        ("$x \\mapsto x \\bmod 4$ from $\\mathbb Z_{24}$ onto $\\mathbb Z_4$", 24, None, 4),
        ("$x \\mapsto x \\bmod 6$ from $\\mathbb Z_{30}$ onto $\\mathbb Z_6$", 30, None, 6),
        ("a homomorphism from a group of order $60$ onto a group of order $5$", 60, None, 5),
    ]
    desc, G, _, im = rng.choice(cases)
    ans = G // im
    return Question(
        prompt=f"How many elements are in the kernel of {desc}?",
        kind="number", answer=ans, placeholder="a whole number",
        solution=f"The map is onto, so $\\lvert\\operatorname{{im}}\\varphi\\rvert = {im}$. By the first isomorphism theorem, $\\lvert\\ker\\varphi\\rvert = \\lvert G\\rvert / \\lvert\\operatorname{{im}}\\varphi\\rvert = {G}/{im} = {ans}$.",
    )


@quiz("homomorphisms")
def hom_from_generator(rng: random.Random) -> Question:
    n = rng.choice([4, 6, 8, 10, 12])
    m = rng.choice([d for d in (2, 3, 4, 5, 6, 8, 10, 12) if math.gcd(n, d) > 1])
    g = math.gcd(n, m)
    c = rng.choice([c for c in range(1, m) if n * c % m == 0])   # phi(1) = c needs n*c = 0 mod m
    x = rng.randint(2, n - 1)
    ans = c * x % m
    return Question(
        prompt=f"$\\varphi: \\mathbb Z_{{{n}}} \\to \\mathbb Z_{{{m}}}$ is a homomorphism with $\\varphi(1) = {c}$. What is $\\varphi({x})$?",
        kind="number", answer=ans, placeholder="a number",
        solution=(f"$\\varphi({x}) = \\varphi(1 + \\cdots + 1) = {x}\\,\\varphi(1) = {x} \\cdot {c} = {c * x} \\equiv {ans} \\pmod{{{m}}}$. "
                  f"(The choice $\\varphi(1) = {c}$ is allowed because ${n} \\cdot {c} \\equiv 0 \\pmod{{{m}}}$: ${n}$ copies of $1$ make $0$, so their images must too. "
                  f"There are $\\gcd({n}, {m}) = {g}$ such homomorphisms in all.)"),
    )


@quiz("homomorphisms")
def hom_count(rng: random.Random) -> Question:
    n, m = rng.sample([2, 3, 4, 5, 6, 8, 9, 10, 12, 15], 2)
    g = math.gcd(n, m)
    ok = [c for c in range(m) if n * c % m == 0]
    return Question(
        prompt=f"How many homomorphisms are there from $\\mathbb Z_{{{n}}}$ to $\\mathbb Z_{{{m}}}$?",
        kind="number", answer=g, placeholder="a whole number",
        solution=(f"A homomorphism is fixed by $c = \\varphi(1)$, and $c$ works exactly when ${n}c \\equiv 0 \\pmod{{{m}}}$. "
                  f"The solutions are $c \\in \\{{{', '.join(map(str, ok))}\\}}$: $\\gcd({n}, {m}) = {g}$ of them."
                  + (" Only the trivial map, since the orders are coprime." if g == 1 else "")),
    )


_PAIRS_ISO = [
    ("$\\mathbb Z_4$ and $\\mathbb Z_5^*$", "$x \\mapsto 2^x \\bmod 5$ is an isomorphism"),
    ("$\\mathbb Z_6$ and $\\mathbb Z_2 \\times \\mathbb Z_3$", "$x \\mapsto (x \\bmod 2, x \\bmod 3)$ is an isomorphism (the Chinese remainder theorem)"),
    ("$\\mathbb Z_8^*$ and $V_4$", "every non-identity element of $\\mathbb Z_8^* = \\{1, 3, 5, 7\\}$ squares to $1$, just like $V_4$"),
    ("$\\mathbb Z_7^*$ and $\\mathbb Z_6$", "$3$ generates $\\mathbb Z_7^*$, so it is cyclic of order $6$"),
    ("$(\\mathbb R, +)$ and $(\\mathbb R_{>0}, \\times)$", "$x \\mapsto e^x$ is an isomorphism"),
]
_PAIRS_NOT = [
    ("$\\mathbb Z_4$ and $V_4$", "$\\mathbb Z_4$ has an element of order $4$ and $V_4$ doesn't"),
    ("$\\mathbb Z_6$ and $D_3$", "$\\mathbb Z_6$ is abelian and $D_3$ isn't"),
    ("$\\mathbb Z_8^*$ and $\\mathbb Z_4$", "$\\mathbb Z_8^*$ has no element of order $4$"),
    ("$\\mathbb Z_{12}^*$ and $\\mathbb Z_4$", "$\\mathbb Z_{12}^* = \\{1, 5, 7, 11\\}$ has no element of order $4$"),
    ("$\\mathbb Z_4 \\times \\mathbb Z_2$ and $\\mathbb Z_8$", "$\\mathbb Z_8$ has an element of order $8$; in $\\mathbb Z_4 \\times \\mathbb Z_2$ every element has order at most $4$"),
    ("$\\mathbb Z_5$ and $\\mathbb Z_6$", "they have different orders, so there's no bijection at all"),
]


@quiz("homomorphisms")
def which_isomorphic(rng: random.Random) -> Question:
    want_iso = rng.random() < 0.6
    if want_iso:
        good, others = rng.choice(_PAIRS_ISO), rng.sample(_PAIRS_NOT, 3)
    else:
        good, others = rng.choice(_PAIRS_NOT), rng.sample(_PAIRS_ISO, 3)
    opts = [good] + others
    order = rng.sample(range(4), 4)
    return Question(
        prompt=f"Which pair of groups is {'isomorphic' if want_iso else '**not** isomorphic'}?",
        kind="choice", answer=order.index(0), choices=[opts[i][0] for i in order],
        solution=f"{good[0]}: {good[1]}. " + " ".join(f"{o[0]}: {o[1]}." for o in others),
    )
