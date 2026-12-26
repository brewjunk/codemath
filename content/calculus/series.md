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
| **Root** | If $\sqrt[n]{\lvert a_n\rvert} \to \rho$: the same conclusions as the ratio test. Good for $n$-th powers. |
| **Integral** | If $a_n = f(n)$ with $f$ positive and decreasing, then $\sum a_n$ and $\int_1^\infty f(x)\,dx$ both converge or both diverge. |
| **Limit comparison** | If $a_n, b_n > 0$ and $\frac{a_n}{b_n} \to L$ with $0 < L < \infty$, then both converge or both diverge. |

**Absolute vs conditional convergence.** If $\sum\lvert a_n\rvert$ converges, then so does $\sum a_n$ (*absolute* convergence). The alternating harmonic series $1 - \frac12 + \frac13 - \cdots = \ln 2$ converges, but $\sum\frac1n$ does not, so it converges only *conditionally*. Riemann showed that the terms of a conditionally convergent series can be rearranged to sum to **any** number you like.

### Which test should I use?

1. **Do the terms go to 0?** If not, the series diverges. Stop.
2. **Is it a known type?** Geometric ($\lvert r\rvert < 1$) or a $p$-series ($p > 1$).
3. **Factorials or $c^n$?** Use the ratio test.
4. **Everything raised to the $n$-th power?** Use the root test.
5. **A rational function of $n$?** Limit-compare it with $\frac1{n^p}$, where $p$ is (degree of the bottom) − (degree of the top).
6. **Alternating signs?** Use the alternating series test, then check absolute convergence.
7. **Easy to integrate?** Use the integral test (for example $\sum\frac1{n\ln n}$ diverges, because $\int\frac{dx}{x\ln x} = \ln\ln x$).

<div class="example" markdown="1">
#### Does $\sum \dfrac{n^2}{2^n}$ converge?

1. The $2^n$ suggests the ratio test.
2. $\frac{a_{n+1}}{a_n} = \frac{(n+1)^2}{2^{n+1}}\cdot\frac{2^n}{n^2} = \frac12\left(1 + \frac1n\right)^2$.
3. As $n\to\infty$ this tends to $\rho = \frac12 < 1$.
4. So the series converges. In fact it sums to $6$.
</div>

<div class="example" markdown="1">
#### Does $\sum \dfrac{2n + 1}{n^3 + 5}$ converge?

1. For large $n$ the terms behave like $\frac{2n}{n^3} = \frac2{n^2}$.
2. Limit comparison with $b_n = \frac1{n^2}$: $\frac{a_n}{b_n} = \frac{2n^3 + n^2}{n^3 + 5} \to 2$, which is finite and positive.
3. $\sum\frac1{n^2}$ converges (a $p$-series with $p = 2$), so the original series converges too.
</div>

<div class="example" markdown="1">
#### Three more tests in action

1. **Comparison:** $\sum \dfrac{1}{2^n + n}$. Each term is less than $\dfrac{1}{2^n}$, and $\sum \frac1{2^n}$ is a convergent geometric series. So it **converges**.
2. **Alternating:** $\sum \dfrac{(-1)^{n+1}}{\sqrt n}$. Here $b_n = \frac1{\sqrt n}$ decreases to $0$, so it **converges**. But $\sum\frac1{\sqrt n}$ is a $p$-series with $p = \frac12 \le 1$, which diverges. So the convergence is only conditional.
3. **Integral:** $\sum_{n\ge2} \dfrac{1}{n(\ln n)^2}$. Take $f(x) = \frac{1}{x(\ln x)^2}$, which is positive and decreasing, and substitute $u = \ln x$: $$\int_2^\infty \frac{dx}{x(\ln x)^2} = \Big[-\frac{1}{\ln x}\Big]_2^\infty = \frac{1}{\ln 2}.$$ The integral is finite, so the series **converges**.
</div>

!!! warning "Common trap"
    $a_n \to 0$ is **necessary but not sufficient**. The harmonic series $\sum\frac1n$ has terms that shrink to zero, yet it diverges: its partial sums grow like $\ln N$. Pick $\tfrac1n$ in the interactive and push $N$ to $60$. It creeps upwards forever.

## Power series and Taylor polynomials

A **power series** is an "infinite polynomial" $\sum c_n x^n$. The **Taylor series** of $f$ about $0$ (also called the Maclaurin series) chooses the coefficients so that every derivative matches at $0$:

$$\sum_{n=0}^{\infty} \frac{f^{(n)}(0)}{n!}x^n = f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \cdots$$

For the standard functions ($e^x$, $\sin$, $\cos$, $\ln(1+x)$, polynomials) this series equals $f(x)$ inside its radius of convergence. That isn't automatic: a few smooth functions have a Taylor series that converges to something else.

Switch the interactive to **Taylor polynomials** and raise the degree $n$: the red dashed polynomial hugs $f$ over a wider and wider range.

$$e^x = \sum_{n=0}^{\infty}\frac{x^n}{n!}, \qquad \sin x = \sum_{n=0}^{\infty}\frac{(-1)^n x^{2n+1}}{(2n+1)!}, \qquad \frac{1}{1-x} = \sum_{n=0}^\infty x^n \;\; (\lvert x\rvert < 1).$$

<div class="example" markdown="1">
#### Build the degree-3 Taylor polynomial of $\cos x$ about $0$

