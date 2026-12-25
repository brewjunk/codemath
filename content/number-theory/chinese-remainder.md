---
title: Chinese remainder theorem
summary: Solving simultaneous congruences, and why it speeds up RSA.
visualiser: crt
quiz: true
---

## The puzzle

"There are some things. Counted in threes, 2 are left over; in fives, 3 are left over; in sevens, 2 are left over. How many things are there?" (*Sunzi Suanjing*, around the 4th century.) In modern notation:

$$x \equiv 2 \pmod 3, \qquad x \equiv 3 \pmod 5, \qquad x \equiv 2 \pmod 7.$$

## The theorem

!!! idea "Chinese remainder theorem"
    If $m_1, \dots, m_k$ are **pairwise coprime**, then for any residues $a_1, \dots, a_k$ the system $x \equiv a_i \pmod{m_i}$ has a solution, and it is **unique modulo** $M = m_1m_2\cdots m_k$.

Equivalently, the map $x \bmod M \;\mapsto\; (x \bmod m_1, \dots, x \bmod m_k)$ is a **bijection**. Knowing a number mod $M$ is the same as knowing it mod each $m_i$. In the interactive, each coloured row marks one congruence; exactly one column in every block of $M$ has all the dots.

## Solving: two methods

**Method 1, substitution** (good by hand for two congruences): write $x = a_2 + m_2k$, substitute into the first congruence, and solve for $k$ using a [modular inverse](/number-theory/modular-arithmetic).

<div class="example" markdown="1">
#### $x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$

1. From the second, $x = 3 + 5k$.
2. Substitute: $3 + 5k \equiv 2 \pmod 3$, so $2k \equiv -1 \equiv 2 \pmod 3$, giving $k \equiv 1$.
3. $x = 3 + 5 = 8$. Check: $8 = 2\cdot3 + 2$ and $8 = 5 + 3$. ✓
4. Every solution is $x \equiv 8 \pmod{15}$.
</div>

**Method 2, the constructive formula:** let $M_i = M/m_i$ and $y_i = M_i^{-1} \bmod m_i$. Then

$$x \equiv \sum_i a_iM_iy_i \pmod M.$$

Each term $a_iM_iy_i$ is $\equiv a_i$ modulo $m_i$ and $\equiv 0$ modulo every other $m_j$, so the sum hits every target at once.

<div class="example" markdown="1">
#### Sunzi's puzzle

1. $M = 105$. The values of $M_i$ are $35$, $21$ and $15$.
2. The inverses: $35 \equiv 2 \pmod 3$ has inverse $2$; $21 \equiv 1 \pmod 5$ has inverse $1$; $15 \equiv 1 \pmod 7$ has inverse $1$.
3. $x \equiv 2\cdot35\cdot2 + 3\cdot21\cdot1 + 2\cdot15\cdot1 = 140 + 63 + 30 = 233 \equiv 23 \pmod{105}$.
4. Check: $23 = 7\cdot3 + 2 = 4\cdot5 + 3 = 3\cdot7 + 2$. ✓
</div>

## When the moduli aren't coprime

If $g = \gcd(m_1, m_2) > 1$, then $x \equiv a_1 \pmod{m_1}$ and $x \equiv a_2 \pmod{m_2}$ has a solution **iff** $a_1 \equiv a_2 \pmod g$. When it does, the solution is unique mod $\operatorname{lcm}(m_1, m_2)$. Try the moduli $4, 6$ in the interactive.

!!! warning "Common trap"
    Check coprimality before applying the formula: $M_i$ has no inverse mod $m_i$ otherwise. And "unique" means unique **mod $M$**. The solutions are $x_0 + kM$ for every integer $k$, so the question usually asks for the smallest non-negative one.

!!! cs "Why CS cares"
    **RSA-CRT:** decrypting $c^d \bmod pq$ is done as $c^d \bmod p$ and $c^d \bmod q$ (with exponents reduced mod $p - 1$ and $q - 1$), then the results are recombined. That's about 4× faster, and every real RSA implementation does it. The CRT also underlies residue number systems for big-integer arithmetic, secret sharing, the fast Fourier transform over rings, and calendar and cycle problems such as "when do two periodic jobs next coincide?".
