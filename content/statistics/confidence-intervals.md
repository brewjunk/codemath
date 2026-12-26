---
title: Confidence intervals
summary: 'How sure you can be about an estimate, and what the interval really means.'
visualiser: intervals
quiz: true
---

## An estimate needs an error bar

A single number like "the mean load time is $240$ ms" hides how uncertain it is. A **confidence interval** gives a range, built from the data, with a stated **confidence level** such as $95\%$.

The recipe is almost always the same:

$$\text{estimate} \;\pm\; (\text{critical value}) \times (\text{standard error}).$$

## The mean, with $\sigma$ known

If $X_1, \dots, X_n$ are Normal (or $n$ is large enough for the central limit theorem), then $\bar X \sim \mathcal N(\mu, \sigma^2/n)$, so

$$P\left(-z^* \le \frac{\bar X - \mu}{\sigma/\sqrt n} \le z^*\right) = 1 - \alpha.$$

In the interactive this is the shaded middle of the bell curve: $95\%$ of sample means land within $1.96$ standard errors of $\mu$, and $2.5\%$ land in each tail. Rearranging the inequality to isolate $\mu$ gives the **$z$-interval**:

$$\bar x \pm z^*\,\frac{\sigma}{\sqrt n}.$$

| Confidence | $80\%$ | $90\%$ | $95\%$ | $99\%$ |
|---|---|---|---|---|
| $z^*$ | $1.282$ | $1.645$ | $1.960$ | $2.576$ |

<div class="example" markdown="1">
#### A 95% interval for load time

1. $n = 36$ page loads have $\bar x = 240$ ms, and $\sigma = 30$ ms is known from long experience.
2. $\mathrm{SE} = 30/\sqrt{36} = 5$, so the margin of error is $1.96 \times 5 = 9.8$ ms.
3. The interval is $240 \pm 9.8 = [230.2,\ 249.8]$ ms.
</div>

## What "95% confident" means

!!! idea "Key idea"
    The $95\%$ describes the **method**, not one interval. If you repeated the whole experiment many times, about $95\%$ of the intervals you built would contain the true $\mu$. Press **Take 100 samples** in the interactive: each dot is one sample. Roughly $5$ in every $100$ land in the red tails, and those are the ones whose intervals miss $\mu$. Drag the amber sample across the edge of the blue zone to see its interval lose $\mu$.

$\mu$ is a fixed number, not a random one, so a particular interval such as $[230.2, 249.8]$ either contains it or doesn't. "There's a $95\%$ probability that $\mu$ is in $[230.2, 249.8]$" is the classic misreading. (That statement needs a prior on $\mu$: see Bayesian inference.)

## The $t$-interval, for unknown $\sigma$

Usually $\sigma$ is unknown, so you plug in the sample standard deviation $s$. That adds extra uncertainty, so the statistic $\frac{\bar X - \mu}{s/\sqrt n}$ follows (exactly, when the data are Normal) **Student's $t$ distribution** with $n - 1$ **degrees of freedom**, which has heavier tails than the Normal. The interval becomes

$$\bar x \pm t^*_{n-1}\,\frac{s}{\sqrt n}.$$

$t^*$ is larger than $z^*$ for small samples: for $95\%$, it's $2.776$ with $4$ df, $2.262$ with $9$, $2.045$ with $29$, and it tends to $1.960$ as $n \to \infty$. Switch the interactive to **z, using s (wrong)** with $n = 5$: cutting the $t$ curve at $\pm 1.96$ leaves only about $88\%$ in the middle, well below the promised level.

<div class="example" markdown="1">
#### A t-interval

1. $n = 10$ measurements have $\bar x = 12.3$ and $s = 2.1$.
2. $\mathrm{SE} = 2.1/\sqrt{10} \approx 0.664$. With $9$ df, $t^* = 2.262$, so the margin is $2.262 \times 0.664 \approx 1.50$.
3. The 95% interval is $[10.80,\ 13.80]$. Using $z^* = 1.96$ instead would give $\pm 1.30$: too narrow.
</div>

## Proportions

For a proportion $\hat p = k/n$ (with $n$ large and $k$ and $n - k$ not too small), the standard error is $\sqrt{\hat p(1 - \hat p)/n}$:

$$\hat p \pm z^*\sqrt{\frac{\hat p(1 - \hat p)}{n}}.$$

<div class="example" markdown="1">
#### A poll

1. In a poll of $n = 1000$, $52\%$ prefer option A. $\mathrm{SE} = \sqrt{0.52 \times 0.48/1000} \approx 0.0158$.
2. The 95% margin is $1.96 \times 0.0158 \approx 0.031$, so the interval is $[48.9\%,\ 55.1\%]$. "Too close to call": it contains $50\%$.
3. A handy rule: since $p(1 - p) \le \frac14$, the 95% margin is at most $1.96 \times \frac{0.5}{\sqrt n} \approx \frac{1}{\sqrt n}$, which is about $3\%$ for $n = 1000$.
</div>

## Choosing the sample size

The margin is $E = z^*\sigma/\sqrt n$, so to reach a target margin $E$ you need

$$n = \left(\frac{z^*\sigma}{E}\right)^2.$$

The width shrinks like $1/\sqrt n$: **halving the margin costs four times the data**. For a proportion with margin $\pm 2\%$ at $95\%$, the worst case is $n = (1.96 \times 0.5 / 0.02)^2 = 2401$.

!!! warning "Common trap"
    A confidence interval covers only **sampling** error: the luck of which items were drawn. It says nothing about bias from a non-random sample, a leading question, or measurement error. A huge, biased sample gives a narrow interval around the wrong answer. And if two intervals overlap, that doesn't by itself mean the difference is not significant: test the difference directly.

!!! cs "Why CS cares"
    Report benchmarks and A/B results with intervals, not bare means: "$240 \pm 10$ ms" against "$232 \pm 11$ ms" is no evidence that the change helped. Load-testing tools report percentiles with confidence bands. In machine learning, the test accuracy of a model is a proportion: on $1000$ test examples, $91\%$ accuracy is really $91 \pm 1.8\%$, which matters when comparing models that differ by $0.5\%$. When the formula assumptions fail, the **bootstrap** (resample the data many times and take percentiles) gives intervals by simulation.