1. Derivatives at $0$: $\cos 0 = 1$, $-\sin 0 = 0$, $-\cos 0 = -1$ and $\sin 0 = 0$.
2. Divide each by $n!$: $T_3(x) = 1 + 0\cdot x - \dfrac{1}{2!}x^2 + \dfrac{0}{3!}x^3 = 1 - \dfrac{x^2}{2}$.
3. At $x = 0.5$: $T_3 = 0.875$, while $\cos 0.5 = 0.87758\ldots$. The error is $0.0026$.
4. **Error bound:** the next derivative is bounded by $1$, so the Lagrange remainder gives $|\cos x - T_3(x)| \le \dfrac{|x|^4}{4!}$. At $x = 0.5$ that's $\dfrac{0.0625}{24} \approx 0.0026$, so the bound is almost exact here.
</div>

## Taylor's theorem: how big is the error?

Taylor polynomials can be built around any point $a$, not just $0$:

$$T_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k = f(a) + f'(a)(x - a) + \frac{f''(a)}{2!}(x - a)^2 + \dots$$

The degree-$1$ case is the tangent line, the [linear approximation](/calculus/derivatives). **Taylor's theorem** says how far $T_n$ is from $f$. If $f$ has $n + 1$ continuous derivatives between $a$ and $x$, then

$$f(x) = T_n(x) + R_n(x), \qquad R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - a)^{n+1}$$

for some $\xi$ between $a$ and $x$. This is the **Lagrange form of the remainder**, and it generalises the [mean value theorem](/calculus/applications-derivatives) (the case $n = 0$). You rarely know $\xi$, but if $|f^{(n+1)}| \le M$ on that interval, then

$$|f(x) - T_n(x)| \le \frac{M\,|x - a|^{n+1}}{(n+1)!}.$$

!!! idea "Key idea"
    The error shrinks like $|x - a|^{n+1}$ near $a$, which is often written $f(x) = T_n(x) + O\big((x - a)^{n+1}\big)$. Double the distance and the error grows by about $2^{n+1}$; and when one bound $M$ covers every derivative (as for $\sin$, $\cos$ and $e^x$), adding a degree gains a factor of $|x - a|/(n + 2)$. Turn on the error band in the interactive: $f$ always lies inside it, and the band shrinks fast near $0$ as $n$ rises.

<div class="example" markdown="1">
#### How many terms of $e^x$ give $e$ to 6 decimal places?

1. Take $a = 0$, $x = 1$. Every derivative of $e^x$ is $e^x \le e < 3$ on $[0, 1]$, so $M = 3$.
2. We need $\dfrac{3}{(n + 1)!} < 5 \times 10^{-7}$, that is, $(n + 1)! > 6 \times 10^6$.
3. $9! = 362{,}880$ is too small, and $10! = 3{,}628{,}800$ still is. $11! = 39{,}916{,}800$ works, so $n + 1 = 11$ and $n = 10$.
4. So $1 + 1 + \frac1{2!} + \dots + \frac1{10!} = 2.7182818\ldots$, which matches $e$ to $7$ decimal places, comfortably within the bound.
</div>

<div class="example" markdown="1">
#### Estimating $\sqrt{4.1}$ about $a = 4$

1. $f(x) = \sqrt x$: $f(4) = 2$, $f'(x) = \tfrac12x^{-1/2}$ so $f'(4) = \tfrac14$, and $f''(x) = -\tfrac14x^{-3/2}$ so $f''(4) = -\tfrac1{32}$.
2. $T_2(x) = 2 + \tfrac14(x - 4) - \tfrac1{64}(x - 4)^2$, so $T_2(4.1) = 2 + 0.025 - 0.00015625 = 2.02484375$.
3. Remainder: $f'''(x) = \tfrac38x^{-5/2} \le \tfrac38 \cdot 4^{-5/2} = \tfrac{3}{256}$ on $[4, 4.1]$, so the error is at most $\dfrac{3/256}{3!}(0.1)^3 \approx 1.95 \times 10^{-6}$.
4. Indeed $\sqrt{4.1} = 2.024845673\ldots$, which is $1.9 \times 10^{-6}$ away.
</div>

<div class="example" markdown="1">
#### Radius of convergence of $\ln(1+x)$

1. Its Maclaurin series is $\ln(1+x) = x - \frac{x^2}{2} + \frac{x^3}{3} - \cdots = \sum_{n\ge1} \frac{(-1)^{n+1}x^n}{n}$.
2. Ratio test on the terms: $\left|\frac{a_{n+1}}{a_n}\right| = \frac{n}{n+1}|x| \to |x|$.
3. So the series converges for $|x| < 1$ and diverges for $|x| > 1$: the radius of convergence is $R = 1$.
4. In the interactive, outside the shaded band the polynomials peel away from $\ln(1+x)$ however high the degree goes.
</div>

!!! cs "Why CS cares"
    Your computer evaluates $\sin$, $\exp$ and $\log$ with polynomial approximations derived from these ideas, combined with range reduction to keep $x$ small, and the remainder bound is exactly how a library proves its error is below one unit in the last place. The same $O(h^{n+1})$ error terms decide the accuracy of [numerical methods](/numerical/numerical-integration) such as finite differences and Simpson's rule. Convergence rates decide how many terms an algorithm needs. Generating functions, power series whose coefficients count things, are a standard tool for solving recurrences and analysing algorithms.
