---
title: RSA
summary: Public-key cryptography from two primes and a modular inverse.
visualiser: rsa
quiz: true
---

## The problem RSA solves

Alice wants to send Bob a secret over a channel anyone can read. With classical ciphers they would first need to agree on a shared key in secret. **Public-key cryptography** removes that step: Bob publishes a *public key* that anyone can use to lock a message, but only Bob's *private key* can unlock it.

RSA (Rivest, Shamir, Adleman, 1977) builds this from one asymmetry:

!!! idea "The trapdoor"
    Multiplying two large primes is easy. Recovering them from their product, **factoring**, is believed to be infeasibly hard for numbers with hundreds of digits.

## Building a key pair

Follow along in the lab above: it starts with the classic textbook example $p = 61$, $q = 53$.

1. **Choose two distinct primes** $p$ and $q$.
2. **Compute** $n = pq$ and Euler's totient $\varphi(n) = (p-1)(q-1)$. This counts the numbers in $1..n$ coprime to $n$.
3. **Choose** an exponent $e$ (just a name, not $2.718\ldots$) with $1 < e < \varphi(n)$ and $\gcd(e, \varphi(n)) = 1$.
4. **Compute** $d = e^{-1} \bmod \varphi(n)$, i.e. the number with $ed \equiv 1 \pmod{\varphi(n)}$. The extended Euclidean algorithm finds it quickly.

The **public key** is $(n, e)$. The **private key** is $d$, and $p$, $q$ and $\varphi(n)$ must be kept secret too, because anyone who knows $\varphi(n)$ can compute $d$.

## Encrypting and decrypting

A message is turned into a number $m$ with $0 \le m < n$. Then

$$\text{encrypt:}\quad c = m^e \bmod n \qquad\qquad \text{decrypt:}\quad m = c^d \bmod n.$$

<div class="example" markdown="1">
#### The textbook key, end to end

1. $p = 61,\ q = 53$, so $n = 3233$ and $\varphi(n) = 60 \times 52 = 3120$.
2. Take $e = 17$. Since $3120 = 2^4\cdot 3\cdot 5\cdot 13$ and $17$ shares no factor with it, $\gcd(17, 3120) = 1$. ✓
3. Find $d$: the extended Euclidean algorithm gives $d = 2753$. Check: $17 \times 2753 = 46801 = 15 \times 3120 + 1$. ✓
4. Encrypt $m = 65$: $$c = 65^{17} \bmod 3233 = 2790.$$
5. Decrypt: $$2790^{2753} \bmod 3233 = 65.$$ The original message comes back.
</div>

## Why decryption works

We need $(m^e)^d = m^{ed} \equiv m \pmod n$. Since $ed \equiv 1 \pmod{\varphi(n)}$, we can write $ed = 1 + k\varphi(n)$ for some integer $k$. So

$$m^{ed} = m \cdot \left(m^{\varphi(n)}\right)^k \equiv m \cdot 1^k = m \pmod n,$$

using **Euler's theorem**: $m^{\varphi(n)} \equiv 1 \pmod n$ whenever $\gcd(m, n) = 1$. (The rare case $\gcd(m,n) \ne 1$ also works, which you can prove with the Chinese Remainder Theorem.)

## Making it fast: square-and-multiply

$65^{17}$ has 31 digits, and real exponents have hundreds of digits, so we never compute the power and *then* reduce. Instead we reduce after every step and use the binary expansion of the exponent:

$$m^{17} = m^{16}\cdot m = \big(((m^2)^2)^2\big)^2 \cdot m.$$

That's 4 squarings and 1 multiplication instead of 16 multiplications. Click any ciphertext block in the lab to see the full trace. The cost is $O(\log e)$ multiplications.

!!! warning "Textbook RSA is not secure RSA"
    What you see here is "textbook RSA", useful for understanding but unsafe in practice. Encrypting one character at a time is just a substitution cipher (identical letters give identical ciphertexts). Real systems use 2048-bit-plus moduli, randomised padding (OAEP), and usually use RSA only to exchange a symmetric key.

!!! cs "Why CS cares"
    RSA and its successors underpin TLS (the padlock in your browser), SSH keys, code signing and PGP. The ingredients, modular arithmetic, gcd, modular inverses and fast exponentiation, reappear throughout hashing, random number generation and error correction.
