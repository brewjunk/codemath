---
title: Hypothesis testing
summary: 'Null hypotheses, p-values, errors and A/B tests.'
visualiser: nulltest
quiz: true
---

## The logic of a test

A hypothesis test asks: **could this data plausibly have come from chance alone?**

1. State a **null hypothesis** $H_0$, the "nothing going on" claim: the coin is fair, the new page converts no better than the old one. State an **alternative** $H_1$: $p \ne 0.5$, or the conversion rate is higher.
2. Choose a **test statistic** that measures how far the data are from what $H_0$ predicts, and work out its distribution **assuming $H_0$ is true** (the null distribution).
3. Compute the **p-value**: the probability, under $H_0$, of a statistic **at least as extreme** as the one observed.
4. If $p \le \alpha$, the **significance level** you fixed in advance (often $0.05$), **reject $H_0$**. Otherwise, don't reject it.

It's proof by contradiction, softened by probability: if $H_0$ were true, data like this would be surprising, so $H_0$ is doubtful.

## The z-test

For a mean with known $\sigma$ (or a large sample), under $H_0: \mu = \mu_0$,

$$z = \frac{\bar x - \mu_0}{\sigma/\sqrt n} \sim \mathcal N(0, 1).$$

A **two-sided** test ($H_1: \mu \ne \mu_0$) counts both tails: $p = 2\,(1 - \Phi(|z|))$. A **one-sided** test ($H_1: \mu > \mu_0$) counts one: $p = 1 - \Phi(z)$. Drag the statistic in the interactive and watch the amber p-value area change.

<div class="example" markdown="1">
#### Did the load time change?

1. The old mean load time was $250$ ms. A new build gives $\bar x = 240$ over $n = 36$ loads, with $\sigma = 30$. Test $H_0: \mu = 250$ against $H_1: \mu \ne 250$.
2. $z = \frac{240 - 250}{30/\sqrt{36}} = \frac{-10}{5} = -2$.
3. $p = 2\,(1 - \Phi(2)) = 2(1 - 0.9772) = 0.0456$. That's below $0.05$, so reject $H_0$: the change is statistically significant at the 5% level.
4. This matches the confidence interval $[230.2, 249.8]$ from Confidence intervals, which excludes $250$. A two-sided test at level $\alpha$ rejects exactly when the $(1 - \alpha)$ interval misses $\mu_0$.
</div>

<div class="example" markdown="1">
#### A/B test of two proportions

1. Version A converts $200$ of $2000$ visitors ($10\%$); version B converts $250$ of $2000$ ($12.5\%$). Is B really better?
2. Under $H_0$ the rates are equal, so pool them: $\hat p = \frac{450}{4000} = 0.1125$.
3. $\mathrm{SE} = \sqrt{\hat p(1 - \hat p)\left(\frac{1}{2000} + \frac{1}{2000}\right)} \approx 0.00999$, so $z = \frac{0.125 - 0.100}{0.00999} \approx 2.50$.
4. Two-sided, $p \approx 0.012$: significant at 5%, though not at 1%.
</div>

## Two kinds of error

| | $H_0$ true | $H_0$ false |
|---|---|---|
| **Reject $H_0$** | **Type I error** (false positive), probability $\alpha$ | correct, probability $1 - \beta$ = **power** |
| **Don't reject** | correct | **Type II error** (false negative), probability $\beta$ |

$\alpha$ is chosen in advance. Power depends on how big the real effect is, on $n$, and on $\alpha$. Turn on **Show an alternative** in the interactive: if the true effect shifts the statistic by $\delta$, the blue area is the power. Smaller $\alpha$ means fewer false positives but less power. More data increases $\delta$ (it grows like $\sqrt n$), and so increases power.

## The χ² goodness-of-fit test

To check whether **counts** match a model, compare the observed counts $O_i$ with the expected counts $E_i$:

$$\chi^2 = \sum_i \frac{(O_i - E_i)^2}{E_i}.$$

Under $H_0$, and if every $E_i$ is at least about $5$, this has approximately a $\chi^2$ distribution with $(\text{categories} - 1)$ degrees of freedom (minus one more for each parameter estimated from the data). Large values are evidence against $H_0$, so the test is one-sided (right tail).

<div class="example" markdown="1">
#### Is this die fair?

1. $60$ rolls give counts $8, 12, 9, 11, 6, 14$. If the die is fair, each $E_i = 10$.
2. $\chi^2 = \frac{4 + 4 + 1 + 1 + 16 + 16}{10} = 4.2$, with $6 - 1 = 5$ degrees of freedom.
3. The 5% critical value for $\chi^2_5$ is $11.07$, and $p \approx 0.52$. So there's no evidence against fairness: counts this uneven are entirely normal for $60$ rolls.
4. The same statistic scores candidate decryptions in [Classical ciphers](/number-theory/classical-ciphers): there, the key that gives the *smallest* $\chi^2$ against English letter frequencies wins.
</div>

!!! warning "Common trap"
    The p-value is **not** the probability that $H_0$ is true, and $1 - p$ is not the probability that the effect is real. "Not significant" doesn't mean "no effect": it may mean too little data (low power). "Significant" doesn't mean "important": with millions of users, a $0.01\%$ change is significant and meaningless. And **multiple testing** inflates false positives. Run $20$ independent tests of true nulls at $\alpha = 0.05$, and $P(\text{at least one rejects}) = 1 - 0.95^{20} \approx 0.64$. Use a Bonferroni threshold of $\alpha/m$, decide the test before seeing the data, and don't stop an A/B test the moment it looks significant ("peeking").

!!! idea "Key idea"
    A test answers a narrow question: how surprising is this data **if** $H_0$ is true? Always report the **effect size with a confidence interval** alongside the p-value: "B converts $2.5$ points better, 95% CI $[0.5, 4.5]$, $p = 0.012$" says far more than "$p < 0.05$".

!!! cs "Why CS cares"
    A/B testing drives product decisions at every large web company, and it is exactly the two-proportion test above, along with its traps: peeking, multiple metrics and novelty effects. Performance regression detection in CI asks whether a benchmark change is noise. Spam filters, anomaly detectors and intrusion detection systems trade type I against type II errors, and you tune the threshold with a precision–recall curve. Randomness test suites (such as NIST SP 800-22 and Dieharder) use χ² tests on the output of random number generators.
