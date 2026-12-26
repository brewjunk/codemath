---
title: Bayesian inference
summary: 'Priors, posteriors and updating beliefs with data.'
visualiser: betabinom
quiz: true
---

## Parameters as uncertain quantities

[Estimation](/statistics/estimation) treats an unknown parameter, such as a coin's probability of heads $p$, as a fixed number to be estimated. The **Bayesian** view treats it as uncertain and describes that uncertainty with a probability distribution. Learning from data is then just [Bayes' theorem](/probability/conditional-bayes) applied to the parameter:

$$\underbrace{f(\theta \mid \text{data})}_{\text{posterior}} = \frac{\overbrace{P(\text{data} \mid \theta)}^{\text{likelihood}}\ \overbrace{f(\theta)}^{\text{prior}}}{P(\text{data})} \;\propto\; \text{likelihood} \times \text{prior}.$$

- The **prior** $f(\theta)$ is what you believe before seeing the data.
- The **likelihood** is how probable the data is for each value of $\theta$. It's the same function that maximum likelihood maximises.
- The **posterior** is what you believe afterwards. The denominator $P(\text{data}) = \int P(\text{data} \mid \theta)f(\theta)\,d\theta$ just makes it integrate to $1$, so you can often ignore it and normalise at the end.

## The Beta–Binomial model

For a coin with unknown bias $p$, a convenient prior is the **Beta distribution**, with density

$$f(p) = \frac{p^{\alpha - 1}(1 - p)^{\beta - 1}}{B(\alpha, \beta)}, \qquad 0 < p < 1,$$

where $B(\alpha, \beta)$ is the constant that makes it integrate to $1$. Its mean is $\dfrac{\alpha}{\alpha + \beta}$. $\text{Beta}(1, 1)$ is uniform, and larger $\alpha + \beta$ means a more confident prior: think of $\alpha$ and $\beta$ as "imaginary heads and tails seen before the experiment".

Now observe $h$ heads and $t$ tails. The likelihood is $p^h(1 - p)^t$, so

$$f(p \mid \text{data}) \propto p^h(1 - p)^t \cdot p^{\alpha - 1}(1 - p)^{\beta - 1} = p^{\alpha + h - 1}(1 - p)^{\beta + t - 1}.$$

That's another Beta distribution: **the posterior is $\text{Beta}(\alpha + h,\ \beta + t)$**. A prior with this property, where the posterior has the same form, is called **conjugate**. Updating is just counting.

!!! idea "Key idea"
    The posterior mean $\dfrac{\alpha + h}{\alpha + \beta + n}$ is a weighted average of the prior mean $\dfrac{\alpha}{\alpha + \beta}$ and the data's estimate $\dfrac hn$, with weights $\alpha + \beta$ and $n$. With little data the prior dominates. With lots of data the posterior concentrates near $h/n$, whatever reasonable prior you started from. Watch it happen in the interactive.

<div class="example" markdown="1">
#### Updating a prior

1. Prior $\text{Beta}(2, 2)$: mean $\tfrac12$, mildly confident the coin is fair.
2. Data: $10$ flips, $8$ heads and $2$ tails.
3. Posterior: $\text{Beta}(2 + 8,\ 2 + 2) = \text{Beta}(10, 4)$.
4. Posterior mean $= \tfrac{10}{14} \approx 0.714$. That's between the prior mean $0.5$ and the MLE $0.8$, pulled towards the data because $n = 10$ outweighs $\alpha + \beta = 4$.
5. The **MAP** (posterior mode) is $\dfrac{\alpha - 1}{\alpha + \beta - 2} = \tfrac{9}{12} = 0.75$.
</div>

## Summarising the posterior

- **Point estimates**: the posterior mean, or the **MAP** estimate (the posterior's peak). With a uniform prior the MAP equals the maximum-likelihood estimate.
- **Credible interval**: an interval holding $95\%$ of the posterior probability. Unlike a [confidence interval](/statistics/confidence-intervals), it means exactly what people want it to mean: "given the data, $p$ is in here with probability $0.95$." The price is that it depends on the prior.
- **Prediction**: the probability that the next flip is heads, averaged over the posterior, is the posterior mean $\dfrac{\alpha + h}{\alpha + \beta + n}$. With a uniform prior that's **Laplace's rule of succession**, $\dfrac{h + 1}{n + 2}$. It never predicts probability $0$ for something that hasn't happened yet.

<div class="example" markdown="1">
#### A tiny A/B test

1. A new button gets $3$ clicks from $10$ visitors. With a uniform prior, the posterior for its click rate is $\text{Beta}(1 + 3,\ 1 + 7) = \text{Beta}(4, 8)$.
2. Posterior mean $= \tfrac{4}{12} = \tfrac13$, a little above the raw $0.3$, because of the prior's imaginary one click and one non-click.
3. The probability that the next visitor clicks is also $\tfrac13$. With so little data the $95\%$ credible interval is wide, about $[0.11, 0.61]$, an honest picture of the uncertainty.
</div>

!!! warning "Common trap"
    A strong prior needs strong evidence to overturn: try $\text{Beta}(30, 30)$ against a biased coin and watch how many flips the posterior needs. Never give probability exactly $0$ to a value that's possible, because no amount of data can revive it (the posterior stays $0$ there). And don't confuse $P(\text{data} \mid \theta)$ with $P(\theta \mid \text{data})$: mixing them up (the prosecutor's fallacy) ignores the prior, the same mistake as the [base-rate fallacy](/probability/conditional-bayes).

!!! cs "Why CS cares"
    Spam filters are naive Bayes classifiers. A/B testing platforms and **Thompson sampling** for bandit problems keep a Beta posterior for each option and sample from them to decide what to show next. Language models smooth counts with priors so unseen words don't get probability zero (Laplace smoothing is exactly the rule of succession). Probabilistic programming languages such as Stan and PyMC automate Bayesian updating for models with no conjugate shortcut.
