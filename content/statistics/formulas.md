## Estimation & likelihood

[Lesson →](/statistics/estimation)

| | |
|---|---|
| Bias | $E[\hat\theta] - \theta$ |
| Mean squared error | $\operatorname{MSE} = \operatorname{Var}(\hat\theta) + \operatorname{bias}^2$ |
| Sample mean | $\bar X = \frac1n\sum X_i$; $\operatorname{SE} = \sigma/\sqrt n$ |
| Sample variance | $S^2 = \frac{1}{n-1}\sum(X_i - \bar X)^2$ (unbiased); dividing by $n$ gives $\frac{n-1}{n}\sigma^2$ on average |
| Likelihood | $L(\theta) = \prod f(x_i; \theta)$, $\;\ell(\theta) = \sum\log f(x_i; \theta)$; MLE solves $\ell'(\theta) = 0$ |
| Common MLEs | Bernoulli $\hat p = k/n$; Exponential $\hat\lambda = 1/\bar x$; Normal $\hat\mu = \bar x$, $\hat\sigma^2 = \frac1n\sum(x_i - \bar x)^2$ |

## Confidence intervals

[Lesson →](/statistics/confidence-intervals)

| | |
|---|---|
| Shape | estimate $\pm$ critical value $\times$ standard error |
| Mean, $\sigma$ known | $\bar x \pm z^*\sigma/\sqrt n$ |
| $z^*$ | $80\%$: $1.282$; $90\%$: $1.645$; $95\%$: $1.960$; $99\%$: $2.576$ |
| Mean, $\sigma$ unknown | $\bar x \pm t^*_{n-1}\,s/\sqrt n$ |
| $t^*$ at $95\%$ | $2.776$ (4 df), $2.262$ (9), $2.045$ (29), $\to 1.960$ |
| Proportion | $\hat p \pm z^*\sqrt{\hat p(1 - \hat p)/n}$; 95% margin $\le 1/\sqrt n$ |
| Sample size | $n = (z^*\sigma/E)^2$; proportion worst case $(z^* \cdot 0.5/E)^2$ |
| Meaning | about $95\%$ of intervals built this way contain $\mu$ |

## Hypothesis testing

[Lesson →](/statistics/hypothesis-testing)

| | |
|---|---|
| p-value | $P(\text{statistic at least this extreme} \mid H_0)$; reject if $p \le \alpha$ |
| z-test | $z = \frac{\bar x - \mu_0}{\sigma/\sqrt n}$; two-sided $p = 2(1 - \Phi(\lvert z\rvert))$ |
| Two proportions | pooled $\hat p$; $z = \frac{\hat p_B - \hat p_A}{\sqrt{\hat p(1 - \hat p)(1/n_A + 1/n_B)}}$ |
| Errors | type I (reject true $H_0$) $= \alpha$; type II $= \beta$; power $= 1 - \beta$ |
| $\chi^2$ goodness of fit | $\sum\frac{(O - E)^2}{E}$, df $=$ categories $- 1$; $5\%$ critical: $3.84$ (1 df), $11.07$ (5 df) |
| Multiple tests | $P(\ge 1 \text{ false positive}) = 1 - (1 - \alpha)^m$; Bonferroni $\alpha/m$ |
| Duality | two-sided test rejects $\iff$ $(1 - \alpha)$ interval excludes $\mu_0$ |
