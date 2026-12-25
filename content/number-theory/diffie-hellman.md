---
title: Diffie–Hellman & discrete logs
summary: Agreeing on a secret in public, and the problem that keeps it safe.
visualiser: dh
quiz: true
---

## The problem

Alice and Bob have never met, and everything they say travels over a channel Eve can read. Can they agree on a secret key? In 1976 Diffie and Hellman showed that they can, using nothing more than [modular exponentiation](/number-theory/modular-arithmetic).

## The protocol

1. **Public:** a large prime $p$ and a **generator** $g$: a number whose powers $g, g^2, g^3, \dots \bmod p$ run through every nonzero residue. (These are the *primitive roots*, below.)
2. Alice picks a secret $a$ and sends $A = g^a \bmod p$.
3. Bob picks a secret $b$ and sends $B = g^b \bmod p$.
4. Alice computes $B^a = g^{ab}$, and Bob computes $A^b = g^{ab}$. They now share $K = g^{ab} \bmod p$.

!!! idea "Key idea"
    Exponentiation commutes, $(g^a)^b = (g^b)^a$, so both sides reach the same value. Eve sees $g^a$ and $g^b$, but combining them only gives $g^{a+b}$, not $g^{ab}$.

<div class="example" markdown="1">
#### Small numbers

1. $p = 23$ and $g = 5$. Alice picks $a = 6$; Bob picks $b = 15$.
2. $A = 5^6 \bmod 23 = 8$, and $B = 5^{15} \bmod 23 = 19$.
3. Alice: $19^6 \bmod 23 = 2$. Bob: $8^{15} \bmod 23 = 2$.
4. The shared secret is $K = 2$. Eve saw $23$, $5$, $8$ and $19$.
</div>

## Discrete logarithms

To find $K$, Eve could recover $a$ from $A = g^a \bmod p$. That's the **discrete logarithm problem**.

- **Forward is easy:** square-and-multiply computes $g^a \bmod p$ in $O(\log a)$ multiplications.
- **Backward is hard:** no known classical algorithm solves it in polynomial time. The best (the number field sieve) is sub-exponential, so a 2048-bit $p$ is out of reach.

The *Powers of g* view shows why: $g^1, g^2, g^3, \dots$ jump around the residues with no visible pattern.

## Choosing $g$: orders and primitive roots

The **order** of $g$ mod $p$ is the smallest $k \ge 1$ with $g^k \equiv 1$. It always divides $p - 1$, and the proof takes three lines:

1. Fermat's little theorem gives $g^{p-1} \equiv 1$.
2. Divide: $p - 1 = qk + r$ with $0 \le r < k$. Then $1 \equiv g^{p-1} = (g^k)^q\,g^r \equiv 1^q g^r = g^r$.
3. $k$ is the *smallest* positive power giving $1$, and $r < k$. So $r$ can't be positive: $r = 0$, and $k$ divides $p - 1$.

This is a special case of Lagrange's theorem in [Groups](/algebra/groups). If the order is exactly $p - 1$, then $g$ is a **primitive root**: its powers visit every nonzero residue. A $g$ of small order means few possible keys, which makes Eve's job easy.

<div class="example" markdown="1">
#### Orders mod 11

1. Powers of $2$ mod 11: $2, 4, 8, 5, 10, 9, 7, 3, 6, 1$. The order is $10$, so $2$ is a primitive root.
2. Powers of $3$ mod 11: $3, 9, 5, 4, 1$. The order is $5$, so $3$ only reaches 5 residues.
3. Both orders divide $p - 1 = 10$, as the argument above guarantees.
</div>

!!! warning "Common trap"
    Plain Diffie–Hellman is **unauthenticated**. A man-in-the-middle, Mallory, can run one exchange with Alice and another with Bob, then relay and read everything. Real protocols (TLS, SSH, Signal) sign the exchanged values, or bind them to certificates. Diffie–Hellman gives secrecy against *passive* eavesdroppers only.

!!! cs "Why CS cares"
    Every HTTPS connection today runs ephemeral Diffie–Hellman, usually over elliptic curves (X25519) rather than $\mathbb Z_p^*$ (the nonzero residues mod $p$, under multiplication). That gives **forward secrecy**: stealing the server's long-term key later doesn't decrypt past sessions. The group theory behind it is in [Groups](/algebra/groups). Shor's algorithm would break discrete logs on a large quantum computer, which is why post-quantum key exchange (ML-KEM) is being deployed now.
