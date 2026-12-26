from __future__ import annotations

import math
import random

from . import Question, quiz

SMALL_PRIMES = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]


def _pq(rng: random.Random) -> tuple[int, int]:
    p, q = rng.sample(SMALL_PRIMES, 2)
    return min(p, q), max(p, q)


def _pick_e(rng: random.Random, phi: int) -> int:
    choices = [e for e in range(3, min(phi, 60)) if math.gcd(e, phi) == 1]
    return rng.choice(choices)


@quiz("rsa")
def totient(rng: random.Random) -> Question:
    p, q = _pq(rng)
    return Question(
        prompt=f"Bob picks primes $p = {p}$ and $q = {q}$. What is $\\varphi(n)$ for $n = pq$?",
        kind="number",
        answer=(p - 1) * (q - 1),
        placeholder="\u03c6(n)",
        solution=(f"For two distinct primes, $\\varphi(pq) = (p-1)(q-1) = {p - 1}\\times{q - 1} "
                  f"= {(p - 1) * (q - 1)}$."),
    )


@quiz("rsa")
def private_key(rng: random.Random) -> Question:
    p, q = _pq(rng)
    phi = (p - 1) * (q - 1)
    e = _pick_e(rng, phi)
    d = pow(e, -1, phi)
    return Question(
        prompt=(f"With $p = {p}$, $q = {q}$ and public exponent $e = {e}$, find the private "
                f"exponent $d$ (with $0 < d < \\varphi(n)$)."),
        kind="number",
        answer=d,
        placeholder="d",
        solution=(f"$\\varphi(n) = {phi}$. We need $ed \\equiv 1 \\pmod{{{phi}}}$. The extended "
                  f"Euclidean algorithm gives $d = {d}$; check: ${e}\\times{d} = {e * d} = "
                  f"{(e * d) // phi}\\times{phi} + 1$."),
    )


@quiz("rsa")
def encrypt(rng: random.Random) -> Question:
    p, q = _pq(rng)
    n, phi = p * q, (p - 1) * (q - 1)
    e = rng.choice([e for e in (3, 5, 7) if math.gcd(e, phi) == 1] or [_pick_e(rng, phi)])
    m = rng.randint(2, min(n - 1, 20))
    c = pow(m, e, n)
    return Question(
        prompt=(f"Encrypt the message $m = {m}$ with public key $(n, e) = ({n}, {e})$. "
                "What is the ciphertext $c$?"),
        kind="number",
        answer=c,
        placeholder="c",
        solution=f"$$c = m^e \\bmod n = {m}^{{{e}}} \\bmod {n} = {c}.$$",
    )


# ---------------------------------------------------------------------------
# Divisibility & GCD
# ---------------------------------------------------------------------------

def _euclid_lines(a: int, b: int) -> str:
    out = []
    while b:
        out.append(f"{a} = {a // b}\\cdot {b} + {a % b}")
        a, b = b, a % b
    return " \\\\ ".join(out)


@quiz("divisibility-gcd")
def gcd_euclid(rng: random.Random) -> Question:
    g = rng.choice([1, 2, 3, 4, 6, 7, 9, 12, 14, 15, 18, 21])
    while True:
        x, y = rng.randint(5, 40), rng.randint(5, 40)
        if x != y and math.gcd(x, y) == 1:
            break
    a, b = max(x, y) * g, min(x, y) * g
    return Question(
        prompt=f"Use the Euclidean algorithm to find $\\gcd({a}, {b})$.",
        kind="number", answer=g, placeholder="gcd",
        solution=f"$$\\begin{{aligned}}{_euclid_lines(a, b).replace(' = ', ' &= ')}\\end{{aligned}}$$ The last non-zero remainder is ${g}$.",
    )


@quiz("divisibility-gcd")
def lcm_from_gcd(rng: random.Random) -> Question:
    a, b = rng.randint(6, 60), rng.randint(6, 60)
    g = math.gcd(a, b)
    l = a * b // g
    return Question(
        prompt=f"Find $\\operatorname{{lcm}}({a}, {b})$.",
        kind="number", answer=l, placeholder="lcm",
        solution=f"$\\gcd({a}, {b}) = {g}$, and $\\operatorname{{lcm}}(a, b) = \\frac{{ab}}{{\\gcd(a, b)}} = \\frac{{{a * b}}}{{{g}}} = {l}$.",
    )


