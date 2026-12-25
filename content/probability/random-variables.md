---
title: Random variables & expectation
summary: Expected value, variance and linearity of expectation.
visualiser: expectation
quiz: true
---

## Random variables

A **random variable** $X$ is a function from outcomes to numbers: the sum of two dice, the number of heads, or the running time of a randomised algorithm. A **discrete** random variable has a **probability mass function** (pmf), $p(x) = P(X = x)$, with $\sum_x p(x) = 1$.

## Expectation

The **expected value** is the probability-weighted average:

$$E[X] = \sum_x x\,P(X = x).$$

Physically, it's the **balance point** of the distribution: put the bars on a seesaw and $E[X]$ is where it balances. Drag the bars in the interactive and watch ▲ move. It's the long-run average of many repetitions; it need not be a value $X$ can actually take ($3.5$ for a die).

For a function of $X$: $E[g(X)] = \sum_x g(x)\,P(X = x)$.

## Linearity of expectation

$$E[X + Y] = E[X] + E[Y], \qquad E[aX + b] = aE[X] + b.$$

This holds **always**, even when $X$ and $Y$ are dependent. It's the most useful fact in probability.

!!! idea "Key idea"
    To find the expected *count* of something, write the count as a sum of **indicator variables** $I_k \in \{0, 1\}$, then use $E[I_k] = P(\text{event } k)$. You never need the full distribution of the count.

<div class="example" markdown="1">
#### The hat-check problem

1. $n$ people's hats are handed back at random. What's the expected number of people who get their own hat back?
2. Let $I_k = 1$ if person $k$ gets their own hat. Then $P(I_k = 1) = \frac1n$.
3. The count is $X = I_1 + \cdots + I_n$, so $E[X] = n\cdot\frac1n = 1$.
4. The $I_k$ are dependent, but linearity doesn't care. The answer is $1$ for every $n$.
</div>

## Variance

The **variance** measures spread around the mean:

$$\operatorname{Var}(X) = E\left[(X - \mu)^2\right] = E[X^2] - E[X]^2,$$

and the **standard deviation** is $\sigma = \sqrt{\operatorname{Var}(X)}$, in the same units as $X$.

| Property | Formula |
|---|---|
| Shift and scale | $\operatorname{Var}(aX + b) = a^2\operatorname{Var}(X)$ |
| Independent sum | $\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$ |
| In general | $\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}(X, Y)$, where the **covariance** is $\operatorname{Cov}(X, Y) = E[XY] - E[X]E[Y]$ (zero when $X$ and $Y$ are independent) |

<div class="example" markdown="1">
#### A fair die

1. $E[X] = \frac{1 + 2 + \cdots + 6}{6} = 3.5$.
2. $E[X^2] = \frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6}$.
3. $\operatorname{Var}(X) = \frac{91}{6} - 3.5^2 = \frac{91}{6} - \frac{49}{4} = \frac{35}{12} \approx 2.92$, so $\sigma \approx 1.71$.
4. The sum of two dice has mean $7$ and variance $\frac{35}{6}$, because the dice are independent.
5. Shift and scale: you win $Y = 2X + 3$ dollars. Then $E[Y] = 2(3.5) + 3 = 10$ and $\operatorname{Var}(Y) = 2^2\cdot\frac{35}{12} = \frac{35}{3} \approx 11.67$. The $+3$ moves every outcome equally, so it adds no spread.
</div>

!!! warning "Common trap"
    $E[XY] = E[X]E[Y]$ and $\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y$ need **independence** (or at least zero covariance), but linearity of expectation never does. Also, in general $E[g(X)] \ne g(E[X])$: for example, $E[X^2] \ge E[X]^2$.

!!! cs "Why CS cares"
    Average-case analysis is expected running time. Randomised quicksort's $O(n\log n)$ comes from summing indicators "elements $i$ and $j$ are compared". Hash tables' expected $O(1)$ lookups, expected game payoffs, the loss functions of machine learning (expected error) and the risk metrics of finance are all expectations. Variance tells you how far to trust an average.
