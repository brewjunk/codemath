---
title: DFT & the fast Fourier transform
summary: 'Evaluating at roots of unity, the O(n log n) FFT, and fast polynomial multiplication.'
visualiser: fft
quiz: true
---

## The discrete Fourier transform

Take a list of $n$ numbers $a_0, \dots, a_{n-1}$ and let $\omega = e^{2\pi i/n}$, the principal [$n$th root of unity](/complex-numbers/roots-of-unity). The **discrete Fourier transform** (DFT) is the new list

$$\hat a_k = \sum_{j=0}^{n-1} a_j\,\omega^{jk}, \qquad k = 0, 1, \dots, n - 1.$$

There are two ways to read it.

- **Polynomials.** If $A(x) = a_0 + a_1x + \cdots + a_{n-1}x^{n-1}$, then $\hat a_k = A(\omega^k)$. The DFT evaluates $A$ at all $n$ roots of unity.
- **Signals.** If the $a_j$ are samples of a signal, $\hat a_k$ measures how much of frequency $k$ it contains. The *Spectrum* mode of the interactive shows a two-tone signal turning into spikes at its two frequencies (and their mirror images).

Computed straight from the formula, each of the $n$ outputs is a sum of $n$ terms: $\Theta(n^2)$ operations.

<div class="example" markdown="1">
#### The DFT of $(1, 2, 3, 4)$

1. Here $n = 4$, so $\omega = e^{2\pi i/4} = i$ and the powers cycle $1, i, -1, -i$.
2. $\hat a_0 = 1 + 2 + 3 + 4 = 10$.
3. $\hat a_1 = 1 + 2i + 3i^2 + 4i^3 = 1 + 2i - 3 - 4i = -2 - 2i$.
4. $\hat a_2 = 1 + 2(-1) + 3(1) + 4(-1) = -2$.
5. $\hat a_3 = 1 + 2i^3 + 3i^6 + 4i^9 = 1 - 2i - 3 + 4i = -2 + 2i$.
6. So $\hat a = (10,\ -2 - 2i,\ -2,\ -2 + 2i)$.
</div>

**The inverse** is almost the same formula, with $\omega^{-1}$ in place of $\omega$ and a factor $\frac1n$:

$$a_j = \frac1n\sum_{k=0}^{n-1}\hat a_k\,\omega^{-jk}.$$

It works because the roots of unity [sum to zero](/complex-numbers/roots-of-unity): $\sum_k \omega^{(j - l)k}$ is $n$ when $j = l$ and $0$ otherwise. So any algorithm for the DFT also inverts it.

## The FFT: divide and conquer

Let $n$ be a power of $2$. Split $A$ into its even and odd coefficients:

$$A(x) = E(x^2) + x\,O(x^2), \qquad E(y) = a_0 + a_2y + a_4y^2 + \cdots,\quad O(y) = a_1 + a_3y + \cdots$$

Squaring the $n$th roots of unity gives the $(n/2)$th roots of unity, each twice. So $E$ and $O$ only need evaluating at $n/2$ points: two DFTs of half the size, $\hat E$ and $\hat O$. Since $\omega^{n/2} = -1$, they recombine as

$$\hat a_k = \hat E_k + \omega^k\hat O_k, \qquad \hat a_{k + n/2} = \hat E_k - \omega^k\hat O_k, \qquad k = 0, \dots, \tfrac n2 - 1.$$

One multiplication by the **twiddle factor** $\omega^k$, then an add and a subtract: that pair of outputs is a **butterfly**. The cost satisfies

$$T(n) = 2T(n/2) + \Theta(n) \implies T(n) = \Theta(n\log n)$$

by the [master theorem](/discrete/recurrences). That's the **fast Fourier transform** (Cooley–Tukey, 1965). Unrolled, it is $\log_2 n$ stages of $n/2$ butterflies, with the input in **bit-reversed** order: index $j$ goes to the position whose binary digits are $j$'s reversed (for $n = 8$, $1 = 001_2$ goes to $100_2 = 4$). Step through it in the interactive.

<div class="example" markdown="1">
#### $(1, 2, 3, 4)$ again, by the FFT

1. Even part $(1, 3)$: its 2-point DFT is $(1 + 3, 1 - 3) = (4, -2)$.
2. Odd part $(2, 4)$: its DFT is $(6, -2)$.
3. $k = 0$: twiddle $\omega^0 = 1$. $\hat a_0 = 4 + 6 = 10$ and $\hat a_2 = 4 - 6 = -2$.
4. $k = 1$: twiddle $\omega = i$. $\hat a_1 = -2 + i(-2) = -2 - 2i$ and $\hat a_3 = -2 - i(-2) = -2 + 2i$.
5. The same answer as before, from two tiny DFTs and two butterflies.
</div>

## Multiplying polynomials fast

Multiplying $A$ (degree $d_A$) by $B$ (degree $d_B$) coefficient by coefficient takes $\Theta(d_Ad_B)$ steps: $\Theta(n^2)$ for two polynomials of degree about $n$. But in **value form** it's trivial: $C(x) = A(x)B(x)$ at every point. So:

1. Pick $n$, a power of $2$ with $n \ge d_A + d_B + 1$ (the number of coefficients of $C$), and pad $A$ and $B$ with zeros to length $n$.
2. FFT both: $\hat a$ and $\hat b$. Cost $\Theta(n\log n)$.
3. Multiply pointwise: $\hat c_k = \hat a_k\hat b_k$. Cost $\Theta(n)$.
4. Inverse FFT $\hat c$ to get the coefficients of $C$. Cost $\Theta(n\log n)$.

<div class="example" markdown="1">
#### $(1 + x)^2$ through the transform

1. $C$ has degree $2$, so $3$ coefficients: use $n = 4$, and $a = b = (1, 1, 0, 0)$.
2. $\hat a = \big(A(1), A(i), A(-1), A(-i)\big) = (2,\ 1 + i,\ 0,\ 1 - i)$.
3. Square pointwise: $\hat c = (4,\ 2i,\ 0,\ -2i)$.
4. Inverse: $c_0 = \tfrac14(4 + 2i + 0 - 2i) = 1$, $c_1 = \tfrac14\big(4 + 2i\cdot(-i) + 0 + (-2i)\cdot i\big) = \tfrac14(4 + 2 + 2) = 2$. Similarly $c_2 = 1$ and $c_3 = 0$.
5. So $C(x) = 1 + 2x + x^2$, as it should be.
</div>

!!! warning "Common traps"
    **Pad enough.** With $n$ smaller than $d_A + d_B + 1$, the high coefficients wrap around and add onto the low ones: the DFT computes the *cyclic* convolution. **Watch the sign.** This page uses $\omega = e^{2\pi i/n}$, which suits polynomial evaluation. NumPy's `np.fft.fft`, and most signal-processing texts, use $e^{-2\pi i/n}$. That swaps $\hat a_k$ and $\hat a_{n-k}$ (for real input, it conjugates), and the $\frac1n$ goes on the inverse either way.

!!! cs "Why CS cares"
    The FFT is one of the most used algorithms there is. Audio equalisers, spectrograms, MP3 and JPEG (via the closely related cosine transform) all work in the frequency domain. Fast convolution powers image filters and large convolutions in neural networks. Multiplying huge integers, as in arbitrary-precision arithmetic, is polynomial multiplication by FFT. And the **number-theoretic transform**, the same algorithm with roots of unity mod a prime instead of complex numbers, is the core of ML-KEM (Kyber), the post-quantum key exchange now used in TLS to protect web traffic against future quantum computers.