@quiz("divisibility-gcd")
def count_divisors(rng: random.Random) -> Question:
    primes = rng.sample([2, 3, 5, 7, 11], rng.randint(2, 3))
    exps = [rng.randint(1, 4) for _ in primes]
    n = math.prod(p ** e for p, e in zip(primes, exps))
    while n > 50000:
        exps = [max(1, e - 1) for e in exps]
        n = math.prod(p ** e for p, e in zip(primes, exps))
    fac = " \\cdot ".join(f"{p}^{{{e}}}" if e > 1 else str(p) for p, e in sorted(zip(primes, exps)))
    d = math.prod(e + 1 for e in exps)
    factors = " \\times ".join(f"({e} + 1)" for e in exps)
    return Question(
        prompt=f"How many positive divisors does $n = {n} = {fac}$ have?",
        kind="number", answer=d, placeholder="count",
        solution=(f"A divisor picks each prime's exponent independently, from $0$ up to its power in $n$: "
                  f"${factors} = {d}$."),
    )


# ---------------------------------------------------------------------------
# Modular arithmetic
# ---------------------------------------------------------------------------

@quiz("modular-arithmetic")
def power_mod(rng: random.Random) -> Question:
    n = rng.choice([7, 9, 11, 13, 17, 19, 23, 10, 12])
    a = rng.randint(2, 9)
    e = rng.randint(20, 120)
    ans = pow(a, e, n)
    hint = ""
    if math.gcd(a, n) == 1 and n in (7, 11, 13, 17, 19, 23):
        hint = (f" Since ${n}$ is prime, Fermat gives $a^{{{n - 1}}} \\equiv 1$, so reduce the exponent mod ${n - 1}$: "
                f"${e} \\equiv {e % (n - 1)}$ and ${a}^{{{e}}} \\equiv {a}^{{{e % (n - 1)}}}$.")
    return Question(
        prompt=f"Compute ${a}^{{{e}}} \\bmod {n}$.",
        kind="number", answer=ans, placeholder="0 … " + str(n - 1),
        solution=f"Use repeated squaring, reducing mod ${n}$ at every step.{hint} The result is ${ans}$.",
    )


@quiz("modular-arithmetic")
def modular_inverse(rng: random.Random) -> Question:
    n = rng.choice([7, 11, 13, 17, 19, 23, 26, 29, 31, 37])
    while True:
        a = rng.randint(2, n - 1)
        if math.gcd(a, n) == 1:
            break
    inv = pow(a, -1, n)
    return Question(
        prompt=f"Find the inverse of ${a}$ modulo ${n}$: the $x \\in \\{{0, \\dots, {n - 1}\\}}$ with ${a}x \\equiv 1 \\pmod{{{n}}}$.",
        kind="number", answer=inv, placeholder="x",
        solution=(f"Run extended Euclid on $({n}, {a})$ to write $1 = s\\cdot{n} + t\\cdot{a}$; then $t \\bmod {n}$ is the inverse. "
                  f"Here $x = {inv}$. Check: ${a}\\cdot{inv} = {a * inv} = {a * inv // n}\\cdot{n} + 1$."),
    )


@quiz("modular-arithmetic")
def linear_congruence(rng: random.Random) -> Question:
    n = rng.choice([7, 9, 11, 13, 15, 17, 20, 21])
    while True:
        a = rng.randint(2, n - 1)
        if math.gcd(a, n) == 1:
            break
    x = rng.randint(0, n - 1)
    b = a * x % n
    inv = pow(a, -1, n)
    return Question(
        prompt=f"Solve ${a}x \\equiv {b} \\pmod{{{n}}}$ for $x \\in \\{{0, \\dots, {n - 1}\\}}$.",
        kind="number", answer=x, placeholder="x",
        solution=(f"$\\gcd({a}, {n}) = 1$, so ${a}$ has an inverse: ${a}^{{-1}} \\equiv {inv}$. Multiply both sides: "
                  f"$x \\equiv {inv}\\cdot{b} = {inv * b} \\equiv {x} \\pmod{{{n}}}$."),
    )


# ---------------------------------------------------------------------------
# Classical ciphers
# ---------------------------------------------------------------------------

_ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
_PLAIN = ["MATH", "CODE", "PRIME", "GRAPH", "LOGIC", "PROOF", "TRUTH", "KEY", "CIPHER", "SECRET", "MODULO", "VECTOR"]


def _shift(word: str, f) -> str:
    return "".join(_ALPHA[f(_ALPHA.index(c), i) % 26] for i, c in enumerate(word))


def _word_options(rng: random.Random, good: str, make_bad) -> list[str]:
    opts = {good}
    while len(opts) < 4:
        opts.add(make_bad())
    out = sorted(opts)
    rng.shuffle(out)
    return out


@quiz("classical-ciphers")
def caesar_decrypt(rng: random.Random) -> Question:
    word, k = rng.choice(_PLAIN), rng.randint(1, 25)
    ct = _shift(word, lambda x, i: x + k)
    opts = _word_options(rng, word, lambda: _shift(ct, lambda x, i, s=rng.randint(1, 25): x - s))
    return Question(
        prompt=f"A Caesar cipher with shift ${k}$ produced **{ct}**. What was the plaintext?",
        kind="choice", answer=opts.index(word), choices=opts,
        solution=(f"Decrypt by shifting back: $D(y) = y - {k} \\bmod 26$. "
                  f"For example ${ct[0]} = {_ALPHA.index(ct[0])}$ becomes ${(_ALPHA.index(ct[0]) - k) % 26} = {word[0]}$. Result: **{word}**."),
    )


