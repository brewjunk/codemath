---
title: Classical ciphers
summary: Caesar, affine and Vigenère ciphers, and how to break them.
visualiser: cipher
quiz: true
---

## Letters as numbers

Number the letters $A = 0, B = 1, \dots, Z = 25$. A cipher is then a function on $\mathbb Z_{26}$, and decrypting means applying its **inverse**. A cipher has to be a bijection, or two letters would encrypt the same way and you couldn't decrypt.

## The Caesar cipher

$$E(x) = x + k \bmod 26, \qquad D(y) = y - k \bmod 26.$$

Julius Caesar reportedly used $k = 3$. There are only 26 keys, so an attacker just tries them all. That's **brute force**, and the *Crack it* button does it in microseconds.

## The affine cipher

$$E(x) = ax + b \bmod 26.$$

Decryption needs $a^{-1}$ mod 26, so $a$ must be coprime to 26. That leaves $a \in \{1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25\}$:

$$D(y) = a^{-1}(y - b) \bmod 26.$$

That gives $12 \times 26 = 312$ keys. More than Caesar, but still trivial to brute-force.

<div class="example" markdown="1">
#### Encrypt and decrypt with $E(x) = 5x + 8$

1. **H** $= 7 \mapsto 5\cdot7 + 8 = 43 \equiv 17 =$ **R**.
2. To decrypt, find $5^{-1} \bmod 26$: $5\cdot 21 = 105 = 4\cdot26 + 1$, so $5^{-1} = 21$.
3. $D(17) = 21(17 - 8) = 189 \equiv 189 - 7\cdot26 = 7 =$ **H**. ✓
4. $a = 13$ would fail, because $13x$ is always $0$ or $13$ mod 26, and many letters would collide.
</div>

## Frequency analysis

Caesar and affine ciphers are **monoalphabetic**: each plaintext letter always becomes the same ciphertext letter. So the ciphertext keeps the *shape* of English letter frequencies, just relabelled. E is the most common letter (about 12.7%), then T, A, O, I and N.

In the interactive, compare the blue plaintext bars with the red ciphertext bars. For Caesar, the red chart is the blue one *shifted*. Cracking works by trying every key and scoring how English-like the result is with the $\chi^2$ statistic:

$$\chi^2 = \sum_{\text{letters}} \frac{(\text{observed} - \text{expected})^2}{\text{expected}}.$$

The lowest score wins. A single sentence is usually enough.

<div class="example" markdown="1">
#### Score two candidate decryptions

1. Two keys give the candidates `HELLO` and `IFMMP`. For a 5-letter text the expected count of each letter is $5\times$ its English frequency: H $0.305$, E $0.635$, L $0.20$ and O $0.375$.
2. `HELLO`: the terms for the letters present are $\frac{(1 - 0.305)^2}{0.305} + \frac{(1 - 0.635)^2}{0.635} + \frac{(2 - 0.2)^2}{0.2} + \frac{(1 - 0.375)^2}{0.375} \approx 1.58 + 0.21 + 16.2 + 1.04$. Each absent letter adds its own expected count, which comes to $3.49$ in total. So $\chi^2 \approx 22.5$.
3. `IFMMP` uses rarer letters (F, M and P), and the same sum gives $\chi^2 \approx 50.8$.
4. Lower is more English-like, so `HELLO` wins.
</div>

## The Vigenère cipher

To defeat frequency analysis, shift each letter by a *different* amount, cycling through a keyword:

$$E(x_i) = x_i + k_{i \bmod L} \bmod 26.$$

With key **LEMON**, shifts of $11, 4, 12, 14, 13$ repeat. The same plaintext letter now encrypts to several different ciphertext letters, and the frequency chart flattens out. For example:

| Plaintext | A | T | T | A | C | K | A | T | D | A | W | N |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Key | L | E | M | O | N | L | E | M | O | N | L | E |
| Shift | 11 | 4 | 12 | 14 | 13 | 11 | 4 | 12 | 14 | 13 | 11 | 4 |
| Ciphertext | L | X | F | O | P | V | E | F | R | N | H | R |

Each column adds mod 26. For example, T is $19$, and $19 + 12 = 31 \equiv 5$, which is F. The four A's become L, O, E and N. It was called *le chiffre indéchiffrable*, the indecipherable cipher, for 300 years.

<div class="example" markdown="1">
#### Breaking Vigenère

1. **Find the key length $L$.** Split the ciphertext into $L$ columns, taking every $L$-th letter. With the right $L$, each column is a Caesar cipher, so its *index of coincidence* looks like English (about $0.066$ rather than $0.038$). The index of coincidence is the chance that two letters picked at random from the text are the same: $\mathrm{IC} = \sum_{\ell} \frac{n_\ell(n_\ell - 1)}{N(N - 1)}$, where $n_\ell$ counts letter $\ell$ and $N$ is the length. Uniform random letters give $1/26 \approx 0.038$.
2. **Crack each column** as a Caesar cipher using frequency analysis.
3. The column shifts spell out the key.
4. Press *Crack it* in Vigenère mode to run exactly these steps.
</div>

!!! warning "Common trap"
    Longer keys only help up to a point. The cipher falls once there's enough text per column. If the key is truly random, as long as the message, and never reused, it becomes the **one-time pad**, which is provably unbreakable. Reusing it even once breaks it.

!!! cs "Why CS cares"
    These ciphers teach the principles behind modern cryptography. **Kerckhoffs's principle** says security must rest on the key, not on the secrecy of the method. The key space must be too large to brute-force (AES has $2^{128}$ or more keys), and ciphertext must not leak statistics, which is the job of *diffusion* and *confusion* in block ciphers. Frequency analysis is the ancestor of every statistical attack.
