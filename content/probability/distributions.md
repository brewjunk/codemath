---
title: Common distributions
summary: Binomial, geometric, Poisson and normal, and the central limit theorem.
visualiser: distributions
quiz: true
---

## A handful of shapes cover most problems

Most real problems fit a handful of standard distributions. Recognise the situation, and you get the pmf, the mean and the variance for free.

| Distribution | Models | $P(X = k)$ | $E[X]$ | $\operatorname{Var}(X)$ |
|---|---|---|---|---|
| Bernoulli$(p)$ | one trial: success or failure | $p^k(1-p)^{1-k}$ | $p$ | $p(1-p)$ |
| Binomial$(n, p)$ | successes in $n$ independent trials | $\binom nk p^k(1-p)^{n-k}$ | $np$ | $np(1-p)$ |
| Geometric$(p)$ | trials until the first success | $(1-p)^{k-1}p$ | $\frac1p$ | $\frac{1-p}{p^2}$ |
| Poisson$(\lambda)$ | rare events in an interval | $\frac{e^{-\lambda}\lambda^k}{k!}$ | $\lambda$ | $\lambda$ |
| Uniform$\{a..b\}$ | equally likely values | $\frac{1}{b-a+1}$ | $\frac{a+b}{2}$ | $\frac{(b-a+1)^2 - 1}{12}$ |

<div class="example" markdown="1">
#### Binomial: exam guessing

1. A quiz has 10 multiple-choice questions with 4 options each. You guess every one. What's $P(\text{exactly 3 right})$?
2. Each question is an independent trial with $p = \frac14$, so $X \sim \text{Binomial}(10, \frac14)$, read as "$X$ is distributed as Binomial$(10, \frac14)$".
3. $P(X = 3) = \binom{10}{3}\left(\frac14\right)^3\left(\frac34\right)^7 = 120\cdot\frac{1}{64}\cdot\frac{2187}{16384} \approx 0.250$.
4. The expected score is $np = 2.5$.
</div>

**Poisson** describes counts of independent rare events at a constant average rate $\lambda$: requests per second, typos per page, decays per minute. It's the limit of $\text{Binomial}(n, \lambda/n)$ as $n \to \infty$.

**Geometric** is **memoryless**: $P(X > s + t \mid X > s) = P(X > t)$. Having failed 10 times doesn't make success any more likely next time.

<div class="example" markdown="1">
#### Geometric: rolling until a six

1. $X$ is the number of rolls up to and including the first six, so $X \sim \text{Geometric}(\frac16)$ and $E[X] = 6$.
2. $P(X = 3) = \left(\frac56\right)^2\frac16 = \frac{25}{216} \approx 0.116$: two misses, then a hit.
3. $P(X > 10) = \left(\frac56\right)^{10} \approx 0.162$: the first ten rolls all miss.
</div>

<div class="example" markdown="1">
#### Poisson: emails per hour

1. Emails arrive at an average of $\lambda = 3$ per hour. $X$, the number in one hour, is Poisson$(3)$.
2. $P(X = 0) = e^{-3} \approx 0.050$.
3. $P(X = 2) = \dfrac{e^{-3}3^2}{2!} \approx 0.224$.
4. Both $E[X]$ and $\operatorname{Var}(X)$ are $3$.
</div>

## Continuous distributions and the normal

A continuous random variable has a **density** $f(x)$, with $P(a \le X \le b) = \int_a^b f(x)\,dx$. Any single value has probability $0$.

The **normal** distribution $\mathcal N(\mu, \sigma^2)$ has density

$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}e^{-(x-\mu)^2/(2\sigma^2)}.$$

Standardise with $Z = \frac{X - \mu}{\sigma} \sim \mathcal N(0, 1)$, then use the **68–95–99.7 rule**: about 68%, 95% and 99.7% of the mass lies within $1\sigma$, $2\sigma$ and $3\sigma$ of the mean.

<div class="example" markdown="1">
#### z-scores: exam marks $\sim \mathcal N(70, 10^2)$

1. A mark of $85$ has $z = \frac{85 - 70}{10} = 1.5$: one and a half standard deviations above the mean.
2. $P(X > 90)$: here $z = \frac{90 - 70}{10} = 2$. About 95% lies within $2\sigma$, so the 5% outside splits into two tails of about $2.5\%$ each. (Tables give $2.28\%$.)
3. $P(60 < X < 80)$ covers $z$ from $-1$ to $1$, so it's about $68\%$.
</div>

## The central limit theorem

!!! idea "Key idea"
    Average $n$ independent copies of almost **any** distribution (with finite variance). The sample mean $\bar X_n$ is approximately normal:
    $$\bar X_n \approx \mathcal N\left(\mu, \frac{\sigma^2}{n}\right).$$
    That's why the normal is everywhere: measurement errors and heights are sums of many small independent effects.

Switch to *Central limit theorem* mode. With $n = 1$ the histogram of a die is flat. By $n = 5$ it's bell-shaped, and it narrows like $\frac{\sigma}{\sqrt n}$: the **standard error**.

<div class="example" markdown="1">
#### How precise is an average?

1. A benchmark's run time has $\sigma = 12$ ms per run. You average $n = 36$ runs.
2. The standard error is $\frac{\sigma}{\sqrt n} = \frac{12}{6} = 2$ ms.
3. By the CLT, the mean is within $\pm 4$ ms ($2$ standard errors) of the true value about 95% of the time.
4. To halve the error you need **four times** as many runs.
</div>

!!! warning "Common trap"
    The CLT is about **averages** (or sums), not individual values. And it needs independence and finite variance: heavy-tailed data (file sizes, network latencies) converges slowly or not at all. Also check what a geometric variable counts: "trials up to and including the first success" has mean $\frac1p$, but "failures before the first success" has mean $\frac{1-p}{p}$.

!!! cs "Why CS cares"
    Poisson models arrivals in queues and servers. Geometric gives the expected number of retries, or of hash probes. Binomial models bit errors in a packet. The normal and the CLT justify confidence intervals in benchmarking and A/B tests, and normal noise is assumed throughout machine learning (least squares is maximum likelihood under Gaussian noise).