@quiz("classical-ciphers")
def affine_encrypt(rng: random.Random) -> Question:
    a = rng.choice([3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25])
    b = rng.randint(0, 25)
    ch = rng.choice(_ALPHA)
    x = _ALPHA.index(ch)
    y = (a * x + b) % 26
    return Question(
        prompt=(f"The affine cipher $E(x) = {a}x + {b} \\bmod 26$ uses $A = 0, B = 1, \\dots, Z = 25$. "
                f"Which number does the letter **{ch}** encrypt to?"),
        kind="number", answer=y, placeholder="0 … 25",
        solution=f"${ch} = {x}$, so $E({x}) = {a}\\cdot{x} + {b} = {a * x + b} \\equiv {y} \\pmod{{26}}$, the letter **{_ALPHA[y]}**.",
    )


@quiz("classical-ciphers")
def vigenere_encrypt(rng: random.Random) -> Question:
    word = rng.choice([w for w in _PLAIN if len(w) >= 4])
    key = rng.choice(["KEY", "ABC", "LEMON", "CAT", "DOG", "SUN"])
    ks = [_ALPHA.index(c) for c in key]
    ct = _shift(word, lambda x, i: x + ks[i % len(ks)])
    opts = _word_options(rng, ct, lambda: _shift(word, lambda x, i, s=rng.randint(1, 25): x + s + ks[i % len(ks)] * (i % 2)))
    return Question(
        prompt=f"Encrypt **{word}** with the Vigenère key **{key}**.",
        kind="choice", answer=opts.index(ct), choices=opts,
        solution=(f"Repeat the key under the message ({(key * 4)[:len(word)]}) and add letter values mod 26. "
                  f"For example ${word[0]} + {key[0]} = {_ALPHA.index(word[0])} + {ks[0]} \\equiv {(_ALPHA.index(word[0]) + ks[0]) % 26} = {ct[0]}$. "
                  f"Result: **{ct}**."),
    )


# ---------------------------------------------------------------------------
# Error-correcting codes
# ---------------------------------------------------------------------------

@quiz("error-correcting-codes")
def hamming_distance(rng: random.Random) -> Question:
    n = rng.randint(7, 12)
    a = [rng.randint(0, 1) for _ in range(n)]
    d = rng.randint(1, min(5, n))
    flip = set(rng.sample(range(n), d))
    b = [x ^ (i in flip) for i, x in enumerate(a)]
    sa, sb = "".join(map(str, a)), "".join(map(str, b))
    return Question(
        prompt=f"What is the Hamming distance between `{sa}` and `{sb}`?",
        kind="number", answer=d, placeholder="distance",
        solution=f"Count the positions where they differ ({', '.join(str(i + 1) for i in sorted(flip))}): distance ${d}$. Equivalently, the number of 1s in their XOR.",
    )


def _hamming74(d):
    c = [0] * 8
    c[3], c[5], c[6], c[7] = d
    c[1] = c[3] ^ c[5] ^ c[7]
    c[2] = c[3] ^ c[6] ^ c[7]
    c[4] = c[5] ^ c[6] ^ c[7]
    return c


@quiz("error-correcting-codes")
def hamming_syndrome(rng: random.Random) -> Question:
    d = [rng.randint(0, 1) for _ in range(4)]
    c = _hamming74(d)
    err = rng.randint(0, 7)
    r = c[:]
    if err:
        r[err] ^= 1
    s1 = r[1] ^ r[3] ^ r[5] ^ r[7]
    s2 = r[2] ^ r[3] ^ r[6] ^ r[7]
    s4 = r[4] ^ r[5] ^ r[6] ^ r[7]
    syn = s1 + 2 * s2 + 4 * s4
    word = "".join(map(str, r[1:]))
    return Question(
        prompt=(f"A Hamming(7,4) codeword (parity bits at positions 1, 2, 4) arrives as `{word}`. Which position is in error? "
                f"Answer $0$ if none."),
        kind="number", answer=syn, placeholder="0 … 7",
        solution=(f"Check each parity group: positions $\\{{1,3,5,7\\}}$ give ${s1}$, $\\{{2,3,6,7\\}}$ give ${s2}$, "
                  f"$\\{{4,5,6,7\\}}$ give ${s4}$. Read the syndrome as binary $s_4s_2s_1 = {s4}{s2}{s1}_2 = {syn}$"
                  + (". No error." if syn == 0 else f", so flip bit {syn}.")),
    )


