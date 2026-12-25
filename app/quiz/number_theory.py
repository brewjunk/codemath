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
        prompt=f"A code has minimum distance $d = {dmin}$. Up to how many bit errors can it always **{ask}**?",
        kind="number", answer=ans, placeholder="errors",
        solution=("Detect: any $d - 1$ flips can't turn one codeword into another, so detection is guaranteed for "
                  f"${dmin - 1}$ errors. Correct: the received word stays closest to the original if errors $\\le \\lfloor (d-1)/2 \\rfloor = {(dmin - 1) // 2}$. "
                  f"So the answer is ${ans}$."),
    )
