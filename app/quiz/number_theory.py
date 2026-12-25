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
