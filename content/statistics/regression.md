---
title: Regression & classification
summary: 'Fitting lines and logistic models, and judging the fit.'
visualiser: regress
quiz: true
---

## Fitting a line

You have pairs $(x_1, y_1), \dots, (x_n, y_n)$ and want to predict $y$ from $x$ with a line $\hat y = a + bx$. The **residual** of point $i$ is $e_i = y_i - \hat y_i$, its vertical miss. **Least squares** chooses $a$ and $b$ to minimise the sum of squared residuals,

$$\text{SSE}(a, b) = \sum_{i=1}^n (y_i - a - bx_i)^2.$$

Setting both [partial derivatives](/multivariable/partial-derivatives) to zero gives the answer. With $S_{xx} = \sum(x_i - \bar x)^2$ and $S_{xy} = \sum(x_i - \bar x)(y_i - \bar y)$:

$$b = \frac{S_{xy}}{S_{xx}}, \qquad a = \bar y - b\bar x.$$

So the line always passes through the point of means $(\bar x, \bar y)$. Squaring makes the problem easy to solve and punishes big misses heavily, which is also why a single outlier can drag the line a long way. Try "Add an outlier" in the interactive.

<div class="example" markdown="1">
#### A least-squares line by hand

1. Data: $(1, 2), (2, 3), (3, 5), (4, 6)$. Means: $\bar x = 2.5$ and $\bar y = 4$.
2. Deviations: $x - \bar x = -1.5, -0.5, 0.5, 1.5$ and $y - \bar y = -2, -1, 1, 2$.
3. $S_{xx} = 2.25 + 0.25 + 0.25 + 2.25 = 5$ and $S_{xy} = 3 + 0.5 + 0.5 + 3 = 7$.
4. $b = 7/5 = 1.4$ and $a = 4 - 1.4 \times 2.5 = 0.5$, so $\hat y = 0.5 + 1.4x$. The residuals are $0.1, -0.3, 0.3, -0.1$, and they sum to $0$, as least-squares residuals always do.
</div>

## How good is the fit?

The **coefficient of determination** compares the line's errors with the spread of $y$ about its mean:

$$R^2 = 1 - \frac{\text{SSE}}{S_{yy}}, \qquad S_{yy} = \sum(y_i - \bar y)^2.$$

$R^2 = 1$ means a perfect fit, and $R^2 = 0$ means the line does no better than predicting $\bar y$ every time. For a straight-line fit, $R^2 = r^2$, where $r = \dfrac{S_{xy}}{\sqrt{S_{xx}S_{yy}}}$ is the sample [correlation](/probability/joint-distributions). In the example, $S_{yy} = 10$ and $\text{SSE} = 0.2$, so $R^2 = 0.98$.

## Many inputs: the matrix form

With several features, write the model as $\hat{\mathbf y} = X\boldsymbol\beta$. Each row of $X$ is one data point, with a leading $1$ for the intercept. Minimising $\lVert\mathbf y - X\boldsymbol\beta\rVert^2$ is exactly the [least-squares problem](/linear-algebra/orthogonality): the residual must be orthogonal to the columns of $X$, which gives the **normal equations**

$$X^{\mathsf T}X\,\boldsymbol\beta = X^{\mathsf T}\mathbf y.$$

The same answer comes from setting the [gradient](/multivariable/matrix-calculus) $-2X^{\mathsf T}(\mathbf y - X\boldsymbol\beta)$ to zero. With many features the fit can memorise noise (**overfitting**). **Ridge regression** adds a penalty $\lambda\lVert\boldsymbol\beta\rVert^2$, which changes the equations to $(X^{\mathsf T}X + \lambda I)\boldsymbol\beta = X^{\mathsf T}\mathbf y$ and keeps the solution stable.

## Classification: logistic regression

To predict a yes/no label $y \in \{0, 1\}$, a line is the wrong shape: its predictions run past $0$ and $1$. Instead, model the **probability** with the **sigmoid** $\operatorname{sig}(z) = \dfrac{1}{1 + e^{-z}}$, which squashes any number into $(0, 1)$:

$$P(y = 1 \mid \mathbf x) = \operatorname{sig}(w_0 + w_1x_1 + \dots + w_dx_d).$$

Equivalently, the **log-odds** $\ln\dfrac{p}{1 - p}$ is linear in $\mathbf x$. The **decision boundary** $p = \tfrac12$ is where $w_0 + \mathbf w \cdot \mathbf x = 0$: a straight line (or plane). Logistic regression is a linear classifier.

The weights are fitted by maximum [likelihood](/statistics/estimation). That's the same as minimising the average **cross-entropy** loss (see [Entropy](/probability/entropy)):

$$L(\mathbf w) = -\frac1n\sum_{i=1}^n\big[y_i\ln p_i + (1 - y_i)\ln(1 - p_i)\big], \qquad \nabla L = \frac1n\sum_{i=1}^n (p_i - y_i)\,\mathbf x_i.$$

There's no closed form, but $L$ is [convex](/multivariable/taylor-convexity), so it has no bad local minima: gradient descent with a small enough step heads for the global minimum. (If the classes are perfectly separable there is no minimum at all, since the weights can grow forever; that's one reason a small penalty $\lambda\lVert\mathbf w\rVert^2$ is usually added.) The gradient has the same "error times input" shape as in least squares.

<div class="example" markdown="1">
#### Using a fitted model

1. A spam filter has $P(\text{spam}) = \operatorname{sig}(-3 + 0.8x)$, where $x$ is the number of suspicious words.
2. For $x = 5$: $z = -3 + 4 = 1$, so $p = \operatorname{sig}(1) = \dfrac{1}{1 + e^{-1}} \approx 0.731$. Classify as spam.
3. The boundary is $-3 + 0.8x = 0$, at $x = 3.75$. Each extra word adds $0.8$ to the log-odds, so it multiplies the odds by $e^{0.8} \approx 2.23$.
</div>

!!! warning "Common trap"
    Correlation isn't causation: a good fit says nothing about *why* $y$ moves with $x$. Don't extrapolate far beyond the data. A high $R^2$ doesn't mean the model is right, so always look at the residuals: a curved pattern means a line is the wrong shape. And judge a model on data it wasn't trained on: accuracy on the training set flatters it.

!!! cs "Why CS cares"
    Linear and logistic regression are the baselines every machine-learning model is compared against, and a neural network's final layer is often exactly a logistic (or softmax) regression. Least squares is everywhere, from calibrating sensors to fitting performance models of code ("time $\approx a + bn\log n$"). The gradient $(p - y)\mathbf x$ is the same update that [backpropagation](/multivariable/matrix-calculus) sends through deeper networks.
