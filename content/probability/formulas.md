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

## Continuous random variables

[Lesson →](/probability/continuous-random-variables)

| | |
|---|---|
| Density | $P(a \le X \le b) = \int_a^b f$; $\;\int_{-\infty}^{\infty} f = 1$ |
| CDF | $F(x) = \int_{-\infty}^x f$; $F' = f$ where $f$ is continuous |
| Moments | $E[X] = \int x f(x)\,dx$; $\operatorname{Var}X = E[X^2] - E[X]^2$ |
| Uniform$(a, b)$ | mean $\frac{a+b}{2}$, variance $\frac{(b-a)^2}{12}$ |
| Exponential$(\lambda)$ | $P(X > t) = e^{-\lambda t}$; mean $\frac1\lambda$; memoryless |
| Normal | $P(X \le x) = \Phi\left(\frac{x-\mu}{\sigma}\right)$ |

## Joint distributions & covariance

[Lesson →](/probability/joint-distributions)

| | |
|---|---|
| Marginal | $P(X = x) = \sum_y P(X = x, Y = y)$ |
| Conditional | $P(Y = y \mid X = x) = \frac{P(X = x, Y = y)}{P(X = x)}$ |
| Independent | $P(X = x, Y = y) = P(X = x)P(Y = y)$ for all $x, y$ |
| Covariance | $\operatorname{Cov}(X, Y) = E[XY] - E[X]E[Y]$ |
| Correlation | $\rho = \frac{\operatorname{Cov}(X, Y)}{\sigma_X\sigma_Y} \in [-1, 1]$ |
| Sum | $\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}(X, Y)$ |

## Inequalities & the law of large numbers

[Lesson →](/probability/limit-theorems)

| | |
|---|---|
| Markov ($X \ge 0$) | $P(X \ge a) \le \frac{E[X]}{a}$ |
| Chebyshev | $P(\lvert X - \mu\rvert \ge k\sigma) \le \frac{1}{k^2}$ |
| Mean of $n$ | $\operatorname{Var}\bar X = \sigma^2/n$ |
| Weak law | $P(\lvert\bar X_n - \mu\rvert \ge \varepsilon) \le \frac{\sigma^2}{n\varepsilon^2} \to 0$ |
| Hoeffding ($X_i \in [0, 1]$) | $P(\lvert\bar X_n - \mu\rvert \ge \varepsilon) \le 2e^{-2n\varepsilon^2}$ |

## Probability in algorithms

[Lesson →](/probability/randomised-algorithms)

| | |
|---|---|
| Indicator trick | $E[\text{count}] = \sum P(\text{event}_i)$ |
| Balls into bins | load factor $\alpha = n/m$; expected empty bins $m(1 - \frac1m)^n$ |
| Expected collisions | $\binom n2\frac1m$ |
| Birthday bound | $k$ keys in $m$ buckets: $P(\text{no collision}) \approx e^{-k^2/2m}$; 50% at $k \approx 1.18\sqrt m$ |
| Coupon collector | $E = mH_m \approx m\ln m$ |
| Randomised quicksort | $P(i, j \text{ compared}) = \frac{2}{j - i + 1}$; $E \approx 2n\ln n$ |
| Amplification | error $\delta$ per run $\Rightarrow \delta^t$ after $t$ independent runs (one-sided) |

## Entropy & information

[Lesson →](/probability/entropy)

| | |
|---|---|
| Surprisal | $I(x) = -\log_2 p(x)$ bits |
| Entropy | $H(X) = -\sum p\log_2 p$, $\ 0 \le H \le \log_2 n$ |
| Chain rule | $H(X, Y) = H(X) + H(Y \mid X)$; mutual information $I(X;Y) = H(Y) - H(Y\mid X)$ |
| Kraft | prefix code with lengths $\ell_i$ exists iff $\sum 2^{-\ell_i} \le 1$ |
| Source coding | optimal (Huffman) average length $H \le L < H + 1$ |
| Cross-entropy, KL | $H(p, q) = -\sum p\log q,\quad D_{\mathrm{KL}}(p\Vert q) = H(p, q) - H(p) \ge 0$ |
