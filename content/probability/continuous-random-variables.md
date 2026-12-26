---
title: Continuous random variables
summary: Densities, CDFs, the exponential distribution and normal tables.
visualiser: density
quiz: true
---

## Probability as area

A **continuous** random variable, such as a waiting time, a height or a measurement error, can take any value in an interval. You can't list the outcomes, so instead it has a **probability density function** (pdf) $f(x)$ with

$$P(a \le X \le b) = \int_a^b f(x)\,dx, \qquad f(x) \ge 0, \qquad \int_{-\infty}^{\infty} f(x)\,dx = 1.$$

Drag $a$ and $b$ in the interactive: the shaded area *is* the probability.

!!! idea "Key idea"
    $f(x)$ is **not** a probability. It's a probability *per unit length*, and it can be bigger than $1$. Any single value has probability $P(X = x) = 0$, so $<$ and $\le$ give the same answer.

The **cumulative distribution function** (CDF) adds up the density so far:

$$F(x) = P(X \le x) = \int_{-\infty}^{x} f(t)\,dt, \qquad F'(x) = f(x) \text{ wherever } f \text{ is continuous}.$$

$F$ rises from $0$ to $1$, and $P(a \le X \le b) = F(b) - F(a)$. That's the lower panel of the interactive: the amber bar on the left is exactly the shaded area above.

**Expectation and variance** work as before, with sums replaced by integrals:

$$E[X] = \int_{-\infty}^{\infty} x f(x)\,dx, \qquad \operatorname{Var}(X) = E[X^2] - E[X]^2 = \int x^2 f(x)\,dx - \mu^2.$$

<div class="example" markdown="1">
#### Make $f(x) = cx^2$ on $[0, 2]$ a density

1. The total must be $1$: $\int_0^2 cx^2\,dx = \frac{8c}{3} = 1$, so $c = \frac38$.
2. $P(X \le 1) = \int_0^1 \frac38x^2\,dx = \frac18$.
3. $E[X] = \int_0^2 x\cdot\frac38x^2\,dx = \frac38\cdot\frac{2^4}{4} = \frac32$.
4. $E[X^2] = \frac38\cdot\frac{2^5}{5} = \frac{12}{5}$, so $\operatorname{Var}(X) = \frac{12}{5} - \frac94 = \frac{3}{20}$.
</div>

## Three densities to know

| Distribution | Density | $E[X]$ | $\operatorname{Var}(X)$ | Models |
|---|---|---|---|---|
| Uniform$(a, b)$ | $\frac{1}{b - a}$ on $[a, b]$ | $\frac{a + b}{2}$ | $\frac{(b - a)^2}{12}$ | "no idea where in the interval" |
| Exponential$(\lambda)$ | $\lambda e^{-\lambda x}$, $x \ge 0$ | $\frac1\lambda$ | $\frac{1}{\lambda^2}$ | waiting time for a rate-$\lambda$ event |
| Normal $\mathcal N(\mu, \sigma^2)$ | $\frac{1}{\sigma\sqrt{2\pi}}e^{-(x - \mu)^2/(2\sigma^2)}$ | $\mu$ | $\sigma^2$ | sums of many small effects |

The exponential CDF has a closed form, $F(x) = 1 - e^{-\lambda x}$, so $P(X > t) = e^{-\lambda t}$. It's the continuous cousin of the geometric distribution, and it's **memoryless**:

$$P(X > s + t \mid X > s) = \frac{e^{-\lambda(s + t)}}{e^{-\lambda s}} = e^{-\lambda t} = P(X > t).$$

<div class="example" markdown="1">
#### Server lifetimes

1. A disk fails at rate $\lambda = \frac{1}{1000}$ per hour, so its lifetime is Exponential, with mean $1000$ hours.
2. $P(\text{lasts more than } 500 \text{ h}) = e^{-500/1000} = e^{-0.5} \approx 0.607$.
3. Given that it has already run $1000$ hours, the chance it lasts another $500$ is *still* $e^{-0.5}$. An exponential part doesn't wear out.
4. The median lifetime solves $1 - e^{-\lambda m} = \frac12$, so $m = 1000\ln2 \approx 693$ hours, which is below the mean.
</div>

## Normal tables

The normal CDF has no closed form in elementary functions, so it's tabulated for the standard normal $Z \sim \mathcal N(0, 1)$ as $\Phi(z) = P(Z \le z)$. To use the table, standardise with $z = \frac{x - \mu}{\sigma}$. Symmetry gives the negative values: $\Phi(-z) = 1 - \Phi(z)$.

| $z$ | $0.5$ | $1$ | $1.5$ | $1.645$ | $1.96$ | $2$ | $2.5$ | $3$ |
|---|---|---|---|---|---|---|---|---|
| $\Phi(z)$ | $0.6915$ | $0.8413$ | $0.9332$ | $0.9500$ | $0.9750$ | $0.9772$ | $0.9938$ | $0.9987$ |

<div class="example" markdown="1">
#### IQ-style scores $X \sim \mathcal N(100, 15^2)$

1. $P(X < 130)$: $z = \frac{130 - 100}{15} = 2$, so the answer is $\Phi(2) = 0.9772$.
2. $P(85 < X < 130)$: the $z$ values are $-1$ and $2$, so $\Phi(2) - \Phi(-1) = 0.9772 - (1 - 0.8413) = 0.8185$.
3. The cut-off for the top 5%: $\Phi(z) = 0.95$ at $z = 1.645$, so $x = 100 + 1.645 \times 15 \approx 124.7$.
</div>

!!! warning "Common trap"
    A density can exceed $1$: the Uniform$(0, \frac12)$ density is $2$ everywhere on its interval. Only the **area** has to be at most $1$. And $P(X \le 3)$ and $P(X < 3)$ are equal for a continuous variable, but **not** for a discrete one.

!!! cs "Why CS cares"
    Exponential distributions model the time between requests in queueing theory, which is how you size servers and buffers. To sample from any distribution, feed a uniform random number through the inverse CDF, $X = F^{-1}(U)$: for the exponential that's `-log(1 - random()) / lam`. Normal tables and z-scores turn up in benchmarking, anomaly detection and every confidence interval in Statistics.
