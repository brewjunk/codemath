## Probability basics

[Lesson →](/probability/probability-basics)

| | |
|---|---|
| Equally likely outcomes | $P(A) = \lvert A\rvert / \lvert\Omega\rvert$ |
| Complement | $P(A^c) = 1 - P(A)$ |
| Inclusion–exclusion | $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ |
| Union bound | $P\left(\bigcup A_i\right) \le \sum P(A_i)$ |
| At least one | $1 - P(\text{none})$ |

## Conditional probability & Bayes

[Lesson →](/probability/conditional-bayes)

| | |
|---|---|
| Conditional | $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ |
| Multiplication rule | $P(A \cap B) = P(A \mid B)P(B)$ |
| Independence | $P(A \cap B) = P(A)P(B)$ |
| Total probability | $P(A) = \sum_i P(A \mid B_i)P(B_i)$ |
| Bayes | $P(B \mid A) = \frac{P(A \mid B)P(B)}{P(A \mid B)P(B) + P(A \mid B^c)P(B^c)}$ |

## Random variables & expectation

[Lesson →](/probability/random-variables)

| | |
|---|---|
| Expectation | $E[X] = \sum_x x\,P(X = x)$; $\;E[g(X)] = \sum_x g(x)P(X = x)$ |
| Linearity (always) | $E[aX + bY + c] = aE[X] + bE[Y] + c$ |
| Indicators | $E[I_A] = P(A)$ |
| Variance | $\operatorname{Var}(X) = E[X^2] - E[X]^2$ |
| Scaling | $\operatorname{Var}(aX + b) = a^2\operatorname{Var}(X)$ |
| Independent sums | $\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y$, $\;E[XY] = E[X]E[Y]$ |

## Common distributions

[Lesson →](/probability/distributions)

| | |
|---|---|
| Binomial$(n, p)$ | $\binom nk p^k(1-p)^{n-k}$; mean $np$, variance $np(1-p)$ |
| Geometric$(p)$ | $(1-p)^{k-1}p$; mean $\frac1p$, variance $\frac{1-p}{p^2}$ |
| Poisson$(\lambda)$ | $e^{-\lambda}\lambda^k/k!$; mean $=$ variance $= \lambda$ |
| Normal $\mathcal N(\mu, \sigma^2)$ | $z = (x - \mu)/\sigma$; 68–95–99.7 within $1, 2, 3\sigma$ |
| Central limit theorem | $\bar X_n \approx \mathcal N(\mu, \sigma^2/n)$ |
| Standard error | $\sigma/\sqrt n$ |
