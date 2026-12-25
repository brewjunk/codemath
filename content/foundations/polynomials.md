---
title: Polynomials
summary: Roots, factors, division and the shape of a polynomial graph.
visualiser: poly
quiz: true
---

## What a polynomial is

A **polynomial** of degree $n$ is

$$p(x) = a_nx^n + a_{n-1}x^{n-1} + \cdots + a_1x + a_0, \qquad a_n \ne 0.$$

Only whole-number powers are allowed, so there's no $\sqrt x$ and no $\frac1x$. Polynomials are the simplest functions: you compute them with nothing but $+$ and $\times$.

## Roots and factors

A **root** (or zero) is an $a$ with $p(a) = 0$. Roots and factors are the same information.

!!! idea "Key idea"
    **Factor theorem:** $(x - a)$ is a factor of $p(x)$ exactly when $p(a) = 0$.
    **Remainder theorem:** dividing $p(x)$ by $(x - a)$ leaves the remainder $p(a)$.

Drag the red roots in the interactive. The factored form and the expanded form both update, and the amber point shows the remainder $p(a)$ for the divisor you choose. Set $a$ to one of the roots and the remainder becomes $0$.

A degree-$n$ polynomial has **at most $n$ real roots**, and exactly $n$ complex roots counting multiplicity (the Fundamental Theorem of Algebra). A repeated root, $(x - r)^2$, *touches* the axis without crossing it. Drag two roots together to see this.

## Shape

- **End behaviour** depends on the leading term. If the degree is odd, the two ends go in opposite directions. If it's even, they go the same way.
- There are at most $n - 1$ turning points, shown as hollow dots.
- The constant term $a_0$ is the $y$-intercept, $p(0)$.

## Quadratics

$ax^2 + bx + c = 0$ has roots

$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}.$$

The **discriminant** $\Delta = b^2 - 4ac$ tells you how many there are: two real roots if $\Delta > 0$, one repeated root if $\Delta = 0$, and two complex roots if $\Delta < 0$.

**Vieta's formulas** link the roots to the coefficients: $r_1 + r_2 = -\frac ba$ and $r_1r_2 = \frac ca$.

## Dividing polynomials

**Synthetic division** divides by $(x - a)$ quickly. Bring down the leading coefficient, multiply by $a$, add it to the next coefficient, and repeat. The interactive shows the table.

<div class="example" markdown="1">
#### Factor $x^3 - 6x^2 + 11x - 6$

1. Try small integer roots. By the rational root theorem (the leading coefficient is 1, so any rational root is an integer), any rational root divides the constant 6. $p(1) = 1 - 6 + 11 - 6 = 0$, so $(x - 1)$ is a factor.
2. Synthetic division by $1$: the coefficients $1, -6, 11, -6$ become $1, -5, 6$ with remainder $0$.
3. So $p(x) = (x - 1)(x^2 - 5x + 6)$.
4. Factor the quadratic: $p(x) = (x - 1)(x - 2)(x - 3)$.
</div>

<div class="example" markdown="1">
#### Remainder without dividing

1. Find the remainder when $p(x) = 2x^3 + x - 5$ is divided by $x + 2$.
2. Here $x + 2 = x - (-2)$, so $a = -2$.
3. $p(-2) = 2(-8) - 2 - 5 = -23$.
4. The remainder is $-23$.
</div>

!!! warning "Common trap"
    The factor for the root $x = -3$ is $(x + 3)$, not $(x - 3)$. And dividing by $2x - 1$ isn't dividing by $x - 1$. Its root is $x = \frac12$.

!!! cs "Why CS cares"
    **Horner's method**, $((a_nx + a_{n-1})x + \cdots)x + a_0$, evaluates a polynomial with only $n$ multiplications, the way every math library does it. Polynomials over finite fields are the heart of error-correcting codes (Reed–Solomon, CRC checksums) and secret sharing. Splines and Bézier curves in graphics are piecewise polynomials, and polynomial multiplication is sped up with the FFT.
