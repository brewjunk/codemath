---
title: Joint distributions & covariance
summary: 'Two random variables at once: marginals, independence, covariance and correlation.'
visualiser: joint
quiz: true
---

## Two random variables at once

Often two quantities vary together: the size and the response time of a request, or a student's two exam marks. Their **joint pmf** lists the probability of each pair:

$$p(x, y) = P(X = x,\ Y = y), \qquad \sum_x\sum_y p(x, y) = 1.$$

It's a table. Edit the weights in the interactive: they're scaled so the table sums to $1$.

**Marginals** are the row and column totals, and they give each variable on its own:

$$P(X = x) = \sum_y p(x, y), \qquad P(Y = y) = \sum_x p(x, y).$$

**Conditional distributions** fix one variable and rescale: $P(Y = y \mid X = x) = \dfrac{p(x, y)}{P(X = x)}$.

$X$ and $Y$ are **independent** when every cell is the product of its marginals: $p(x, y) = P(X = x)\,P(Y = y)$ for **all** $x, y$. One cell that breaks this is enough to make them dependent.

## Covariance and correlation

The **covariance** measures whether $X$ and $Y$ move together:

$$\operatorname{Cov}(X, Y) = E\big[(X - \mu_X)(Y - \mu_Y)\big] = E[XY] - E[X]\,E[Y],$$

where $E[XY] = \sum_x\sum_y xy\,p(x, y)$. In the interactive, the dashed lines are the means. Mass in the blue quadrants (both above or both below average) pushes the covariance up; mass in the red ones pushes it down.

The **correlation** rescales it to lie between $-1$ and $1$, without units:

$$\rho = \frac{\operatorname{Cov}(X, Y)}{\sigma_X\,\sigma_Y}, \qquad -1 \le \rho \le 1.$$

$\rho$ is defined when both variances are positive, and $\rho = \pm1$ exactly when, with probability 1, $Y = aX + b$ for some $a \ne 0$; the sign of $\rho$ is the sign of $a$.

!!! idea "Key idea"
    Covariance is what the variance of a sum was missing:
    $$\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}(X, Y).$$
    Independent variables have $\operatorname{Cov} = 0$, so their variances simply add.

<div class="example" markdown="1">
#### A $2 \times 2$ table

1. Take $p(0, 0) = 0.4$, $p(0, 1) = 0.1$, $p(1, 0) = 0.1$ and $p(1, 1) = 0.4$.
2. Marginals: $P(X = 1) = 0.1 + 0.4 = 0.5$, and likewise $P(Y = 1) = 0.5$. So $E[X] = E[Y] = 0.5$ and $\operatorname{Var}X = \operatorname{Var}Y = 0.25$.
3. Only the cell $(1, 1)$ contributes to $E[XY]$, so $E[XY] = 1\cdot1\cdot0.4 = 0.4$.
4. $\operatorname{Cov} = 0.4 - 0.5 \times 0.5 = 0.15$ and $\rho = \frac{0.15}{\sqrt{0.25 \times 0.25}} = 0.6$: a fairly strong positive link.
5. Not independent: $p(1, 1) = 0.4$, but $P(X = 1)P(Y = 1) = 0.25$. Conditionally, $P(Y = 1 \mid X = 1) = \frac{0.4}{0.5} = 0.8$.
6. $\operatorname{Var}(X + Y) = 0.25 + 0.25 + 2(0.15) = 0.8$. Check directly: $X + Y$ is $0$, $1$ or $2$ with probabilities $0.4$, $0.2$ and $0.4$, so its variance is $1.8 - 1^2 = 0.8$. ✓
</div>

<div class="example" markdown="1">
#### Zero covariance without independence

1. Let $X$ be $0$, $1$ or $2$, each with probability $\frac13$, and let $Y = 1$ if $X = 1$, otherwise $0$. That's the *Cov 0, dependent* example in the interactive.
2. $E[X] = 1$, $E[Y] = \frac13$, and $E[XY] = 1\cdot1\cdot\frac13 = \frac13$.
3. $\operatorname{Cov} = \frac13 - 1\cdot\frac13 = 0$.
4. Yet $Y$ is completely determined by $X$. Covariance only detects *linear* trends, and this relationship goes up and then down.
</div>

!!! warning "Common trap"
    Independent ⇒ covariance $0$, but **not** the other way round, as the second example shows. And correlation isn't causation: ice-cream sales and drownings are correlated because both rise in summer.

!!! cs "Why CS cares"
    The covariance matrix $\Sigma_{ij} = \operatorname{Cov}(X_i, X_j)$ is the heart of principal component analysis (its eigenvectors are the principal directions), of the multivariate normal and of portfolio risk. Feature correlation matters in machine learning: highly correlated features make regression coefficients unstable. In A/B testing and performance work, positively correlated measurements make the variance of a sum bigger than you'd naively expect.
