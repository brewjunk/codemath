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
