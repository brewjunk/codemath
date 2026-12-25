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

The formula comes from completing the square on $ax^2 + bx + c$ (see Algebraic manipulation).

**Vieta's formulas** link the roots to the coefficients: $r_1 + r_2 = -\frac ba$ and $r_1r_2 = \frac ca$.

<div class="example" markdown="1">
#### Solve $2x^2 - 3x - 4 = 0$, then check with Vieta

1. Here $a = 2$, $b = -3$ and $c = -4$, so $\Delta = b^2 - 4ac = 9 + 32 = 41 > 0$: two real roots.
2. $x = \dfrac{3 \pm\sqrt{41}}{4}$, so $x \approx 2.351$ or $x \approx -0.851$.
3. Vieta, sum: $r_1 + r_2 = \frac{3 + \sqrt{41}}{4} + \frac{3 - \sqrt{41}}{4} = \frac32 = -\frac ba$. ✓
4. Vieta, product: $r_1 r_2 = \frac{9 - 41}{16} = -2 = \frac ca$. ✓
5. For contrast, $x^2 + 2x + 5$ has $\Delta = 4 - 20 = -16 < 0$: no real roots. Its roots are the complex pair $-1 \pm 2i$.
</div>

## Dividing polynomials

Polynomials divide like integers. For any $p(x)$ and non-zero $d(x)$ there are unique $q(x)$ and $r(x)$ with

$$p(x) = d(x)\,q(x) + r(x), \qquad \deg r < \deg d.$$

**Long division** finds them, and it works just like long division of numbers:
1. Divide the leading term of what's left by the leading term of $d$. That gives the next term of $q$.
2. Multiply $d$ by that term and subtract.
3. Repeat until what's left has smaller degree than $d$. That's the remainder.

In the interactive, choose a divisor such as $x^2 + 1$ and read the table from the top down.

<div class="example" markdown="1">
#### Divide $x^3 + 2x^2 - x + 3$ by $x^2 + 1$

1. Leading terms: $x^3 \div x^2 = x$. Subtract $x(x^2 + 1) = x^3 + x$ to leave $2x^2 - 2x + 3$.
2. Leading terms: $2x^2 \div x^2 = 2$. Subtract $2(x^2 + 1) = 2x^2 + 2$ to leave $-2x + 1$.
3. The degree is now $1 < 2$, so stop. $q = x + 2$ and $r = -2x + 1$.
4. Check: $(x^2 + 1)(x + 2) + (-2x + 1) = x^3 + 2x^2 + x + 2 - 2x + 1$. ✓
5. In integration, $\int\frac{x^3 + 2x^2 - x + 3}{x^2 + 1}\,dx$ becomes $\int\Big(x + 2 + \frac{-2x + 1}{x^2 + 1}\Big)dx$, which you can integrate term by term.
</div>

**Synthetic division** is a shortcut for the case $d = x - a$. It divides by $(x - a)$ quickly. Bring down the leading coefficient, multiply by $a$, add it to the next coefficient, and repeat. The interactive shows the table.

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

**Rational roots when the leading coefficient isn't 1.** Suppose $p(x) = a_nx^n + \dots + a_0$ has integer coefficients and a rational root $\frac rs$ in lowest terms. Then $r$ divides $a_0$ and $s$ divides $a_n$.

<div class="example" markdown="1">
#### Find the rational roots of $2x^3 - 3x^2 - 3x + 2$

1. The candidates are $\pm\frac rs$ with $r \mid 2$ and $s \mid 2$: $\pm1, \pm2, \pm\frac12$.
2. Test them: $p(2) = 16 - 12 - 6 + 2 = 0$. Also $p(-1) = -2 - 3 + 3 + 2 = 0$, and $p(\tfrac12) = \tfrac14 - \tfrac34 - \tfrac32 + 2 = 0$.
3. A cubic has at most three roots, so $p(x) = 2(x - 2)(x + 1)\left(x - \tfrac12\right) = (x - 2)(x + 1)(2x - 1)$.
</div>

<div class="example" markdown="1">
#### Horner's method: evaluate $p(x) = 3x^3 - 2x^2 + 5x - 7$ at $x = 2$

1. Rewrite with nested brackets: $p(x) = ((3x - 2)x + 5)x - 7$.
2. Work from the inside out: $3\cdot2 - 2 = 4$, then $4\cdot2 + 5 = 13$, then $13\cdot2 - 7 = 19$.
3. That's $3$ multiplications instead of the $6$ the expanded form needs. These are the same numbers as the bottom row of synthetic division by $x - 2$, which ends in the remainder $19 = p(2)$.
</div>

!!! warning "Common trap"
    The factor for the root $x = -3$ is $(x + 3)$, not $(x - 3)$. And dividing by $2x - 1$ isn't dividing by $x - 1$. Its root is $x = \frac12$.

!!! cs "Why CS cares"
    **Horner's method**, $((a_nx + a_{n-1})x + \cdots)x + a_0$, evaluates a polynomial with only $n$ multiplications, the way every math library does it. Polynomials over finite fields are the heart of error-correcting codes (Reed–Solomon, CRC checksums) and secret sharing. Splines and Bézier curves in graphics are piecewise polynomials, and polynomial multiplication is sped up with the FFT.
