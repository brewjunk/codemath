---
title: Sequences & series
summary: Convergence tests, power series and Taylor polynomials.
visualiser: series
quiz: true
---

## Sequences and their limits

A **sequence** is an infinite list $a_1, a_2, a_3, \dots$. It **converges** to $L$ if its terms get arbitrarily close to $L$: $\lim_{n\to\infty} a_n = L$. For example $a_n = \frac{1}{n} \to 0$, while $a_n = (-1)^n$ bounces forever and diverges.

## Series: adding infinitely many terms

A **series** $\sum a_n$ is defined through its **partial sums**:

$$S_N = a_1 + a_2 + \dots + a_N, \qquad \sum_{n=1}^{\infty} a_n = \lim_{N\to\infty} S_N.$$

In the interactive, the amber bars are the terms $a_n$ and the blue line is the partial sums. A series converges when the blue line levels off at a finite height.

!!! idea "The geometric series"
    For $|r| < 1$,
    $$\sum_{n=0}^{\infty} ar^n = \frac{a}{1-r}.$$
    For $|r| \ge 1$ it diverges. This is the one series you must know by heart, because most convergence tests compare other series against it.

<div class="example" markdown="1">
#### Why the geometric formula works

1. Write $S_N = a + ar + ar^2 + \dots + ar^{N}$.
2. Multiply by $r$: $rS_N = ar + ar^2 + \dots + ar^{N+1}$.
3. Subtract, and almost everything cancels: $S_N - rS_N = a - ar^{N+1}$, so $S_N = \dfrac{a(1 - r^{N+1})}{1-r}$.
4. If $|r| < 1$ then $r^{N+1} \to 0$, so $S_N \to \dfrac{a}{1-r}$. With $a = 1$, $r = \tfrac12$ the limit is $2$, the first example in the interactive.
</div>

## Testing for convergence

| Test | Statement |
|---|---|
| **Divergence** | If $a_n \not\to 0$, then $\sum a_n$ diverges. |
| **p-series** | $\sum \frac{1}{n^p}$ converges iff $p > 1$. |
| **Comparison** | If $0 \le a_n \le b_n$ and $\sum b_n$ converges, so does $\sum a_n$. |
| **Ratio** | If $\left\lvert\frac{a_{n+1}}{a_n}\right\rvert \to \rho$: converges if $\rho < 1$, diverges if $\rho > 1$, inconclusive if $\rho = 1$. |
| **Alternating series** | If $b_n$ decreases to $0$, then $\sum (-1)^n b_n$ converges. |

!!! warning "Common trap"
    $a_n \to 0$ is **necessary but not sufficient**. The harmonic series $\sum\frac1n$ has terms that shrink to zero, yet it diverges: its partial sums grow like $\ln N$. Pick $\tfrac1n$ in the interactive and push $N$ to $60$. It creeps upwards forever.

## Power series and Taylor polynomials

A **power series** is an "infinite polynomial" $\sum c_n x^n$. The **Taylor series** of $f$ about $0$ (also called the Maclaurin series) chooses the coefficients so that every derivative matches at $0$:

$$f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(0)}{n!}x^n = f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \cdots$$

Switch the interactive to **Taylor polynomials** and raise the degree $n$: the red dashed polynomial hugs $f$ over a wider and wider range.

$$e^x = \sum_{n=0}^{\infty}\frac{x^n}{n!}, \qquad \sin x = \sum_{n=0}^{\infty}\frac{(-1)^n x^{2n+1}}{(2n+1)!}, \qquad \frac{1}{1-x} = \sum_{n=0}^\infty x^n.$$

<div class="example" markdown="1">
#### Radius of convergence of $\ln(1+x)$

1. Its Maclaurin series is $\ln(1+x) = x - \frac{x^2}{2} + \frac{x^3}{3} - \cdots = \sum_{n\ge1} \frac{(-1)^{n+1}x^n}{n}$.
2. Ratio test on the terms: $\left|\frac{a_{n+1}}{a_n}\right| = \frac{n}{n+1}|x| \to |x|$.
3. So the series converges for $|x| < 1$ and diverges for $|x| > 1$: the radius of convergence is $R = 1$.
4. In the interactive, outside the shaded band the polynomials peel away from $\ln(1+x)$ however high the degree goes.
</div>

!!! cs "Why CS cares"
    Your computer evaluates $\sin$, $\exp$ and $\log$ with polynomial approximations derived from these ideas, combined with range reduction to keep $x$ small. Convergence rates decide how many terms an algorithm needs. Generating functions, power series whose coefficients count things, are a standard tool for solving recurrences and analysing algorithms.
