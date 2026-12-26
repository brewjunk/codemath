---
title: Improper integrals
summary: Integrals over infinite intervals or of unbounded functions, defined as limits.
visualiser: improper
quiz: true
---

## When the area goes on for ever

The Fundamental Theorem needs a finite interval and a bounded function. Two things can break that:

1. **An infinite interval**, such as $\int_1^\infty \frac{1}{x^2}\,dx$.
2. **An unbounded integrand**, such as $\int_0^1 \frac{1}{\sqrt x}\,dx$, where $\frac1{\sqrt x} \to \infty$ as $x \to 0$.

In both cases, integrate over an interval that avoids the problem, then take a limit:

$$\int_a^\infty f(x)\,dx = \lim_{b \to \infty}\int_a^b f(x)\,dx, \qquad \int_0^1 f(x)\,dx = \lim_{a \to 0^+}\int_a^1 f(x)\,dx.$$

If the limit exists and is finite, the integral **converges**; otherwise it **diverges**. Press **Run the endpoint out** in the interactive. On the right, the value so far either levels off at a dashed limit or keeps climbing.

!!! idea "Key idea"
    An infinitely long region can have a finite area. What decides it is how fast $f$ shrinks: the tail has to thin out quickly enough for its total to stay bounded.

<div class="example" markdown="1">
#### $\int_1^\infty \frac{1}{x^2}\,dx$ and $\int_1^\infty \frac1x\,dx$

1. $\int_1^b x^{-2}\,dx = \Big[-\frac1x\Big]_1^b = 1 - \frac1b$. As $b \to \infty$ this tends to $1$, so the integral **converges** to $1$.
2. $\int_1^b \frac1x\,dx = \ln b$. As $b \to \infty$, $\ln b \to \infty$, so this one **diverges**.
3. The two graphs look almost alike, but $\frac1x$ shrinks just too slowly. Try $p = 1$ and $p = 2$ in the interactive.
</div>

## The p-integrals

These two families are the benchmarks that everything else gets compared with:

| Integral | Converges when | Value |
|---|---|---|
| $\int_1^\infty \dfrac{dx}{x^p}$ | $p > 1$ | $\dfrac{1}{p - 1}$ |
| $\int_0^1 \dfrac{dx}{x^p}$ | $p < 1$ | $\dfrac{1}{1 - p}$ |
| $\int_0^\infty e^{-ax}\,dx$ | $a > 0$ | $\dfrac1a$ |

At $p = 1$ both of the first two diverge, logarithmically. An exponential always beats any power, so $\int_0^\infty x^n e^{-x}\,dx$ converges for every $n > -1$. For whole numbers $n$ it equals $n!$ (in general it's $\Gamma(n + 1)$).

<div class="example" markdown="1">
#### An unbounded integrand: $\int_0^1 \frac{1}{\sqrt x}\,dx$

1. The integrand blows up at $0$, so integrate from $a > 0$ instead: $\int_a^1 x^{-1/2}\,dx = \Big[2\sqrt x\Big]_a^1 = 2 - 2\sqrt a$.
2. As $a \to 0^+$, $2\sqrt a \to 0$, so the integral **converges** to $2$.
3. Compare $\int_0^1 \frac{1}{x^2}\,dx$: the same steps give $\frac1a - 1 \to \infty$, so it **diverges**. Here $p = \frac12 < 1$ converges and $p = 2$ doesn't.
</div>

## Comparison

Usually you can't find an antiderivative, but you only need to know *whether* the integral converges. Compare with a benchmark. Suppose $0 \le f(x) \le g(x)$ for $x \ge a$:

- if $\int_a^\infty g$ converges, so does $\int_a^\infty f$;
- if $\int_a^\infty f$ diverges, so does $\int_a^\infty g$.

<div class="example" markdown="1">
#### Does $\int_1^\infty \frac{dx}{x^3 + 1}$ converge?

1. For $x \ge 1$, $x^3 + 1 > x^3$, so $0 < \frac{1}{x^3 + 1} < \frac{1}{x^3}$.
2. $\int_1^\infty \frac{dx}{x^3}$ converges, since $p = 3 > 1$.
3. So the smaller integral **converges** too, to some value below $\frac12$.
</div>

**Both ends infinite.** For $\int_{-\infty}^\infty f$, split at any point and require *both* halves to converge. The most important example is the Gaussian integral:

$$\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt\pi.$$

There's no elementary antiderivative; the proof uses a double integral in polar coordinates (Multiple integrals). It's why the normal density has a $\sqrt{2\pi}$ in it.

!!! warning "Common trap"
    $\int_{-1}^{1} \frac{1}{x^2}\,dx$ is **not** $\Big[-\frac1x\Big]_{-1}^{1} = -2$. The integrand is positive, so a negative answer is impossible. The function blows up at $0$, inside the interval, so split there: $\int_0^1 \frac{dx}{x^2}$ diverges, and so does the whole integral. Always check for blow-ups *inside* the interval, not just at the ends.

!!! cs "Why CS cares"
    Every continuous probability density integrates to $1$ over the whole line, which is an improper integral, and so are means and variances such as $\int_0^\infty x\lambda e^{-\lambda x}\,dx$. The Laplace transform, the Gamma function $\Gamma(n + 1) = n!$ and the integral test for series (comparing $\sum\frac1{n^p}$ with $\int\frac{dx}{x^p}$) are all improper integrals. Bounding a sum by an integral is also a standard trick in analysing algorithms: $H_n = \sum_{k=1}^n\frac1k \approx \ln n$.
