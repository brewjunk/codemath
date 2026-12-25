---
title: Inequalities & the law of large numbers
summary: 'Markov, Chebyshev and Chernoff bounds, and why averages settle down.'
visualiser: lln
quiz: true
---

## Bounding what you can't compute

Often you know only a mean, or a mean and a variance, but you still need to say how likely an extreme value is. **Tail bounds** give guaranteed answers from that little information. They're loose, but they hold for *every* distribution.

**Markov's inequality.** If $X \ge 0$ and $a > 0$, then

$$P(X \ge a) \le \frac{E[X]}{a}.$$

*Why:* $X \ge a\cdot\mathbf 1[X \ge a]$ (the indicator is $1$ when $X \ge a$ and $0$ otherwise), and taking expectations gives $E[X] \ge a\,P(X \ge a)$.

**Chebyshev's inequality.** For any $X$ with mean $\mu$ and standard deviation $\sigma > 0$, and any $k > 0$,

$$P\big(|X - \mu| \ge k\sigma\big) \le \frac{1}{k^2}.$$

*Why:* apply Markov to the non-negative variable $(X - \mu)^2$ with $a = k^2\sigma^2$, since $E[(X - \mu)^2] = \sigma^2$.

<div class="example" markdown="1">
#### Two bounds on a server

1. Responses take $100$ ms on average. Markov gives $P(T \ge 500) \le \frac{100}{500} = 0.2$, whatever the distribution.
2. Now suppose the standard deviation is known to be $20$ ms. Then $500$ ms is $k = 20$ standard deviations out, and Chebyshev gives $P(|T - 100| \ge 400) \le \frac{1}{400} = 0.0025$. Knowing the variance tightens the bound a lot.
3. For comparison, within $k = 3$ standard deviations: Chebyshev promises at least $1 - \frac19 \approx 89\%$, while a normal distribution actually has $99.7\%$. The bound is the price of assuming nothing about the shape.
</div>

## The law of large numbers

Let $X_1, \dots, X_n$ be independent, each with mean $\mu$ and variance $\sigma^2$, and let $\bar X_n = \frac1n\sum X_i$ be their average. Then $E[\bar X_n] = \mu$, and because independent variances add,

$$\operatorname{Var}(\bar X_n) = \frac{1}{n^2}\cdot n\sigma^2 = \frac{\sigma^2}{n}.$$

Chebyshev, applied to $\bar X_n$, proves the **weak law of large numbers**:

$$P\big(|\bar X_n - \mu| \ge \varepsilon\big) \le \frac{\sigma^2}{n\varepsilon^2} \;\longrightarrow\; 0 \quad \text{as } n \to \infty.$$

!!! idea "Key idea"
    Averages settle down. The spread of the average shrinks like $\frac{\sigma}{\sqrt n}$, so to halve the error you need **four times** the data. In the interactive, raise $n$ and watch the bundle of running means pinch in on $p$.

## Chernoff and Hoeffding: exponential tails

For sums of independent **bounded** variables there are much stronger bounds. **Hoeffding's inequality** for independent $X_i \in [0, 1]$ (coin flips, success indicators) says

$$P\big(|\bar X_n - \mu| \ge \varepsilon\big) \le 2e^{-2n\varepsilon^2}.$$

The bound falls *exponentially* in $n$, not like $\frac1n$. Chernoff bounds are the same idea, stated for the sum rather than the average. In the interactive, compare the actual fraction of runs outside $p \pm \varepsilon$ with both bounds: Hoeffding is far tighter once $n$ is large.

<div class="example" markdown="1">
#### How many flips to estimate $p$ to within $0.05$, with 95% confidence?

1. We want $P(|\bar X_n - p| \ge 0.05) \le 0.05$. For one flip, $\sigma^2 = p(1 - p) \le \frac14$.
2. **Chebyshev:** $\dfrac{1/4}{n(0.05)^2} \le 0.05$ gives $n \ge 2000$.
3. **Hoeffding:** $2e^{-2n(0.05)^2} \le 0.05$ gives $n \ge \dfrac{\ln 40}{2(0.05)^2} \approx 738$.
4. **The central limit theorem** (an approximation, not a bound) gives $n \approx \dfrac{1.96^2\cdot\frac14}{0.05^2} \approx 385$, which is the number pollsters use.
5. All three answers are valid: the first two are *guarantees*, and the CLT one is a good estimate for large $n$.
</div>

The **central limit theorem**, in [Common distributions](/probability/distributions), goes further than the law of large numbers: it describes the *shape* of the fluctuations, which are approximately normal with standard deviation $\frac{\sigma}{\sqrt n}$.

!!! warning "Common trap"
    The law of large numbers does **not** say that a run of heads makes tails "due" (the gambler's fallacy). Each flip is still 50:50. Early deviations aren't cancelled out; they get *diluted* as $n$ grows. Also, Markov needs $X \ge 0$: it says nothing about variables that can be negative.

!!! cs "Why CS cares"
    Hoeffding and Chernoff bounds are how randomised algorithms are analysed: they show that the load on the busiest server, or the error of a sampling-based estimate, is close to its mean with overwhelming probability. They also give the sample sizes in learning theory (PAC bounds) and in A/B tests. Markov's inequality turns an expected running time into a "fails with probability at most $\frac12$" guarantee, and repeating the algorithm drives the failure probability down geometrically.
