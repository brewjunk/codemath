---
title: Rings & finite fields
summary: Rings, fields, integers mod p, polynomial arithmetic and GF(2ⁿ).
visualiser: fields
quiz: true
---

## Rings

A **ring** $(R, +, \times)$ has two operations:

- $(R, +)$ is an abelian group, with identity $0$;
- $\times$ is associative and has an identity $1$ (on this site, rings always have a $1$);
- multiplication **distributes** over addition on both sides: $a(b + c) = ab + ac$ and $(a + b)c = ac + bc$.

Examples: $\mathbb Z$; $\mathbb Z_n$; polynomials $\mathbb R[x]$; $n\times n$ matrices, which form a non-commutative ring. A ring needn't have multiplicative inverses.

**Zero divisors** are nonzero $a$ and $b$ with $ab = 0$. In $\mathbb Z_{10}$, $2\times5 = 0$. A zero divisor can never have an inverse: if $a^{-1}$ existed, then $b = a^{-1}ab = 0$.

## Fields

A **field** is a commutative ring with $1 \ne 0$ in which every **nonzero** element has a multiplicative inverse. You can add, subtract, multiply and divide (except by zero). Examples: $\mathbb Q$, $\mathbb R$ and $\mathbb C$, but not $\mathbb Z$.

!!! idea "Key idea"
    $\mathbb Z_n$ is a field **if and only if $n$ is prime.** If $n = ab$ with $1 < a, b < n$, then $a$ and $b$ are zero divisors. If $p$ is prime, Bézout gives every $a \not\equiv 0$ an inverse, since $\gcd(a, p) = 1$. Slide $n$ in the interactive and watch the red zero divisors appear and disappear.

## Polynomials over a field

Write $F[x]$ for the polynomials in $x$ with coefficients in $F$. For example, $\mathbb R[x]$ has real coefficients and $\mathbb Z_2[x]$ has bit coefficients. With coefficients in a field, $F[x]$ behaves like the integers. There is division with remainder, a Euclidean algorithm, and unique factorisation. An **irreducible** polynomial plays the role of a prime: it is non-constant and can't be written as a product of two polynomials of lower degree.

Over $\mathbb Z_2$, arithmetic is especially simple: coefficients are bits, and **addition is XOR**, because $1 + 1 = 0$, so $x^k + x^k = 0$. The **characteristic** of a ring is the smallest $n \ge 1$ with $\underbrace{1 + \cdots + 1}_{n} = 0$ (or $0$ if there's none). $\mathbb Z_2$ and every field built from it have characteristic $2$, while $\mathbb Q$ and $\mathbb R$ have characteristic $0$.

## Finite fields

!!! idea "The classification"
    A finite field with $q$ elements exists **iff $q = p^n$ is a prime power**, and it is unique up to isomorphism. It's written $\mathrm{GF}(p^n)$ or $\mathbb F_{p^n}$. To build it, take polynomials over $\mathbb Z_p$ modulo an irreducible polynomial of degree $n$.

So there's a field with 8 elements, but **not** $\mathbb Z_8$, which has zero divisors. Instead, $\mathrm{GF}(8) = \mathbb Z_2[x]/(x^3 + x + 1)$. Read the notation "$/(m(x))$" as "work mod $m(x)$", just as $\mathbb Z/(n)$ is $\mathbb Z_n$: you keep only remainders after dividing by $m(x)$. Its elements are $0, 1, x, x + 1, x^2, \dots, x^2 + x + 1$.

<div class="example" markdown="1">
#### Multiplying in $\mathrm{GF}(8)$

1. Compute $(x^2 + 1)(x + 1) = x^3 + x^2 + x + 1$.
2. Reduce using $x^3 = x + 1$ (from $x^3 + x + 1 = 0$, since minus is plus mod 2).
3. $x^3 + x^2 + x + 1 = (x + 1) + x^2 + x + 1 = x^2$, because the $x$ terms and the $1$s cancel.
4. So $(x^2 + 1)(x + 1) = x^2$ in $\mathrm{GF}(8)$.
</div>

<div class="example" markdown="1">
#### Invert $a = x^2 + x + 1$ in $\mathrm{GF}(8)$ with the Euclidean algorithm

1. Divide $m = x^3 + x + 1$ by $a$. Over $\mathbb Z_2$, $(x + 1)(x^2 + x + 1) = x^3 + 1$, so $m = (x + 1)\,a + x$.
2. Divide $a$ by the remainder $x$: $a = (x + 1)\,x + 1$. The remainder is $1$, so $\gcd = 1$ and an inverse exists.
3. Back-substitute, remembering that minus is plus: $1 = a + (x + 1)\,x = a + (x + 1)\big(m + (x + 1)a\big) = (x + 1)\,m + \big(1 + (x + 1)^2\big)a$.
4. Mod $m$ the first term vanishes, and $1 + (x + 1)^2 = 1 + x^2 + 1 = x^2$. So $a^{-1} = x^2$.
5. Check: $x^2(x^2 + x + 1) = x^4 + x^3 + x^2$. With $x^3 = x + 1$ and $x^4 = x^2 + x$, this is $(x^2 + x) + (x + 1) + x^2 = 1$. ✓
</div>

## Bytes as field elements

A byte $b_7\cdots b_0$ is the polynomial $b_7x^7 + \cdots + b_0$. AES uses $\mathrm{GF}(2^8)$ with $m(x) = x^8 + x^4 + x^3 + x + 1$ (`0x11b`).

- **Addition** is XOR.
- **Multiplication by $x$** (`xtime`) shifts left. If bit 8 is set, XOR with `0x11b`.
- **General multiplication** uses shift-and-XOR (carry-less multiplication), then reduction.

<div class="example" markdown="1">
#### The FIPS-197 example

1. Compute `0x57` · `0x83`, that is $(x^6 + x^4 + x^2 + x + 1)(x^7 + x + 1)$.
2. The carry-less product is $x^{13} + x^{11} + x^9 + x^8 + x^6 + x^5 + x^4 + x^3 + 1$ (`0x2b79`).
3. Reduce mod $m(x)$, using $x^8 \equiv x^4 + x^3 + x + 1$: the result is $x^7 + x^6 + 1$ = `0xc1`.
4. Step through the bit-level working in the interactive's $\mathrm{GF}(2^8)$ mode.
</div>

!!! warning "Common trap"
    In characteristic 2, $-1 = 1$, so subtraction is the same as addition. And $(a + b)^2 = a^2 + b^2$, because the cross term $2ab$ vanishes. Don't carry when multiplying bytes: `0x02` · `0x80` is not `0x100`; it is reduced to `0x1b`.

!!! cs "Why CS cares"
    AES's S-box is the inverse map in $\mathrm{GF}(2^8)$ (with $0 \mapsto 0$) followed by a fixed affine transformation over $\mathbb Z_2$, and MixColumns is matrix multiplication over the field. Reed–Solomon codes (QR codes, CDs, RAID-6, deep-space links) evaluate polynomials over $\mathrm{GF}(2^8)$. CRC checksums are polynomial remainders over $\mathbb Z_2$. Elliptic-curve cryptography works over $\mathbb F_p$ or $\mathbb F_{2^n}$, and GCM authentication multiplies in $\mathrm{GF}(2^{128})$, which is why CPUs have carry-less multiply instructions.
