---
title: Generating functions
summary: Encoding a sequence as a power series to count and solve.
visualiser: genfunc
quiz: true
---

## A sequence as a function

The **generating function** of a sequence $a_0, a_1, a_2, \dots$ is the power series

$$A(x) = \sum_{n \ge 0} a_nx^n = a_0 + a_1x + a_2x^2 + \cdots$$

Think of $x$ as a placeholder: the exponent marks the position, and the coefficient stores the value. We write $[x^n]A(x)$ for "the coefficient of $x^n$". Usually we don't care whether the series converges; it's a formal bookkeeping device.

## The basic dictionary

| Generating function | Sequence |
|---|---|
| $\frac{1}{1 - x}$ | $1, 1, 1, \dots$ |
| $\frac{1}{1 - cx}$ | $c^n$ |
| $\frac{1}{(1 - x)^2}$ | $n + 1$ |
| $(1 + x)^m$ | $\binom mn$ |
| $\frac{1}{(1 - x)^k}$ | $\binom{n + k - 1}{k - 1}$ (multisets) |
| $e^x$ | $\frac{1}{n!}$ |

Operations on sequences become algebra: shifting is multiplying by $x$, applying $x\frac{d}{dx}$ multiplies $a_n$ by $n$ (plain differentiation also shifts the index down by one), and **multiplying two generating functions convolves the sequences**: $[x^n]A(x)B(x) = \sum_k a_kb_{n-k}$.

## Counting by multiplying

!!! idea "Key idea"
    Multiplying polynomials adds exponents. So if one factor chooses how much of item 1 to use and another chooses item 2, the coefficient of $x^n$ in the product counts the ways the choices add up to $n$.

<div class="example" markdown="1">
#### Making change

1. In how many ways can you make 10¢ from 1¢, 2¢ and 5¢ coins?
2. Each coin type contributes a factor $1 + x^c + x^{2c} + \cdots = \frac{1}{1 - x^c}$.
3. The answer is $[x^{10}]\;\frac{1}{(1 - x)(1 - x^2)(1 - x^5)}$.
4. Multiplying out gives $10$ ways. Try it in *Making change* mode with different coins.
</div>

The same idea gives dice-sum distributions, $(x + x^2 + \cdots + x^6)^k$, and counts of integer partitions.

## Solving recurrences

<div class="example" markdown="1">
#### Fibonacci from its generating function

1. Let $F(x) = \sum F_nx^n$ with $F_0 = 0$, $F_1 = 1$ and $F_n = F_{n-1} + F_{n-2}$.
2. Multiply the recurrence by $x^n$ and sum over $n \ge 2$: $F(x) - x = x F(x) + x^2F(x)$.
3. Solve: $F(x) = \dfrac{x}{1 - x - x^2}$.
4. Partial fractions with the roots of $1 - x - x^2$ give **Binet's formula**, $F_n = \frac{\varphi^n - \psi^n}{\sqrt5}$ with $\varphi = \frac{1 + \sqrt5}{2}$ (the golden ratio, not Euler's totient) and $\psi = \frac{1 - \sqrt5}{2}$.
</div>

**The recipe:** (1) multiply the recurrence by $x^n$ and sum; (2) solve for $A(x)$; (3) use partial fractions; (4) read off the coefficients using $\frac{1}{1 - rx} = \sum r^nx^n$.

!!! warning "Common trap"
    Be careful with indices. When you sum the recurrence from $n = 2$, the first terms ($a_0$, $a_1$) must be subtracted off or added back. Getting this wrong shifts the whole sequence. Always check the first few coefficients against the recurrence.

!!! cs "Why CS cares"
    Generating functions count data structures. The number of binary trees with $n$ nodes is the Catalan number, found from $C(x) = 1 + xC(x)^2$. They are used to analyse average-case running times (Knuth's *The Art of Computer Programming* is full of them), in probability as PGFs, and in signal processing as the $z$-transform, which is the same idea under another name.
