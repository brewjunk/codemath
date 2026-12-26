---
title: Taylor in n dimensions & convexity
summary: 'Quadratic approximation, classifying stationary points, and convex functions.'
visualiser: taylor2d
quiz: true
---

## The quadratic model

In one variable, $f(x + h) \approx f(x) + f'(x)h + \tfrac12 f''(x)h^2$. In $n$ variables the first derivative becomes the gradient and the second becomes the [Hessian](/multivariable/matrix-calculus) $H$:

$$f(\mathbf x + \mathbf h) \approx f(\mathbf x) + \nabla f(\mathbf x)^{\mathsf T}\mathbf h + \tfrac12\,\mathbf h^{\mathsf T}H(\mathbf x)\,\mathbf h.$$

The error divided by $\lVert\mathbf h\rVert^2$ tends to $0$ as $\mathbf h \to \mathbf 0$ (if the second partials are continuous). In the interactive, the amber level curves are the model's and the black ones are $f$'s: close to the point they match, and further out they drift apart.

<div class="example" markdown="1">
#### A quadratic approximation

1. $f(x, y) = e^x + xy^2$ at $(0, 1)$: $f = 1$.
2. $\nabla f = (e^x + y^2,\ 2xy) = (2, 0)$, and $H = \begin{pmatrix} e^x & 2y \\ 2y & 2x \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 2 & 0 \end{pmatrix}$.
3. With $\mathbf h = (0.1, 0.1)$: $\nabla f^{\mathsf T}\mathbf h = 0.2$ and $\mathbf h^{\mathsf T}H\mathbf h = 0.01 + 2(2)(0.01) + 0 = 0.05$.
4. So $f(0.1, 1.1) \approx 1 + 0.2 + 0.025 = 1.225$. The true value is $e^{0.1} + 0.1(1.21) \approx 1.2262$.
</div>

## Classifying stationary points

At a **stationary point** $\nabla f = \mathbf 0$, so the model is just $f(\mathbf x) + \tfrac12\mathbf h^{\mathsf T}H\mathbf h$. The shape depends on the eigenvalues of the symmetric matrix $H$. Write $\mathbf h$ in $H$'s orthonormal eigenvectors and the quadratic becomes $\tfrac12\sum\lambda_i c_i^2$ (see [Symmetric & positive-definite matrices](/linear-algebra/symmetric-matrices)):

| Eigenvalues of $H$ | $H$ is | Stationary point |
|---|---|---|
| all $> 0$ | positive definite | local minimum |
| all $< 0$ | negative definite | local maximum |
| some $> 0$, some $< 0$ | indefinite | saddle point |
| some $= 0$, rest one sign | semidefinite | the test is inconclusive |

In two variables, $\lambda_1\lambda_2 = \det H = f_{xx}f_{yy} - f_{xy}^2 = D$ and $\lambda_1 + \lambda_2 = f_{xx} + f_{yy}$. So $D > 0$ means the eigenvalues share a sign, and the sign of $f_{xx}$ says which. That's exactly the [second-derivative test](/multivariable/partial-derivatives): the eigenvalue version is what generalises to $n$ variables.

<div class="example" markdown="1">
#### Three stationary points

1. $f(x, y) = x^4 + y^4 - 4xy$. Then $\nabla f = (4x^3 - 4y,\ 4y^3 - 4x)$.
2. $\nabla f = \mathbf 0$ means $y = x^3$ and $x = y^3 = x^9$, so $x \in \{0, 1, -1\}$: the points $(0, 0)$, $(1, 1)$ and $(-1, -1)$.
3. $H = \begin{pmatrix} 12x^2 & -4 \\ -4 & 12y^2 \end{pmatrix}$. At $(0, 0)$, $H = \begin{pmatrix} 0 & -4 \\ -4 & 0 \end{pmatrix}$ has eigenvalues $\pm 4$: a saddle.
4. At $(1, 1)$ and $(-1, -1)$, $H = \begin{pmatrix} 12 & -4 \\ -4 & 12 \end{pmatrix}$ has eigenvalues $8$ and $16$: two local minima, both with $f = -2$.
</div>

