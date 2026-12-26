---
title: Sequences & sums
summary: Sigma notation, arithmetic and geometric sequences, and their sums.
visualiser: sequences
quiz: true
---

## Sequences and sigma notation

A **sequence** is an ordered list $a_1, a_2, a_3, \dots$, usually given by a formula for the $k$-th term. **Sigma notation** writes a sum compactly:

$$\sum_{k=1}^{n} a_k = a_1 + a_2 + \cdots + a_n.$$

The variable $k$ is a dummy, a loop counter: `for k in range(1, n+1): total += a(k)`. Sums are linear, so you can split and scale them:

$$\sum (\alpha a_k + \beta b_k) = \alpha\sum a_k + \beta\sum b_k.$$

## Arithmetic sequences

Each term **adds** a constant difference $d$: $a_k = a + (k - 1)d$. Gauss's trick pairs the first and last terms: every pair has the same sum, so

$$S_n = \frac n2\big(a_1 + a_n\big) = \frac n2\big(2a + (n - 1)d\big).$$

Turn on *Gauss's pairing trick* in the interactive to see why. In particular, $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$.

<div class="example" markdown="1">
#### $3 + 7 + 11 + \cdots + 99$

1. It's arithmetic with $a = 3$ and $d = 4$.
2. Count the terms: solve $3 + (n - 1)4 = 99$, so $n - 1 = 24$ and $n = 25$.
3. $S_{25} = \frac{25}{2}(3 + 99) = \frac{25}{2}\cdot102 = 1275$.
</div>

## Geometric sequences

Each term **multiplies** by a constant ratio $r$: $a_k = ar^{k-1}$.

$$S_n = a\,\frac{1 - r^n}{1 - r} \quad (r \ne 1), \qquad S_\infty = \frac{a}{1 - r} \quad \text{if } |r| < 1.$$

**Derivation:** subtract $rS_n$ from $S_n$. Everything cancels except the first term of one and the last term of the other: $S_n - rS_n = a - ar^n$.

<div class="example" markdown="1">
#### $3 + 6 + 12 + \cdots + 1536$

1. It's geometric with $a = 3$ and $r = 2$.
2. Count the terms: $3\cdot2^{n-1} = 1536$ gives $2^{n-1} = 512 = 2^9$, so $n = 10$.
3. $S_{10} = 3\cdot\frac{1 - 2^{10}}{1 - 2} = 3(2^{10} - 1) = 3\cdot1023 = 3069$.
4. A doubling array that grows to size $n$ copies $1 + 2 + 4 + \cdots + n < 2n$ elements in total. That's why appending to it is $O(1)$ on average.
</div>

!!! idea "Key idea"
    An infinite geometric sum **converges** exactly when $|r| < 1$. In the interactive, set $r = 0.5$ and watch the red partial sums level off at the green limit. Then try $r = 1.1$ and they run away.

<div class="example" markdown="1">
#### A repeating decimal as a fraction

1. $0.\overline{36} = 0.36 + 0.0036 + 0.000036 + \cdots$
2. This is geometric with $a = 0.36$ and $r = 0.01$.
3. $S_\infty = \frac{0.36}{1 - 0.01} = \frac{36}{99} = \frac{4}{11}$.
</div>

## Useful closed forms

| Sum | Closed form | Growth ($\sim$: the ratio tends to 1) |
|---|---|---|
| $\sum_{k=1}^n 1$ | $n$ | $n$ |
| $\sum_{k=1}^n k$ | $\frac{n(n+1)}{2}$ | $\sim\frac{n^2}{2}$ |
| $\sum_{k=1}^n k^2$ | $\frac{n(n+1)(2n+1)}{6}$ | $\sim\frac{n^3}{3}$ |
| $\sum_{k=1}^n k^3$ | $\left(\frac{n(n+1)}{2}\right)^2$ | $\sim\frac{n^4}{4}$ |
| $\sum_{k=0}^{n-1} 2^k$ | $2^n - 1$ | $2^n$ |
| $\sum_{k=1}^n \frac1k$ | $H_n \approx \ln n + 0.577$ | $\ln n$ |

<div class="example" markdown="1">
#### Counting loop iterations

1. How many times does `for i in range(n): for j in range(i): work()` call `work`?
2. For each $i$, the inner loop runs $i$ times, so the total is $\sum_{i=0}^{n-1} i$.
3. That's $\frac{(n-1)n}{2}$.
4. So the loop does about $\frac{n^2}{2}$ work: quadratic time.
</div>

!!! warning "Common trap"
    Check where the index starts. $\sum_{k=0}^{n} 2^k = 2^{n+1} - 1$, but $\sum_{k=1}^{n} 2^k = 2^{n+1} - 2$. And the harmonic series $\sum \frac1k$ **diverges**, even though its terms go to $0$.

!!! cs "Why CS cares"
    Analysing loops means evaluating sums: nested loops give $\sum i \sim n^2/2$, and halving loops give geometric sums. A dynamic array that doubles when full costs $1 + 2 + 4 + \cdots \le 2n$ copies in total, which is why appends are $O(1)$ on average (see [amortised analysis](/discrete/asymptotic-estimation)). Harmonic sums appear in quicksort's average case and the coupon-collector problem.
