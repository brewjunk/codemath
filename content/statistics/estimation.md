---
title: Estimation & likelihood
summary: 'Sample mean and variance, bias, and maximum likelihood.'
visualiser: likelihood
quiz: true
---

## From probability to statistics

Probability starts from a model and predicts data. **Statistics runs the other way**: you have data, and want to learn about the model that produced it.

The usual set-up: $X_1, \dots, X_n$ are **independent and identically distributed** (i.i.d.) draws from a distribution with an unknown **parameter** $\theta$, such as a mean $\mu$, a probability $p$ or a rate $\lambda$. An **estimator** $\hat\theta = g(X_1, \dots, X_n)$ is any rule that turns the data into a guess.

Because the data are random, **$\hat\theta$ is a random variable**: a different sample gives a different estimate. So you can ask how good an estimator is on average:

- **Bias:** $\operatorname{bias}(\hat\theta) = E[\hat\theta] - \theta$. The estimator is **unbiased** if the bias is $0$.
- **Variance:** $\operatorname{Var}(\hat\theta)$, how much it wobbles from sample to sample. Its square root is the **standard error**.
- **Mean squared error:** $\operatorname{MSE} = E[(\hat\theta - \theta)^2] = \operatorname{Var}(\hat\theta) + \operatorname{bias}^2$.
- **Consistency:** $\hat\theta \to \theta$ in probability as $n \to \infty$.

## The sample mean and variance

The **sample mean** $\bar X = \frac1n\sum X_i$ is unbiased for $\mu$, with $\operatorname{Var}(\bar X) = \sigma^2/n$ (see Inequalities & the law of large numbers). So its standard error is $\sigma/\sqrt n$: four times the data gives half the uncertainty.

The **sample variance** divides by $n - 1$, not $n$:

$$S^2 = \frac{1}{n - 1}\sum_{i=1}^{n}(X_i - \bar X)^2.$$

The reason: deviations from $\bar X$ are systematically smaller than deviations from the true $\mu$, because $\bar X$ is chosen from the same data to be as close as possible to it. In fact $E\left[\sum (X_i - \bar X)^2\right] = (n - 1)\sigma^2$, so dividing by $n - 1$ makes $E[S^2] = \sigma^2$. (This is **Bessel's correction**.) Dividing by $n$ instead gives $E = \frac{n-1}{n}\sigma^2$, which is biased low. The interactive's second mode simulates both.

<div class="example" markdown="1">
#### Summarising a sample

1. Data: $2, 4, 4, 5, 7, 8$. Then $n = 6$ and $\bar x = \frac{30}{6} = 5$.
2. The deviations are $-3, -1, -1, 0, 2, 3$, and their squares add up to $9 + 1 + 1 + 0 + 4 + 9 = 24$.
3. $s^2 = \frac{24}{6 - 1} = 4.8$ and $s = \sqrt{4.8} \approx 2.19$.
4. The estimated standard error of the mean is $s/\sqrt n = 2.19/\sqrt6 \approx 0.89$.
</div>

## Maximum likelihood

The **likelihood** of a parameter value is the probability (or density) of the data you actually saw, viewed as a function of $\theta$:

$$L(\theta) = \prod_{i=1}^{n} f(x_i;\, \theta), \qquad \ell(\theta) = \log L(\theta) = \sum_{i=1}^{n}\log f(x_i;\, \theta).$$

The **maximum likelihood estimate (MLE)** $\hat\theta$ is the value that makes the observed data most probable. Taking logs turns the product into a sum, which is much easier to differentiate (and stops the numbers underflowing), and doesn't move the maximum. Usually you solve $\ell'(\theta) = 0$.

<div class="example" markdown="1">
#### MLE for a coin

1. You see $k$ heads in $n$ flips. Then $\ell(p) = k\log p + (n - k)\log(1 - p)$.
2. $\ell'(p) = \frac{k}{p} - \frac{n - k}{1 - p} = 0$ gives $k(1 - p) = (n - k)p$, so $\hat p = \frac{k}{n}$. (Check: $\ell'' < 0$, so it's a maximum.)
3. The intuitive answer, the proportion of heads, *is* the MLE.
</div>

<div class="example" markdown="1">
#### MLE for an exponential rate

1. Waiting times $2, 3, 1, 4, 5$ are modelled as Exponential($\lambda$), with $f(x) = \lambda e^{-\lambda x}$.
2. $\ell(\lambda) = n\log\lambda - \lambda\sum x_i = 5\log\lambda - 15\lambda$.
3. $\ell'(\lambda) = \frac{5}{\lambda} - 15 = 0$ gives $\hat\lambda = \frac{5}{15} = \frac13$. In general $\hat\lambda = \frac{n}{\sum x_i} = \frac{1}{\bar x}$: one over the mean waiting time.
</div>

For the Normal distribution the MLEs are $\hat\mu = \bar x$ and $\hat\sigma^2 = \frac1n\sum(x_i - \bar x)^2$: the version that divides by $n$, so it's slightly biased. Under standard regularity conditions, MLEs are consistent and, for large $n$, have the smallest possible variance; but "best for large $n$" doesn't mean unbiased for small $n$.

!!! idea "Key idea"
    The likelihood curve says how compatible each parameter value is with the data. Its **peak** is the estimate, and its **width** is the uncertainty: with more data the curve sharpens around the true value. Drag the candidate value in the interactive and watch the likelihood ratio $L(\theta)/L(\hat\theta)$ fall.

!!! warning "Common trap"
    The likelihood is **not** a probability distribution over $\theta$: it needn't integrate to $1$, and "$L(0.3) = 0.02$" doesn't mean "$\theta$ is $0.3$ with probability $0.02$". Turning it into a probability for $\theta$ needs a prior: that's Bayesian inference. Also, unbiased isn't automatically better: a slightly biased estimator with much smaller variance can have a lower MSE.

!!! cs "Why CS cares"
    Training a machine-learning classifier by minimising **cross-entropy loss** is exactly maximising the log-likelihood of the labels. Least squares is maximum likelihood under Gaussian noise. Benchmarks are estimates too: report the mean run time **with its standard error**, and use $n - 1$ when you compute the spread. Language models are trained by maximising the likelihood of the next token.
