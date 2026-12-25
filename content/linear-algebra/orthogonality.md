---
title: Orthogonality & least squares
summary: Projections, Gram–Schmidt and fitting the best line to data.
visualiser: leastsq
quiz: true
---

## Orthogonal vectors

Vectors are **orthogonal** when $\mathbf u\cdot\mathbf v = 0$, meaning they're perpendicular. An **orthonormal** set is mutually orthogonal and made of unit vectors. Orthonormal bases are the nicest bases there are: the coordinates of $\mathbf x$ are just dot products, $c_i = \mathbf x\cdot\mathbf q_i$, with no system of equations to solve.

## Projection onto a line

The **projection** of $\mathbf b$ onto $\mathbf a$ is the point on the line through $\mathbf a$ closest to $\mathbf b$:

$$\text{proj}_{\mathbf a}\mathbf b = \frac{\mathbf a\cdot\mathbf b}{\mathbf a\cdot\mathbf a}\,\mathbf a.$$

The **residual** $\mathbf b - \text{proj}_{\mathbf a}\mathbf b$ is orthogonal to $\mathbf a$. Drag the vectors in *Projection* mode and watch the right angle hold.

!!! idea "Key idea"
    The closest point is found by dropping a **perpendicular**. That single geometric fact drives projections, least squares, Gram–Schmidt and Fourier series.

## Gram–Schmidt

Gram–Schmidt turns any basis $\mathbf v_1, \mathbf v_2, \dots$ into an orthonormal one: subtract from each vector its projections onto the ones already processed, then normalise.

$$\mathbf u_1 = \mathbf v_1,\qquad \mathbf u_2 = \mathbf v_2 - \text{proj}_{\mathbf u_1}\mathbf v_2,\qquad \mathbf u_3 = \mathbf v_3 - \text{proj}_{\mathbf u_1}\mathbf v_3 - \text{proj}_{\mathbf u_2}\mathbf v_3, \;\dots$$

Then $\mathbf q_i = \mathbf u_i / \lVert\mathbf u_i\rVert$. In matrix form, this is the **QR factorisation** $A = QR$. Here $Q$ has orthonormal columns and $R$ is upper triangular. A square matrix with orthonormal columns is an **orthogonal matrix**: $Q^{\mathsf T}Q = I$, so $Q^{-1} = Q^{\mathsf T}$. Rotations and reflections are the examples to picture, since they never change lengths or angles.

<div class="example" markdown="1">
#### Orthogonalise $(1, 1, 0)$ and $(1, 0, 1)$

1. $\mathbf u_1 = (1, 1, 0)$.
2. $\text{proj}_{\mathbf u_1}\mathbf v_2 = \frac{1}{2}(1, 1, 0)$.
3. $\mathbf u_2 = (1, 0, 1) - (\tfrac12, \tfrac12, 0) = (\tfrac12, -\tfrac12, 1)$.
4. Check: $\mathbf u_1\cdot\mathbf u_2 = \tfrac12 - \tfrac12 + 0 = 0$. ✓ Normalise each vector to finish.
</div>

## Least squares

Real data is noisy, so $A\mathbf x = \mathbf y$ usually has **no** exact solution: too many equations, not enough unknowns. Instead, find the $\hat{\mathbf x}$ that makes $A\hat{\mathbf x}$ as close to $\mathbf y$ as possible. That is the projection of $\mathbf y$ onto the column space of $A$. The residual must be orthogonal to every column, $A^{\mathsf T}(\mathbf y - A\hat{\mathbf x}) = \mathbf 0$, which gives the **normal equations**:

$$A^{\mathsf T}A\,\hat{\mathbf x} = A^{\mathsf T}\mathbf y.$$

To fit a line $y = mx + c$ to points $(x_i, y_i)$, use $A = \begin{pmatrix}x_1 & 1\\ \vdots & \vdots\\ x_n & 1\end{pmatrix}$ and $\hat{\mathbf x} = (m, c)$. This minimises the **sum of squared residuals**, the red segments in *Least squares* mode. Turn on *Try your own line* and you'll never beat it.

<div class="example" markdown="1">
#### Fit a line to $(0, 1), (1, 2), (2, 4)$

1. $A^{\mathsf T}A = \begin{pmatrix}\sum x^2 & \sum x\\ \sum x & n\end{pmatrix} = \begin{pmatrix}5 & 3\\ 3 & 3\end{pmatrix}$ and $A^{\mathsf T}\mathbf y = \begin{pmatrix}\sum xy\\ \sum y\end{pmatrix} = \begin{pmatrix}10\\ 7\end{pmatrix}$.
2. Solve $5m + 3c = 10$ and $3m + 3c = 7$: subtracting gives $2m = 3$, so $m = \tfrac32$ and then $c = \tfrac56$.
3. The best line is $y = 1.5x + 0.833$.
</div>

!!! warning "Common trap"
    Least squares minimises **vertical** distances, the errors in $y$, not perpendicular distances to the line. And a single outlier can drag the line a long way, because its error is squared. Drag one point far away in the interactive to see this.

!!! cs "Why CS cares"
    Linear regression *is* least squares, the first model in every machine-learning course. Orthogonal matrices preserve lengths, so they're numerically stable: QR factorisation is how libraries actually solve least squares. Orthogonal projections underlie the Fourier transform, JPEG compression and the attention mechanism's dot products.
