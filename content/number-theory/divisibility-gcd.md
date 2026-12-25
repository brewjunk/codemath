---
title: Divisibility & GCD
summary: Primes, the Euclidean algorithm and Bézout's identity.
visualiser: euclid
quiz: true
---

## Divisibility

For integers $a$ and $b$, **$a$ divides $b$**, written $a \mid b$, if $b = ak$ for some integer $k$. For example, $3 \mid 12$ and $5 \nmid 12$. The **division algorithm** says that for any integer $a$ and any integer $b > 0$, $a$ can be written uniquely as

$$a = qb + r, \qquad 0 \le r < b,$$

with quotient $q$ and remainder $r = a \bmod b$.

## Primes

A **prime** is an integer $p > 1$ whose only positive divisors are $1$ and $p$. The **Fundamental Theorem of Arithmetic** says every integer $n > 1$ factors into primes in exactly one way, up to order: $360 = 2^3\cdot3^2\cdot5$.

There are infinitely many primes. Euclid's proof is a classic contradiction: if $p_1, \dots, p_k$ were all of them, $p_1 p_2\cdots p_k + 1$ would have a prime factor not on the list. To test whether $n$ is prime by trial division, you only need to try divisors up to $\sqrt n$: if $n = ab$, then one of $a$ and $b$ is at most $\sqrt n$.

## The greatest common divisor

$\gcd(a, b)$ is the largest integer dividing both. From the prime factorisations, take each shared prime to its *smaller* power:

$$\gcd(360, 84) = \gcd(2^3 3^2 5,\; 2^2 3\cdot 7) = 2^2\cdot 3 = 12.$$

Factorising is slow for big numbers, though. Euclid found a much better way 2300 years ago.

## The Euclidean algorithm

!!! idea "Key idea"
    $\gcd(a, b) = \gcd(b,\; a \bmod b)$. Any common divisor of $a$ and $b$ also divides $a - qb = r$, and vice versa. Repeat until the remainder is $0$; the last non-zero remainder is the gcd.

The interactive shows this geometrically. Cut the largest possible squares off an $a \times b$ rectangle, then repeat on the leftover strip. The final square tiles everything, so its side is the gcd. Step through it and watch the division table grow.

<div class="example" markdown="1">
#### $\gcd(252, 198)$

1. $252 = 1\cdot198 + 54$
2. $198 = 3\cdot54 + 36$
3. $54 = 1\cdot36 + 18$
4. $36 = 2\cdot18 + 0$, so $\gcd = 18$. Four steps, with no factorising.
</div>

The algorithm is fast: the remainders at least halve every two steps, so it takes $O(\log b)$ steps. Consecutive Fibonacci numbers are the worst case. Try the *89, 55* preset.

## Bézout's identity

Running the algorithm backwards shows that the gcd is always a combination of $a$ and $b$:

$$\gcd(a, b) = sa + tb \quad\text{for some integers } s, t.$$

This is the **extended Euclidean algorithm**, and the coefficients appear when you finish stepping in the interactive.

<div class="example" markdown="1">
#### Back-substitute for $\gcd(252, 198) = 18$

1. From step 3: $18 = 54 - 1\cdot36$.
2. From step 2, $36 = 198 - 3\cdot54$, so $18 = 54 - (198 - 3\cdot54) = 4\cdot54 - 198$.
3. From step 1, $54 = 252 - 198$, so $18 = 4(252 - 198) - 198 = 4\cdot252 - 5\cdot198$.
4. Check: $1008 - 990 = 18$. ✓ So $s = 4$ and $t = -5$.
</div>

The most important consequence: if $\gcd(a, n) = 1$, Bézout gives $sa + tn = 1$, so $sa \equiv 1 \pmod n$. Read this as "$sa$ leaves remainder $1$ on division by $n$"; Modular arithmetic, next, develops it. **$s$ is the inverse of $a$ mod $n$.** This is how RSA computes its private key.

$\operatorname{lcm}(a, b) = \dfrac{ab}{\gcd(a, b)}$.

!!! warning "Common trap"
    $\gcd(a, b) = 1$ (coprime) does **not** require $a$ or $b$ to be prime: $\gcd(8, 15) = 1$. And Bézout's coefficients aren't unique. $(s + b/g,\ t - a/g)$ works just as well.

!!! cs "Why CS cares"
    Euclid's algorithm is one of the oldest algorithms still in daily use. Every RSA key generation and every TLS handshake computes modular inverses with extended Euclid. Fraction libraries reduce with gcd, and the security of RSA rests on the gap between computing a gcd (fast) and factoring (believed hard).
