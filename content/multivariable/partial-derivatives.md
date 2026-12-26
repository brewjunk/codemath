---
title: Partial derivatives
summary: Functions of several variables, the gradient, and gradient descent.
visualiser: gradient
quiz: true
---

## Functions of two variables

A function $f(x, y)$ assigns a height to every point of the plane: a surface. The interactive shows it from above as a **contour map**: darker means lower, and each band boundary is a **level curve** $f(x, y) = \text{const}$, just like a hiking map.

## Partial derivatives

The **partial derivative** $\frac{\partial f}{\partial x}$ (also written $f_x$) is the rate of change as $x$ varies **with $y$ held fixed**. Compute it exactly as an ordinary derivative, treating $y$ as a constant.

<div class="example" markdown="1">
#### $f(x, y) = x^2y + 3xy^3$

1. $f_x$: treat $y$ as a number, so $f_x = 2xy + 3y^3$.
2. $f_y$: treat $x$ as a number, so $f_y = x^2 + 9xy^2$.
3. Second partials: $f_{xx} = 2y$, $f_{yy} = 18xy$, and $f_{xy} = f_{yx} = 2x + 9y^2$. The mixed partials agree (Clairaut's theorem).
</div>

## The gradient

!!! note "Vector recap"
    This section uses a little vector language, covered fully in [Vectors](/linear-algebra/vectors):
    - A vector $(a, b)$ is an arrow with a direction and a length, $\sqrt{a^2 + b^2}$.
    - A **unit vector** has length $1$.
    - The **dot product** is $(a, b)\cdot(c, d) = ac + bd$. It is largest when the two arrows point the same way, and zero when they are perpendicular.
    - $\mathbf r(t) = (x(t), y(t))$ is a moving point, and $\mathbf r'(t) = (x'(t), y'(t))$ is its velocity.

Collect the partials into a vector:

$$\nabla f = \left(\frac{\partial f}{\partial x},\; \frac{\partial f}{\partial y}\right).$$

!!! idea "Key idea"
    $\nabla f$ points in the direction of **steepest ascent**, its length is that steepest slope, and it is **perpendicular to the level curves**. Drag the point in the interactive: the black arrow always crosses the amber level curve at a right angle.

The **directional derivative** in the direction of a unit vector $\mathbf u$ is $D_{\mathbf u}f = \nabla f\cdot\mathbf u$. It is largest when $\mathbf u$ points along $\nabla f$ and zero along a level curve.

<div class="example" markdown="1">
#### A directional derivative of $f = x^2y + 3xy^3$ at $(1, 1)$

1. From the example above, $f_x = 2xy + 3y^3 = 5$ and $f_y = x^2 + 9xy^2 = 10$ at $(1, 1)$. So $\nabla f = (5, 10)$.
2. Take the direction $(3, 4)$. Its length is $5$, so the unit vector is $\mathbf u = (\tfrac35, \tfrac45)$.
3. $D_{\mathbf u}f = (5, 10)\cdot(\tfrac35, \tfrac45) = 3 + 8 = 11$.
4. The steepest possible slope is $\lVert\nabla f\rVert = \sqrt{125} \approx 11.18$, so this direction is close to the steepest one.
</div>

**Chain rule:** if $x$ and $y$ both depend on $t$, then $\frac{df}{dt} = f_x\frac{dx}{dt} + f_y\frac{dy}{dt} = \nabla f\cdot\mathbf r'(t)$.

## Critical points

At an interior local max or min of a differentiable $f$, $\nabla f = \mathbf 0$. To classify a critical point, use the **second-derivative test** with

$$D = f_{xx}f_{yy} - f_{xy}^2.$$

| Condition | Type |
|---|---|
| $D > 0,\ f_{xx} > 0$ | local minimum (a bowl) |
| $D > 0,\ f_{xx} < 0$ | local maximum (a dome) |
| $D < 0$ | **saddle point** |
| $D = 0$ | inconclusive |

Pick $x^2 - y^2$ in the interactive to see a saddle: uphill in one direction, downhill in the other.

<div class="example" markdown="1">
#### Classify the critical points of $f = x^3 - 3x + y^2$

1. $f_x = 3x^2 - 3 = 0$ gives $x = \pm1$, and $f_y = 2y = 0$ gives $y = 0$.
2. $f_{xx} = 6x$, $f_{yy} = 2$, $f_{xy} = 0$, so $D = 12x$.
3. At $(1, 0)$: $D = 12 > 0$ and $f_{xx} = 6 > 0$, a local minimum.
4. At $(-1, 0)$: $D = -12 < 0$, a saddle point.
</div>

## Gradient descent

To *minimise* $f$, walk downhill: repeatedly step against the gradient,

$$\mathbf p \leftarrow \mathbf p - \eta\,\nabla f(\mathbf p),$$

where $\eta$ is the **learning rate**. Press *Gradient descent* in the interactive and try different values of $\eta$.

<div class="example" markdown="1">
#### One step of gradient descent on $f = x^2 + 3y^2$

1. $\nabla f = (2x, 6y)$. Start at $\mathbf p = (2, 1)$, where $f = 7$ and $\nabla f = (4, 6)$.
2. With $\eta = 0.1$: $\mathbf p \leftarrow (2, 1) - 0.1(4, 6) = (1.6, 0.4)$.
3. Now $f = 2.56 + 0.48 = 3.04$. It fell from $7$, heading towards the minimum at $(0, 0)$.
4. With $\eta = 0.4$ the $y$-coordinate becomes $1 - 0.4\cdot6 = -1.4$, which is further from $0$ than it started. Too large a learning rate overshoots and diverges.
</div>

!!! warning "Common trap"
    If $\eta$ is too small, progress crawls. If it's too large, the steps overshoot, zig-zag or diverge (try $\eta > 0.33$ on $x^2 + 3y^2$). On a long, narrow valley such as Rosenbrock's function, the third preset, descent zig-zags slowly. And it only finds a **local** minimum: on the last preset, where you start decides which valley you end up in.

!!! cs "Why CS cares"
    Gradient descent is how almost every neural network is trained. The "function" is the loss, with millions of variables (the weights), and backpropagation is just the multivariable chain rule applied efficiently to compute $\nabla f$. Learning-rate tuning, momentum and Adam are all refinements of the update rule above.
