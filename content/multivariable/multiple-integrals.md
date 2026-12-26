---
title: Multiple integrals
summary: 'Double integrals, changing variables, and joint densities.'
visualiser: multint
quiz: true
---

## Volume under a surface

A single integral adds up $f(x)\,\Delta x$ over thin strips. A **double integral** adds up $f(x, y)\,\Delta A$ over small cells of a region $D$ in the plane, and takes the limit as the cells shrink:

$$\iint_D f\,dA = \lim \sum f(x_i, y_j)\,\Delta A.$$

For $f \ge 0$ it's the volume under the surface $z = f(x, y)$. In the interactive each bar has height $f$ at its cell's midpoint, so the bars' total volume is the Riemann sum: watch it approach the exact value as $n$ grows.

## Iterated integrals and Fubini

You never evaluate the limit directly. **Fubini's theorem** says that for continuous $f$ on a rectangle you can integrate one variable at a time, in either order:

$$\iint_{[a,b]\times[c,d]} f\,dA = \int_a^b\!\left(\int_c^d f(x, y)\,dy\right)dx = \int_c^d\!\left(\int_a^b f(x, y)\,dx\right)dy.$$

The inner integral treats the outer variable as a constant, just like a partial derivative does.

<div class="example" markdown="1">
#### Over a rectangle

1. $\displaystyle\int_0^2\!\!\int_0^1 (x + y)\,dy\,dx$.
2. Inner, with $x$ fixed: $\int_0^1 (x + y)\,dy = \left[xy + \tfrac{y^2}2\right]_0^1 = x + \tfrac12$.
3. Outer: $\int_0^2 \left(x + \tfrac12\right)dx = 2 + 1 = 3$.
4. In the other order: $\int_0^2 (x + y)\,dx = 2 + 2y$, then $\int_0^1 (2 + 2y)\,dy = 3$. Same answer.
</div>

**Other regions.** If $D$ is $a \le x \le b$, $g_1(x) \le y \le g_2(x)$, the inner limits depend on $x$:

$$\iint_D f\,dA = \int_a^b\!\int_{g_1(x)}^{g_2(x)} f(x, y)\,dy\,dx.$$

Sketch the region first: that's where the limits come from.

<div class="example" markdown="1">
#### Over a triangle, both ways

1. $D$ is the triangle $0 \le y \le x \le 1$. Find $\iint_D xy\,dA$.
2. $x$ outside: for each $x$, $y$ runs from $0$ to $x$. $\int_0^1\!\int_0^x xy\,dy\,dx = \int_0^1 x\cdot\tfrac{x^2}{2}\,dx = \tfrac18$.
3. $y$ outside: for each $y$, $x$ runs from $y$ to $1$. $\int_0^1\!\int_y^1 xy\,dx\,dy = \int_0^1 y\cdot\tfrac{1 - y^2}{2}\,dy = \tfrac12\left(\tfrac12 - \tfrac14\right) = \tfrac18$.
</div>

With $f = 1$, $\iint_D 1\,dA$ is the **area** of $D$. The average value of $f$ over $D$ is $\frac{1}{\text{area}}\iint_D f\,dA$. Triple integrals $\iiint_E f\,dV$ work the same way, with three nested integrals.

## Changing variables: polar coordinates

Discs and rings are awkward in $x$ and $y$ but simple in polar coordinates, $x = r\cos\theta$, $y = r\sin\theta$. The catch is the area element. A polar cell with sides $\Delta r$ and $\Delta\theta$ is roughly a rectangle $\Delta r$ by $r\,\Delta\theta$, so

$$dA = r\,dr\,d\theta.$$

In general, for $x = x(u, v)$, $y = y(u, v)$, the area scales by the absolute value of the [Jacobian](/multivariable/matrix-calculus) determinant: $dA = \left|\det\frac{\partial(x, y)}{\partial(u, v)}\right|du\,dv$. For polar coordinates that determinant is $\det\begin{pmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{pmatrix} = r$. It's the same idea as the [determinant](/linear-algebra/determinants) measuring how much a linear map scales area.

!!! idea "Key idea: the Gaussian integral"
    $I = \int_{-\infty}^\infty e^{-x^2}\,dx$ has no elementary antiderivative, but its square is a double integral that polar coordinates make easy:

    $$I^2 = \iint_{\mathbb R^2} e^{-(x^2 + y^2)}\,dA = \int_0^{2\pi}\!\!\int_0^\infty e^{-r^2}\,r\,dr\,d\theta = 2\pi\cdot\tfrac12 = \pi.$$

    The extra $r$ is exactly what makes $\int e^{-r^2}r\,dr = -\tfrac12 e^{-r^2}$ possible. So $I = \sqrt\pi$, and that's why $\sqrt{2\pi}$ appears in the [normal density](/probability/continuous-random-variables). Switch the interactive to Polar grid and push $R$ up to watch the sum approach $\pi$.

## Joint densities

A pair of continuous random variables has a **joint density** $f(x, y) \ge 0$ with $\iint f\,dA = 1$, and probabilities are double integrals: $P\big((X, Y) \in A\big) = \iint_A f\,dA$. Expectations work the same way: $E[g(X, Y)] = \iint g\,f\,dA$. This is the continuous version of the tables in [Joint distributions](/probability/joint-distributions).

<div class="example" markdown="1">
#### A joint density

1. $f(x, y) = x + y$ on the unit square. It's a density: by the first example's method, $\int_0^1\!\int_0^1 (x + y)\,dy\,dx = \tfrac12 + \tfrac12 = 1$.
2. $P(X < Y)$: the density is symmetric in $x$ and $y$, so $P(X < Y) = P(Y < X) = \tfrac12$.
3. $E[XY] = \int_0^1\!\int_0^1 xy(x + y)\,dy\,dx = \int_0^1\!\int_0^1 (x^2y + xy^2)\,dy\,dx = \tfrac16 + \tfrac16 = \tfrac13$.
</div>

!!! warning "Common trap"
    The inner limits may depend on the outer variable, but never on the inner one: $\int_0^1\!\int_0^x \dots\,dy\,dx$ is fine, while $\int_0^y \dots\,dy$ is meaningless. And in polar coordinates, don't forget the $r$: $\iint_{r \le 1} 1\,dA = \int_0^{2\pi}\!\int_0^1 r\,dr\,d\theta = \pi$, while leaving it out gives $2\pi$.

!!! cs "Why CS cares"
    In high dimensions grids are hopeless (a $10$-point grid in $20$ dimensions has $10^{20}$ cells), which is why rendering and Bayesian statistics use [Monte Carlo](/numerical/numerical-integration) integration. Rendering integrates incoming light over a hemisphere of directions at every pixel. Normalising flows, a family of generative models, rely on the change-of-variables formula: a density transformed by an invertible map picks up the factor $\lvert\det J\rvert$.
