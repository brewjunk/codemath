---
title: Primes & primality testing
summary: The sieve, the prime number theorem, and Fermat and Miller–Rabin tests.
visualiser: sieve
quiz: true
---

## Primes

A **prime** is an integer $p > 1$ whose only positive divisors are $1$ and $p$. The **fundamental theorem of arithmetic** says every integer $n > 1$ factors into primes uniquely, up to order. Euclid proved there are infinitely many: if $p_1, \dots, p_k$ were all of them, then $p_1\cdots p_k + 1$ would have a prime factor not on the list.

## Trial division and the sieve

If $n = ab$ with $1 < a \le b$, then $a \le \sqrt n$. So **to test $n$, try divisors only up to $\sqrt n$.**

The **sieve of Eratosthenes** lists every prime up to $N$:

1. Write down $2, 3, \dots, N$.
2. The smallest number not crossed out is prime. Cross out its multiples, starting from its **square**: smaller multiples were already crossed out by smaller primes.
3. Stop once $p^2 > N$. Everything left is prime.

It runs in $O(N\log\log N)$ time. Step through it in the interactive.

## How common are primes?

!!! idea "Prime number theorem"
    $\pi(n)$, the number of primes $\le n$ (a function here, not the constant $3.14\ldots$), satisfies $\pi(n) \sim \dfrac{n}{\ln n}$. Near $n$, roughly **one number in $\ln n$** is prime.

For a 1024-bit number, $\ln(2^{1024}) \approx 710$, so about 1 in 710 random numbers of that size is prime, or about 1 in 355 odd ones. Random search finds an RSA prime after a few hundred tests. But each test must be fast, and trial division up to $2^{512}$ is hopeless.

## The Fermat test

[Fermat's little theorem](/number-theory/modular-arithmetic): if $p$ is prime and $p \nmid a$, then $a^{p-1} \equiv 1 \pmod p$. Turn it around: **if $a^{n-1} \not\equiv 1 \pmod n$, then $n$ is composite**, and $a$ is a *witness*.

<div class="example" markdown="1">
#### Testing $n = 91$

1. Base $a = 2$: $2^{90} \bmod 91 = 64 \ne 1$. So $91$ is composite, and indeed $91 = 7\cdot13$.
2. Base $a = 3$: $3^{90} \bmod 91 = 1$. On its own, base 3 would have been fooled: it's a *Fermat liar* for 91.
3. So passing the test means "probably prime", and you repeat with several random bases.
</div>

!!! warning "Common trap"
    **Carmichael numbers** like $561 = 3\cdot11\cdot17$ pass the Fermat test for **every** base coprime to them. There are infinitely many. So the Fermat test alone can't certify primality, however many bases you try.

## Miller–Rabin

Write $n - 1 = 2^sd$ with $d$ odd. If $n$ is prime, the only square roots of $1$ mod $n$ are $\pm1$. So in the sequence

$$a^d,\ a^{2d},\ a^{4d},\ \dots,\ a^{2^sd} = a^{n-1} \pmod n,$$

either the first term is $1$, or $-1$ appears somewhere before the end. If neither happens, $n$ is composite.

<div class="example" markdown="1">
#### Catching 561

1. $560 = 2^4\cdot35$, so $s = 4$ and $d = 35$.
2. Base 2 gives the chain $2^{35} \equiv 263$, then $263^2 \equiv 166$, $166^2 \equiv 67$, and $67^2 \equiv 1$.
3. We reached $1$ from $67 \ne \pm1$: a non-trivial square root of $1$. So **composite**, even though Fermat was fooled.
4. Open the *Primality tests* mode with $n = 561$ to see the chain.
</div>

For composite $n$, at least $\frac34$ of bases are witnesses. So $k$ random rounds give an error probability $\le 4^{-k}$, and 40 rounds is far below the chance of a hardware fault. Fixed sets of bases make it *deterministic* for every $n < 3.3 \times 10^{24}$.

!!! cs "Why CS cares"
    Every RSA and Diffie–Hellman key generation runs Miller–Rabin many times. It's in OpenSSL, Java's `BigInteger.isProbablePrime`, Go's `big.Int.ProbablyPrime` and libraries such as SymPy's `isprime`. It's also the classic example of a [randomised algorithm](/probability/randomised-algorithms) with one-sided error. In 2002 the AKS algorithm showed that primality is in [P](/computation/complexity) (solvable in time polynomial in the number of digits) deterministically, but Miller–Rabin stays the practical choice.
