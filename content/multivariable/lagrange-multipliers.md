---
title: Lagrange multipliers
summary: Optimising subject to a constraint.
visualiser: lagrange
quiz: true
---

## Optimising on a curve

Often you can't choose $\mathbf x$ freely. You want to maximise a utility on a budget, minimise a cost subject to a capacity, or find the most likely distribution whose probabilities sum to $1$. The problem is

$$\text{optimise } f(\mathbf x) \quad \text{subject to} \quad g(\mathbf x) = 0.$$

Setting $\nabla f = \mathbf 0$ is no longer right: the best point on the constraint is usually not a stationary point of $f$.

## The geometric idea

Walk along the constraint curve. If $\nabla f$ has any component **along** the curve, stepping that way increases $f$ and stepping the other way decreases it, so you're not at an optimum. At an optimum, $\nabla f$ must be perpendicular to the curve. So is $\nabla g$, since the curve is a level set of $g$. Two vectors perpendicular to the same curve are parallel:

$$\nabla f(\mathbf x) = \lambda\,\nabla g(\mathbf x), \qquad g(\mathbf x) = 0.$$

The number $\lambda$ is the **Lagrange multiplier**. Equivalently, the level curve of $f$ through the optimum **touches** the constraint instead of crossing it. Drag the point in the interactive and watch the angle between the arrows reach $0°$ or $180°$ exactly at the marked optima.

!!! idea "Key idea"
    Lagrange's condition turns a constrained problem into equations: $n$ from $\nabla f = \lambda\nabla g$ and one from $g = 0$, for the $n + 1$ unknowns $\mathbf x$ and $\lambda$. It's the same as finding stationary points of the **Lagrangian** $\mathcal L(\mathbf x, \lambda) = f(\mathbf x) - \lambda g(\mathbf x)$.

<div class="example" markdown="1">
#### The best rectangle

1. Maximise $f = xy$ subject to $x + y = 4$. So $g = x + y - 4$.
2. $\nabla f = (y, x)$ and $\nabla g = (1, 1)$. The condition $\nabla f = \lambda\nabla g$ gives $y = \lambda$ and $x = \lambda$.
3. So $x = y$, and $x + y = 4$ gives $x = y = 2$, with $\lambda = 2$ and $f = 4$.
4. Check: on the line $f = x(4 - x)$, a downward parabola with its peak at $x = 2$. There's no minimum, because $f \to -\infty$ along the line.
</div>

<div class="example" markdown="1">
#### The largest box on a budget

1. A closed box with sides $x, y, z > 0$ has surface area $2(xy + yz + zx) = 24$. Maximise the volume $V = xyz$.
2. $\nabla V = (yz, xz, xy)$ and $\nabla g = 2(y + z,\ x + z,\ x + y)$.
3. The first two equations give $\frac{yz}{y + z} = \frac{xz}{x + z} = 2\lambda$. Cross-multiplying, $yz(x + z) = xz(y + z)$, so $yz^2 = xz^2$ and $x = y$. In the same way $y = z$.
4. So it's a cube: $6x^2 = 24$, $x = 2$, and $V = 8$.
</div>

## What λ means

Write the constraint as $g(\mathbf x) = c$ and let $f^*(c)$ be the optimal value. Then

$$\frac{df^*}{dc} = \lambda.$$

So $\lambda$ is the **shadow price** of the constraint: how much the best value improves per unit of extra budget. In the rectangle, $x + y = c$ gives $f^* = c^2/4$, and $\frac{d}{dc}\frac{c^2}{4} = \frac c2 = 2$ at $c = 4$: exactly $\lambda$.

<div class="example" markdown="1">
#### Maximum entropy

1. Which distribution $p_1, \dots, p_n$ maximises the entropy $H = -\sum p_i\ln p_i$ (here $H$ is entropy, not the Hessian), subject to $\sum p_i = 1$?
2. $\frac{\partial H}{\partial p_i} = -\ln p_i - 1$, and the constraint's gradient is $(1, \dots, 1)$. So $-\ln p_i - 1 = \lambda$ for every $i$.
3. The right side doesn't depend on $i$, so all the $p_i$ are equal: $p_i = 1/n$, the uniform distribution, with $H = \ln n$.
4. Adding a constraint on the mean as well gives $p_i \propto e^{-\mu x_i}$: that's where the Boltzmann and softmax distributions come from.
</div>

!!! warning "Common trap"
    Lagrange's condition gives **candidates**, not answers. Evaluate $f$ at every candidate and compare. If the constraint set is closed and bounded (a circle, a sphere), a maximum and a minimum must exist, so the largest and smallest candidates are them. If it's unbounded (a line), there may be no maximum or minimum at all. Also check points where $\nabla g = \mathbf 0$ separately: the method can miss them.

## Inequality constraints: a glimpse of KKT

With $g(\mathbf x) \le 0$ instead, either the constraint is **inactive** at the optimum (it's an ordinary stationary point, $\nabla f = \mathbf 0$), or it's **active** ($g = 0$) and Lagrange applies with a sign condition. For minimising $f$: $\nabla f = -\mu\nabla g$ with $\mu \ge 0$, and $\mu\,g(\mathbf x) = 0$ (complementary slackness: at least one of them is zero). These are the Karush–Kuhn–Tucker conditions.

!!! cs "Why CS cares"
    Principal component analysis maximises $\mathbf x^{\mathsf T}\Sigma\mathbf x$ subject to $\lVert\mathbf x\rVert^2 = 1$. Lagrange gives $2\Sigma\mathbf x = 2\lambda\mathbf x$: the answer is an **eigenvector** of $\Sigma$, and the maximum value is its largest eigenvalue (see [SVD & PCA](/linear-algebra/svd-pca)). Support vector machines are trained through the KKT dual, where only the points with $\mu > 0$, the support vectors, matter. Softmax and maximum-entropy models come from the entropy example, and "water-filling" power allocation in networking is a KKT solution.