**Newton's method** minimises the quadratic model exactly: setting its gradient $\nabla f + H\mathbf h$ to zero gives the step $\mathbf h = -H^{-1}\nabla f$. Near a minimum it converges quadratically, like [Newton's method for roots](/numerical/root-finding), because it *is* Newton's method applied to $\nabla f = \mathbf 0$. It also converges to saddles: try it in the interactive.

## Convexity

A set $K$ is **convex** if the segment between any two of its points stays inside it. A function $f$ on a convex set is **convex** if every chord lies on or above the graph:

$$f\big((1 - t)\mathbf a + t\mathbf b\big) \le (1 - t)f(\mathbf a) + t f(\mathbf b) \quad \text{for all } \mathbf a, \mathbf b \text{ and } t \in [0, 1].$$

For twice-differentiable $f$ on an open convex set there is a cleaner test: $f$ is convex **if and only if** $H(\mathbf x)$ is positive semidefinite at every point. (Positive definite everywhere makes it **strictly** convex.)

- Convex: $\mathbf a^{\mathsf T}\mathbf x + c$, $\lVert\mathbf x\rVert^2$, $e^x$, $-\ln x$ for $x > 0$, and $\lVert A\mathbf x - \mathbf b\rVert^2$, whose Hessian $2A^{\mathsf T}A$ is positive semidefinite.
- Building more: non-negative weighted sums of convex functions are convex; so is $f(A\mathbf x + \mathbf b)$ when $f$ is convex; so is the maximum of convex functions.

!!! idea "Key idea"
    For a convex function, **every local minimum is a global minimum**. Suppose $\mathbf x$ is a local minimum but $f(\mathbf y) < f(\mathbf x)$. Points $(1 - t)\mathbf x + t\mathbf y$ with small $t > 0$ are as close to $\mathbf x$ as you like, and convexity gives $f \le (1 - t)f(\mathbf x) + t f(\mathbf y) < f(\mathbf x)$ there. That contradicts $\mathbf x$ being a local minimum. So gradient descent on a convex function can't get stuck in a bad valley.

<div class="example" markdown="1">
#### Is it convex?

1. $f(x, y) = x^2 + xy + y^2$ has $H = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$, with eigenvalues $1$ and $3$. It's positive definite everywhere, so $f$ is strictly convex, and its one stationary point $(0, 0)$ is the global minimum.
2. $f(x, y) = x^4 + y^4 - 4xy$ is not convex: $H(0, 0)$ has the eigenvalue $-4$. Indeed it has two separate minima, which a convex function can't have: convexity would force $f \le -2$ all along the segment between $(1, 1)$ and $(-1, -1)$, but $f(0, 0) = 0$.
</div>

!!! warning "Common trap"
    A positive-definite Hessian **at one point** only makes $f$ convex near that point (when the second partials are continuous). Convexity needs $H \succeq 0$ everywhere on the domain. The banana $(1 - x)^2 + 5(y - x^2)^2$ has a single minimum, yet it isn't convex: switch to Convexity mode to see the shaded region where $H$ has a negative eigenvalue. Also, a semidefinite Hessian at a stationary point decides nothing: $x^4 + y^4$, $-x^4 - y^4$ and $x^4 - y^4$ all have $H = 0$ at the origin.

!!! cs "Why CS cares"
    Least squares, logistic regression, support vector machines and LASSO are all convex problems, so any method that finds a local minimum finds the best answer. Training a neural network isn't convex, which is why initialisation and learning-rate schedules matter there. The Hessian's eigenvalues also govern gradient descent: on a quadratic it converges only if the step $\eta < 2/\lambda_{\max}$, and the condition number $\lambda_{\max}/\lambda_{\min}$ sets how badly it zig-zags.