@quiz("error-correcting-codes")
def detect_correct(rng: random.Random) -> Question:
    dmin = rng.randint(2, 9)
    ask = rng.choice(["detect", "correct"])
    ans = dmin - 1 if ask == "detect" else (dmin - 1) // 2
    return Question(
        prompt=f"A code has minimum distance $d_{{\\min}} = {dmin}$. Up to how many bit errors can it always **{ask}**?",
        kind="number", answer=ans, placeholder="errors",
        solution=("Detect: any $d_{\\min} - 1$ flips can't turn one codeword into another, so detection is guaranteed for "
                  f"${dmin - 1}$ errors. Correct: the received word stays closest to the original if errors $\\le \\lfloor (d_{{\\min}}-1)/2 \\rfloor = {(dmin - 1) // 2}$. "
                  f"So the answer is ${ans}$."),
    )


# ---------------------------------------------------------------- Chinese remainder theorem

_CRT_PAIRS = [(3, 5), (3, 7), (4, 5), (4, 7), (5, 7), (5, 8), (7, 9), (5, 9), (8, 9), (7, 11)]


@quiz("chinese-remainder")
def crt_two(rng: random.Random) -> Question:
    m1, m2 = rng.choice(_CRT_PAIRS)
    a1, a2 = rng.randrange(m1), rng.randrange(m2)
    M = m1 * m2
    x = next(v for v in range(M) if v % m1 == a1 and v % m2 == a2)
    y1 = pow(m2, -1, m1)
    return Question(
        prompt=f"Find the smallest non-negative $x$ with $x \\equiv {a1} \\pmod{{{m1}}}$ and $x \\equiv {a2} \\pmod{{{m2}}}$.",
        kind="number", answer=x, placeholder="x",
        solution=(f"Since $\\gcd({m1}, {m2}) = 1$, there is a unique solution mod ${M}$. Write $x = {a2} + {m2}k$ and require "
                  f"${a2} + {m2}k \\equiv {a1} \\pmod{{{m1}}}$, i.e. $k \\equiv {(a1 - a2) % m1}\\cdot{y1} \\equiv {((a1 - a2) * y1) % m1} \\pmod{{{m1}}}$ "
                  f"(using ${m2}^{{-1}} \\equiv {y1} \\bmod {m1}$). So $x = {a2} + {m2}\\cdot{((a1 - a2) * y1) % m1} = {x}$. "
                  f"Check: ${x} \\bmod {m1} = {x % m1}$ and ${x} \\bmod {m2} = {x % m2}$."),
    )


