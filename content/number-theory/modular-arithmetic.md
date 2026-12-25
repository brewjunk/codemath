---
title: Modular arithmetic
summary: Clock arithmetic, inverses, Fermat's little theorem.
visualiser: modclock
quiz: true
---

## Clock arithmetic

Nine o'clock plus five hours is two o'clock. That's arithmetic **modulo 12**: you only keep the remainder.

$$a \equiv b \pmod n \quad\iff\quad n \mid (a - b).$$

Read it as "$a$ is congruent to $b$ mod $n$". (In logic, $\equiv$ means logical equivalence. Here it always comes with a modulus.) Two numbers are congruent when they leave the same remainder on division by $n$. The values $\{0, 1, \dots, n-1\}$ are written $\mathbb Z_n$.

## Reduce whenever you like

!!! idea "Key idea"
    Congruence respects $+$, $-$ and $\times$. If $a \equiv a'$ and $b \equiv b'$, then $a + b \equiv a' + b'$ and $ab \equiv a'b'$ (mod $n$). So you can **reduce at every step** and the numbers stay small.

<div class="example" markdown="1">
#### The last digit of $7^{100}$

1. The last digit is the value mod 10. The powers of 7 mod 10 are $7, 9, 3, 1, 7, \dots$
2. They repeat every 4 steps, because $7^4 \equiv 1$.
3. $100 = 4\cdot 25$, so $7^{100} = (7^4)^{25} \equiv 1^{25} = 1$.
4. The last digit is **1**, found without computing an 85-digit number.
</div>

For large exponents, **repeated squaring** computes $a^e \bmod n$ in at most about $2\log_2 e$ multiplications, so $O(\log e)$. Square to get $a, a^2, a^4, a^8, \dots$, reducing each time, then multiply together the powers that make up $e$ in binary.

<div class="example" markdown="1">
#### $3^{45} \bmod 7$ by repeated squaring

1. In binary, $45 = 101101_2 = 32 + 8 + 4 + 1$.
2. Square repeatedly, reducing each time: $3^1 \equiv 3$, $3^2 = 9 \equiv 2$, $3^4 \equiv 2^2 = 4$, $3^8 \equiv 4^2 = 16 \equiv 2$, $3^{16} \equiv 4$ and $3^{32} \equiv 2$.
3. Multiply the ones you need: $3^{45} = 3^{32}\cdot3^8\cdot3^4\cdot3^1 \equiv 2\cdot2\cdot4\cdot3 = 48 \equiv 6$.
4. That took 5 squarings and 3 multiplications instead of 44 multiplications. Fermat, below, gives a quick check: $3^6 \equiv 1$ and $45 = 6\cdot7 + 3$, so $3^{45} \equiv 3^3 = 27 \equiv 6$. ✓
</div>

## Division and inverses

Division is the tricky operation. An **inverse** of $a$ mod $n$ is an $x$ with $ax \equiv 1$.

$$a \text{ has an inverse mod } n \quad\iff\quad \gcd(a, n) = 1.$$

Open *Table & inverses* in the interactive. A row contains a dark cell (a product $\equiv 1$) exactly when $a$ is coprime to $n$. Set $n$ to a prime and every non-zero row has one. Set $n = 12$ and only $1, 5, 7, 11$ do. Find inverses with the extended Euclidean algorithm.

<div class="example" markdown="1">
#### Solve $4x \equiv 3 \pmod{11}$

1. $\gcd(4, 11) = 1$, so $4$ is invertible mod 11.
2. $4\cdot 3 = 12 \equiv 1$, so $4^{-1} \equiv 3$.
3. Multiply both sides by 3: $x \equiv 3\cdot 3 = 9$.
4. Check: $4\cdot 9 = 36 = 3\cdot11 + 3$. ✓
</div>

## Fermat and Euler

**Fermat's little theorem:** if $p$ is prime and $p \nmid a$, then

$$a^{p-1} \equiv 1 \pmod p.$$

**Euler's theorem** generalises it: if $\gcd(a, n) = 1$, then $a^{\varphi(n)} \equiv 1 \pmod n$, where $\varphi(n)$ counts the integers in $1..n$ that are coprime to $n$. For a prime, $\varphi(p) = p - 1$, and for two distinct primes, $\varphi(pq) = (p-1)(q-1)$.

Consequence: when $\gcd(a, n) = 1$, you can reduce exponents mod $\varphi(n)$. For example, $3^{100} \bmod 7$: since $3^6 \equiv 1$ and $100 = 6\cdot16 + 4$, we get $3^{100} \equiv 3^4 = 81 \equiv 4$.

**Computing $\varphi$.** For a prime power, $\varphi(p^k) = p^k - p^{k-1}$, because the only numbers that share a factor with $p^k$ are the multiples of $p$. And $\varphi(mn) = \varphi(m)\varphi(n)$ whenever $\gcd(m, n) = 1$. So $\varphi(72) = \varphi(8)\,\varphi(9) = (8 - 4)(9 - 3) = 24$.

<div class="example" markdown="1">
#### Euler's theorem with a composite modulus: the last digit of $7^{222}$

1. Work mod $n = 10$. The numbers in $1..10$ coprime to $10$ are $1, 3, 7, 9$, so $\varphi(10) = 4$.
2. $\gcd(7, 10) = 1$, so Euler's theorem gives $7^4 \equiv 1 \pmod{10}$. Check: $7^4 = 2401$.
3. $222 = 4\cdot55 + 2$, so $7^{222} \equiv 7^2 = 49 \equiv 9$.
4. The last digit is **9**.
</div>

## The Chinese Remainder Theorem

If $m$ and $n$ are coprime, the system $x \equiv a \pmod m$, $x \equiv b \pmod n$ has exactly one solution mod $mn$. For example, $x \equiv 2 \pmod 3$ and $x \equiv 3 \pmod 5$ give $x \equiv 8 \pmod{15}$.

!!! warning "Common trap"
    You can't cancel freely: $2\cdot 3 \equiv 2\cdot 8 \pmod{10}$, yet $3 \not\equiv 8$. Cancelling $a$ is only safe when $\gcd(a, n) = 1$. And `%` in many languages returns a negative result for negative operands (`-7 % 3` is `-1` in C and JavaScript), so add $n$ if needed.

!!! cs "Why CS cares"
    Integer overflow *is* arithmetic mod $2^{32}$ or $2^{64}$. Hash tables reduce keys mod the table size, and pseudo-random generators (LCGs) use $x \mapsto ax + c \bmod m$. Checksums (ISBN, Luhn on credit cards) catch typos with mod 10 or 11. RSA, Diffie–Hellman and elliptic-curve cryptography are all modular exponentiation, made feasible by repeated squaring.
