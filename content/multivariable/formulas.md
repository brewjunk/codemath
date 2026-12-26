## Partial derivatives

[Lesson →](/multivariable/partial-derivatives)

| | |
|---|---|
| Partial derivative | $f_x$: differentiate in $x$, holding $y$ constant |
| Gradient | $\nabla f = (f_x, f_y)$, perpendicular to the level curves |
| Directional derivative | $D_{\mathbf u}f = \nabla f\cdot\mathbf u$ |
| Chain rule | $\frac{df}{dt} = f_x x'(t) + f_y y'(t)$ |
| Second-derivative test | $D = f_{xx}f_{yy} - f_{xy}^2$: $D>0, f_{xx}>0$ min; $D>0, f_{xx}<0$ max; $D<0$ saddle |
| Gradient descent | $\mathbf p \leftarrow \mathbf p - \eta\nabla f(\mathbf p)$ |

## Matrix calculus

[Lesson →](/multivariable/matrix-calculus)

| | |
|---|---|
| Jacobian | $J_{ij} = \partial f_i/\partial x_j$; the chain rule multiplies Jacobians, $J_{g\circ f} = J_g J_f$ |
| Linear and quadratic forms | $\nabla(\mathbf a^{\mathsf T}\mathbf x) = \mathbf a,\quad \nabla(\mathbf x^{\mathsf T}A\mathbf x) = (A + A^{\mathsf T})\mathbf x$ ($= 2A\mathbf x$ if symmetric) |
| Least squares | $\nabla\lVert A\mathbf x - \mathbf b\rVert^2 = 2A^{\mathsf T}(A\mathbf x - \mathbf b)$ |
| Hessian | $H_{ij} = \partial^2 f/\partial x_i\partial x_j$, symmetric for smooth $f$ |
| Backpropagation | apply the chain rule from the loss backwards, reusing each layer's upstream gradient |

## Taylor in n dimensions & convexity

[Lesson →](/multivariable/taylor-convexity)

| | |
|---|---|
| Quadratic model | $f(\mathbf x + \mathbf h) \approx f(\mathbf x) + \nabla f^{\mathsf T}\mathbf h + \tfrac12\mathbf h^{\mathsf T}H\mathbf h$ |
| Classify a stationary point | $H$ positive definite: min; negative definite: max; eigenvalues of both signs: saddle |
| Newton step | $\mathbf x \leftarrow \mathbf x - H^{-1}\nabla f$ |
| Convex | $f(t\mathbf x + (1-t)\mathbf y) \le tf(\mathbf x) + (1-t)f(\mathbf y)$; for smooth $f$, $H \succeq 0$ everywhere; every local min is global |
| Gradient descent on a quadratic | with $H \succ 0$: converges from every start iff $0 < \eta < 2/\lambda_{\max}$ |

## Lagrange multipliers

[Lesson →](/multivariable/lagrange-multipliers)

| | |
|---|---|
| Condition | at an optimum of $f$ on $g = c$: $\nabla f = \lambda\nabla g$ and $g = c$ |
| Lagrangian | $\mathcal L = f - \lambda(g - c)$; set every partial derivative to $0$ |
| Shadow price | $\lambda = \dfrac{d f^*}{dc}$: how the best value changes as the constraint loosens |
| Quadratic form on the unit circle | for symmetric $A$: max and min of $\mathbf x^{\mathsf T}A\mathbf x$ with $\lVert\mathbf x\rVert = 1$ are $\lambda_{\max}, \lambda_{\min}$ |

## Multiple integrals

[Lesson →](/multivariable/multiple-integrals)

| | |
|---|---|
| Rectangle (Fubini) | $\iint_R f\,dA = \int_a^b\!\int_c^d f(x, y)\,dy\,dx$, in either order |
| Product | $\iint g(x)h(y)\,dA = \int g\,dx\cdot\int h\,dy$ on a rectangle |
| Polar | $x = r\cos\theta,\ y = r\sin\theta,\ dA = r\,dr\,d\theta$ |
| Gaussian | $\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt\pi$ |
| Change of variables | $dA = \lvert\det J\rvert\,du\,dv$ |
| Joint density | $P((X, Y) \in R) = \iint_R f_{X,Y}\,dA$ |