@quiz("chinese-remainder")
def crt_three(rng: random.Random) -> Question:
    ms = rng.choice([(3, 4, 5), (2, 3, 5), (3, 5, 7), (2, 5, 7), (3, 4, 7)])
    rs = [rng.randrange(m) for m in ms]
    M = ms[0] * ms[1] * ms[2]
    x = next(v for v in range(M) if all(v % m == r for m, r in zip(ms, rs)))
    parts = [(m, M // m, pow(M // m % m, -1, m), r) for m, r in zip(ms, rs)]
    return Question(
        prompt=("Solve the system, giving the smallest non-negative solution:\n\n$$" +
                " \\qquad ".join(f"x \\equiv {r} \\pmod{{{m}}}" for m, r in zip(ms, rs)) + "$$"),
        kind="number", answer=x, placeholder="x",
        solution=(f"$M = {M}$. For each modulus take $M_i = M/m_i$ and $y_i = M_i^{{-1}} \\bmod m_i$: "
                  + ", ".join(f"$M_{{{i + 1}}} = {Mi},\\ y_{{{i + 1}}} = {yi}$" for i, (m, Mi, yi, r) in enumerate(parts))
                  + f". Then $x \\equiv " + " + ".join(f"{r}\\cdot{Mi}\\cdot{yi}" for m, Mi, yi, r in parts)
                  + f" = {sum(r * Mi * yi for m, Mi, yi, r in parts)} \\equiv {x} \\pmod{{{M}}}$."),
    )


@quiz("chinese-remainder")
def crt_count(rng: random.Random) -> Question:
    m1, m2 = rng.choice([(4, 6), (6, 9), (6, 10), (8, 12), (9, 15), (10, 15), (3, 8), (5, 6), (4, 9)])
    g = math.gcd(m1, m2)
    if rng.random() < 0.5:
        a1 = rng.randrange(m1); a2 = (a1 % g) + g * rng.randrange(m2 // g)
    else:
        a1, a2 = rng.randrange(m1), rng.randrange(m2)
    L = m1 * m2 // g
    n = sum(1 for v in range(L) if v % m1 == a1 and v % m2 == a2)
    return Question(
        prompt=(f"How many solutions does $x \\equiv {a1} \\pmod{{{m1}}}$, $x \\equiv {a2} \\pmod{{{m2}}}$ have with "
                f"$0 \\le x < {L}$?"),
        kind="number", answer=n, placeholder="count",
        solution=(f"$\\gcd({m1}, {m2}) = {g}$. "
                  + (f"The moduli are coprime, so the CRT gives exactly one solution mod ${L}$." if g == 1 else
                     f"A solution exists iff $a_1 \\equiv a_2 \\pmod{{{g}}}$: here ${a1} \\bmod {g} = {a1 % g}$ and ${a2} \\bmod {g} = {a2 % g}$. "
                     + (f"They agree, so there is exactly one solution mod $\\operatorname{{lcm}} = {L}$." if n else "They differ, so there are **no** solutions."))),
    )


# ---------------------------------------------------------------- primes & primality

def _is_prime(n: int) -> bool:
    return n > 1 and all(n % d for d in range(2, math.isqrt(n) + 1))


@quiz("primality")
def prime_or_not(rng: random.Random) -> Question:
    cands = [n for n in range(101, 400) if n % 2 and n % 5 and n % 3]
    n = rng.choice(cands)
    p = _is_prime(n)
    f = next((d for d in range(2, math.isqrt(n) + 1) if n % d == 0), None)
    return Question(
        prompt=f"Is ${n}$ prime?",
        kind="choice", choices=["Prime", "Composite"], answer=0 if p else 1,
        solution=(f"Trial division only needs primes up to $\\sqrt{{{n}}} \\approx {math.sqrt(n):.1f}$. "
                  + (f"None of them divide ${n}$, so it is **prime**." if p else f"${f}$ divides it: ${n} = {f}\\times{n // f}$, so it is **composite**.")),
    )


@quiz("primality")
def prime_count(rng: random.Random) -> Question:
    lo = rng.choice([1, 10, 20, 30, 40, 50, 60, 70, 80, 90])
    hi = lo + rng.choice([10, 20, 30])
    ps = [n for n in range(lo, hi + 1) if _is_prime(n)]
    return Question(
        prompt=f"How many primes are there between ${lo}$ and ${hi}$ inclusive?",
        kind="number", answer=len(ps), placeholder="count",
        solution=f"Sieve the range. The primes are {', '.join(f'${p}$' for p in ps) or 'none'}: ${len(ps)}$ of them.",
    )


@quiz("primality")
def fermat_witness(rng: random.Random) -> Question:
    n = rng.choice([15, 21, 25, 33, 35, 39, 49, 51, 55, 65, 77, 85, 91, 341, 561])
    a = rng.choice([a for a in range(2, 8) if math.gcd(a, n) == 1])
    r = pow(a, n - 1, n)
    return Question(
        prompt=(f"Compute $a^{{n-1}} \\bmod n$ for $a = {a}$, $n = {n}$. (Fermat's test: if the result isn't $1$, then $n$ is certainly composite.)"),
        kind="number", answer=r, placeholder=f"{a}^{n - 1} mod {n}",
        solution=(f"By fast exponentiation, ${a}^{{{n - 1}}} \\equiv {r} \\pmod{{{n}}}$. "
                  + (f"Since this isn't $1$, ${a}$ is a **Fermat witness**: ${n}$ is composite." if r != 1 else
                     f"It equals $1$, so ${n}$ passes for base ${a}$ even though ${n}$ is composite: ${a}$ is a **Fermat liar**"
                     + (". In fact $561 = 3\\cdot11\\cdot17$ is a Carmichael number, which fools every coprime base." if n == 561 else "."))),
    )


@quiz("primality")
def miller_rabin_decompose(rng: random.Random) -> Question:
    n = rng.choice([13, 17, 29, 41, 49, 57, 65, 73, 97, 113, 161, 193, 257, 561])
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    return Question(
        prompt=f"Miller–Rabin writes $n - 1 = 2^s d$ with $d$ odd. For $n = {n}$, what is $s$?",
        kind="number", answer=s, placeholder="s",
        solution=f"${n - 1} = 2^{{{s}}}\\times{d}$ with ${d}$ odd, so $s = {s}$ and $d = {d}$. The test then passes if $a^d \\equiv 1$, or if $-1$ appears among $a^d, a^{{2d}}, \\dots, a^{{2^{{s-1}}d}}$.",
    )


# ---------------------------------------------------------------- Diffie–Hellman

_DH = [(23, 5), (23, 7), (29, 2), (31, 3), (37, 2), (41, 6), (43, 3), (47, 5)]


@quiz("diffie-hellman")
def dh_public(rng: random.Random) -> Question:
    p, g = rng.choice(_DH)
    a = rng.randint(3, p - 3)
    A = pow(g, a, p)
    return Question(
        prompt=f"Public parameters $p = {p}$ and $g = {g}$. Alice picks secret $a = {a}$. What does she send, $A = g^a \\bmod p$?",
        kind="number", answer=A, placeholder="A",
        solution=f"$A = {g}^{{{a}}} \\bmod {p} = {A}$. Use square-and-multiply: ${a} = {bin(a)[2:]}_2$.",
    )


@quiz("diffie-hellman")
def dh_shared(rng: random.Random) -> Question:
    p, g = rng.choice(_DH)
    a, b = rng.randint(3, p - 3), rng.randint(3, p - 3)
    A, B = pow(g, a, p), pow(g, b, p)
    K = pow(B, a, p)
    return Question(
        prompt=(f"$p = {p}$, $g = {g}$. Alice's secret is $a = {a}$, and Bob publicly sends $B = {B}$. "
                "What shared secret $K$ does Alice compute?"),
        kind="number", answer=K, placeholder="K",
        solution=(f"$K = B^a \\bmod p = {B}^{{{a}}} \\bmod {p} = {K}$. Bob gets the same from $A^b$, with $A = {A}$ and $b = {b}$: "
                  f"${A}^{{{b}}} \\bmod {p} = {pow(A, b, p)}$. Both equal $g^{{ab}}$."),
    )


@quiz("diffie-hellman")
def discrete_log(rng: random.Random) -> Question:
    p, g = rng.choice([(11, 2), (13, 2), (17, 3), (19, 2), (23, 5)])
    x = rng.randint(2, p - 2)
    y = pow(g, x, p)
    pw = ", ".join(f"{g}^{{{k}}} \\equiv {pow(g, k, p)}" for k in range(1, x + 1))
    return Question(
        prompt=f"Solve the discrete logarithm: find $x$ with $1 \\le x < {p - 1}$ and ${g}^x \\equiv {y} \\pmod{{{p}}}$.",
        kind="number", answer=x, placeholder="x",
        solution=(f"Brute force through the powers: ${pw}$. So $x = {x}$. For real primes ($\\approx 2^{{2048}}$) this search is infeasible, "
                  "and that's what makes Diffie–Hellman secure."),
    )


@quiz("diffie-hellman")
def primitive_root(rng: random.Random) -> Question:
    p = rng.choice([7, 11, 13, 17, 19, 23])
    g = rng.randint(2, p - 2)
    order = next(k for k in range(1, p) if pow(g, k, p) == 1)
    return Question(
        prompt=f"What is the order of ${g}$ modulo ${p}$, the smallest $k \\ge 1$ with ${g}^k \\equiv 1 \\pmod{{{p}}}$?",
        kind="number", answer=order, placeholder="order",
        solution=(f"Powers: " + ", ".join(f"${g}^{{{k}}} \\equiv {pow(g, k, p)}$" for k in range(1, order + 1))
                  + f". So the order is ${order}$, which divides $p - 1 = {p - 1}$, as it must. "
                  + ("It's a **primitive root**: its powers generate every nonzero residue." if order == p - 1 else "It is not a primitive root.")),
    )


# ---------------------------------------------------------------- extra question types for the core topics

@quiz("divisibility-gcd")
def bezout_x(rng: random.Random) -> Question:
    while True:
        a, b = rng.randint(10, 80), rng.randint(10, 80)
        g = math.gcd(a, b)
        if a != b and g < min(a, b):
            break
    m = b // g
    x = next(x for x in range(1, m + 1) if (a * x - g) % b == 0) if m > 1 else 1
    y = (g - a * x) // b
    return Question(
        prompt=f"Find the smallest **positive** integer $x$ for which some integer $y$ gives ${a}x + {b}y = \\gcd({a}, {b})$.",
        kind="number", answer=x, placeholder="x",
        solution=(f"$\\gcd({a}, {b}) = {g}$. Extended Euclid gives one solution, and the others are $x + {m}t$, $y - {a // g}t$, "
                  f"so $x$ is unique mod ${m}$. The smallest positive one is $x = {x}$, with $y = {y}$: ${a}\\cdot{x} + {b}\\cdot({y}) = {g}$."),
    )


@quiz("modular-arithmetic")
def euler_phi(rng: random.Random) -> Question:
    n = rng.choice([12, 15, 16, 18, 20, 24, 27, 30, 36, 45, 49, 60, 72, 100])
    ph = sum(1 for k in range(1, n + 1) if math.gcd(k, n) == 1)
    fac, m, p = [], n, 2
    while m > 1:
        if m % p == 0:
            e = 0
            while m % p == 0:
                m //= p
                e += 1
            fac.append((p, e))
        p += 1
    ftex = " \\cdot ".join(f"{p}^{{{e}}}" if e > 1 else str(p) for p, e in fac)
    prod = " \\cdot ".join(f"\\left(1 - \\tfrac1{{{p}}}\\right)" for p, _ in fac)
    return Question(
        prompt=f"Compute Euler's totient $\\varphi({n})$: how many of $1, \\dots, {n}$ are coprime to ${n}$?",
        kind="number", answer=ph, placeholder="φ(n)",
        solution=f"${n} = {ftex}$, so $\\varphi({n}) = {n}{prod} = {ph}$.",
    )


@quiz("classical-ciphers")
def frequency_key(rng: random.Random) -> Question:
    k = rng.randint(1, 25)
    top = _ALPHA[(4 + k) % 26]
    return Question(
        prompt=(f"In a long Caesar-encrypted English text, the most frequent ciphertext letter is **{top}**. "
                "Assuming it stands for **E**, what is the shift $k$ (with $0 \\le k < 26$)?"),
        kind="number", answer=k, placeholder="k",
        solution=(f"E is position $4$ and {top} is position ${_ALPHA.index(top)}$, so $k \\equiv {_ALPHA.index(top)} - 4 \\equiv {k} \\pmod{{26}}$. "
                  "Frequency analysis breaks any monoalphabetic cipher, because it preserves letter frequencies."),
    )


@quiz("rsa")
def decrypt(rng: random.Random) -> Question:
    p, q = _pq(rng)
    n, phi = p * q, (p - 1) * (q - 1)
    e = _pick_e(rng, phi)
    d = pow(e, -1, phi)
    m = rng.randint(2, min(n - 1, 30))
    c = pow(m, e, n)
    return Question(
        prompt=(f"RSA with $p = {p}$, $q = {q}$, $e = {e}$. The ciphertext is $c = {c}$. "
                "Decrypt it to find $m$. (Compute $d$ first.)"),
        kind="number", answer=m, placeholder="m",
        solution=(f"$n = {n}$ and $\\varphi(n) = {phi}$, so $d = {e}^{{-1}} \\bmod {phi} = {d}$. "
                  f"Then $m = c^d \\bmod n = {c}^{{{d}}} \\bmod {n} = {m}$. Check: ${m}^{{{e}}} \\bmod {n} = {c}$."),
    )


@quiz("error-correcting-codes")
def hamming_parity_bits(rng: random.Random) -> Question:
    k = rng.choice([4, 8, 11, 16, 26, 32, 57, 64, 100])
    r = next(r for r in range(1, 12) if 2 ** r >= k + r + 1)
    return Question(
        prompt=f"A Hamming code protects ${k}$ data bits against any single-bit error. What is the fewest parity bits $r$ it needs?",
        kind="number", answer=r, placeholder="r",
        solution=(f"The $r$-bit syndrome must name each of the $k + r$ positions or say \"no error\": $2^r \\ge k + r + 1$. "
                  f"$r = {r}$ works ($2^{{{r}}} = {2 ** r} \\ge {k + r + 1}$), but $r = {r - 1}$ doesn't ($2^{{{r - 1}}} = {2 ** (r - 1)} < {k + r}$). "
                  f"So the code is $({k + r}, {k})$."),
    )


# ---------------------------------------------------------------- linear codes (matrix form)

_G74 = [(1, 1, 1, 0, 0, 0, 0), (1, 0, 0, 1, 1, 0, 0), (0, 1, 0, 1, 0, 1, 0), (1, 1, 0, 1, 0, 0, 1)]
_GTEX = "\\begin{pmatrix} 1&1&1&0&0&0&0 \\\\ 1&0&0&1&1&0&0 \\\\ 0&1&0&1&0&1&0 \\\\ 1&1&0&1&0&0&1 \\end{pmatrix}"
_HTEX = "\\begin{pmatrix} 0&0&0&1&1&1&1 \\\\ 0&1&1&0&0&1&1 \\\\ 1&0&1&0&1&0&1 \\end{pmatrix}"


def _bits(v) -> str:
    return "".join(map(str, v))


@quiz("error-correcting-codes")
def encode_with_generator(rng: random.Random) -> Question:
    d = tuple(rng.randint(0, 1) for _ in range(4))
    if not any(d):
        d = (0, 1, 1, 0)
    c = tuple(sum(d[j] * _G74[j][i] for j in range(4)) % 2 for i in range(7))
    rows = [j + 1 for j in range(4) if d[j]]
    xor = " \\oplus ".join(_bits(_G74[j - 1]) for j in rows)
    return Question(
        prompt=f"Hamming(7,4) has generator matrix $G = {_GTEX}$. Encode the data $\\mathbf d = {_bits(d)}$ as $\\mathbf c = \\mathbf dG$ (mod 2).",
        kind="vector", answer=c, placeholder="seven bits, e.g. 0110011",
        solution=(f"$\\mathbf dG$ is the XOR of the rows of $G$ where $\\mathbf d$ has a $1$ (rows ${', '.join(map(str, rows))}$): "
                  f"${xor} = {_bits(c)}$."),
    )


@quiz("error-correcting-codes")
def syndrome_matrix(rng: random.Random) -> Question:
    d = tuple(rng.randint(0, 1) for _ in range(4))
    c = [sum(d[j] * _G74[j][i] for j in range(4)) % 2 for i in range(7)]
    pos = rng.randint(1, 7)
    r = c[:]
    r[pos - 1] ^= 1
    s = (pos >> 2 & 1, pos >> 1 & 1, pos & 1)
    ones = [i + 1 for i in range(7) if r[i]]
    cols = " \\oplus ".join(f"{i >> 2 & 1}{i >> 1 & 1}{i & 1}" for i in ones) or "000"
    return Question(
        prompt=f"With $H = {_HTEX}$, compute the syndrome $\\mathbf s = H\\mathbf r^{{\\mathsf T}}$ for the received word $\\mathbf r = {_bits(r)}$.",
        kind="vector", answer=s, placeholder="three bits, e.g. 101",
        solution=(f"$H\\mathbf r^{{\\mathsf T}}$ is the XOR of the columns of $H$ where $\\mathbf r$ has a $1$ (positions ${', '.join(map(str, ones))}$): "
                  f"${cols} = {_bits(s)}$. That's ${pos}$ in binary, so bit ${pos}$ was flipped."),
    )


@quiz("error-correcting-codes")
def min_weight_distance(rng: random.Random) -> Question:
    # a random small linear code: span of 2 or 3 random generators of length 6
    while True:
        k = rng.randint(2, 3)
        gens = [tuple(rng.randint(0, 1) for _ in range(6)) for _ in range(k)]
        words = set()
        for mask in range(1, 2 ** k):
            w = [0] * 6
            for j in range(k):
                if mask >> j & 1:
                    w = [a ^ b for a, b in zip(w, gens[j])]
            words.add(tuple(w))
        if (0,) * 6 not in words and len(words) == 2 ** k - 1:
            break
    dmin = min(sum(w) for w in words)
    listing = ", ".join(sorted(_bits(w) for w in words))
    return Question(
        prompt=f"A linear code has nonzero codewords ${listing}$ (plus $000000$). What is its minimum distance?",
        kind="number", answer=dmin, placeholder="a whole number",
        solution=(f"For a linear code, $d_{{\\min}}$ is the smallest weight of a nonzero codeword: the weights are "
                  f"${', '.join(str(sum(w)) for w in sorted(words))}$, so $d_{{\\min}} = {dmin}$. "
                  f"It detects ${dmin - 1}$ and corrects ${(dmin - 1) // 2}$ error{'s' if (dmin - 1) // 2 != 1 else ''}."),
    )


@quiz("error-correcting-codes")
def hamming_family(rng: random.Random) -> Question:
    r = rng.randint(3, 7)
    n, k = 2 ** r - 1, 2 ** r - 1 - r
    ask = rng.choice(["n", "k"])
    return Question(
        prompt=(f"The Hamming code with ${r}$ check bits uses every nonzero ${r}$-bit column in its parity-check matrix $H$. "
                + ("What is its length $n$?" if ask == "n" else "How many data bits $k$ does each codeword carry?")),
        kind="number", answer=n if ask == "n" else k, placeholder="a whole number",
        solution=(f"There are $2^{{{r}}} - 1 = {n}$ nonzero columns, so $n = {n}$, and $k = n - r = {k}$: a $[{n}, {k}]$ code "
                  f"with rate ${k}/{n} \\approx {k / n:.3f}$."),
    )


@quiz("error-correcting-codes")
def is_codeword(rng: random.Random) -> Question:
    d = tuple(rng.randint(0, 1) for _ in range(4))
    c = [sum(d[j] * _G74[j][i] for j in range(4)) % 2 for i in range(7)]
    ok = rng.random() < 0.5
    if not ok:
        c[rng.randint(0, 6)] ^= 1
    syn = 0
    for i, b in enumerate(c, 1):
        if b:
            syn ^= i
    s = f"{syn >> 2 & 1}{syn >> 1 & 1}{syn & 1}"
    return Question(
        prompt=f"Is $\\mathbf r = {_bits(c)}$ a codeword of Hamming(7,4), whose parity-check matrix is $H = {_HTEX}$?",
        kind="choice", answer=0 if ok else 1, choices=["Yes", "No"],
        solution=(f"Compute $H\\mathbf r^{{\\mathsf T}} = {s}$. " +
                  ("It's zero, so $\\mathbf r$ satisfies every check: a codeword." if ok else f"It's nonzero, so $\\mathbf r$ isn't a codeword; the nearest one differs in bit ${syn}$.")),
    )
