---
title: Vectors
summary: Arrows you can add, scale and multiply, and the dot product that measures angles.
visualiser: vectors
quiz: true
---

## Arrows and lists

A **vector** is a quantity with both size and direction. You can think of it two ways:

- **Geometrically**, it's an arrow. Only its length and direction matter, not where it starts.
- **Algebraically**, it's a list of numbers: $\mathbf v = \begin{pmatrix} v_1 \\ v_2 \end{pmatrix}$ in the plane, or $(v_1, v_2, v_3)$ in space.

The two views agree. The components say how far the arrow goes along each axis.

## Adding and scaling

Vectors add **component by component**:

$$\begin{pmatrix} u_1 \\ u_2 \end{pmatrix} + \begin{pmatrix} v_1 \\ v_2 \end{pmatrix} = \begin{pmatrix} u_1 + v_1 \\ u_2 + v_2 \end{pmatrix}.$$

Geometrically, put the tail of $\mathbf v$ on the tip of $\mathbf u$ (*tip to tail*). Doing it in either order gives the same parallelogram, which is why $\mathbf u + \mathbf v = \mathbf v + \mathbf u$. The difference $\mathbf u - \mathbf v$ is the arrow **from the tip of $\mathbf v$ to the tip of $\mathbf u$**.

Multiplying by a scalar $c$ stretches the arrow by $|c|$. If $c < 0$ it also reverses the direction.

A **linear combination** $a\mathbf u + b\mathbf v$ mixes vectors with weights. If $\mathbf u$ and $\mathbf v$ are not parallel (neither is a multiple of the other, and neither is $\mathbf 0$), their linear combinations reach every point in the plane. They **span** it.

## Length

By Pythagoras, the length (or **norm**) of a vector is

$$\lVert\mathbf v\rVert = \sqrt{v_1^2 + v_2^2 + \cdots + v_n^2}.$$

A **unit vector** has length $1$. To get the unit vector pointing the same way as $\mathbf v$, divide by its length: $\hat{\mathbf v} = \mathbf v / \lVert\mathbf v\rVert$.

## The dot product

$$\mathbf u\cdot\mathbf v = u_1v_1 + u_2v_2 + \cdots + u_nv_n = \lVert\mathbf u\rVert\,\lVert\mathbf v\rVert\cos\theta.$$

Two formulas, one number. The first is easy to compute. The second says what it *means*: how much the vectors point the same way.

!!! idea "Key idea"
    The sign of the dot product tells you the angle:
    $\mathbf u\cdot\mathbf v > 0$ means an acute angle, $= 0$ means **perpendicular** (orthogonal), and $< 0$ means an obtuse angle.
    Drag the arrows in *Dot & projection* mode and watch the sign change as you cross $90^\circ$.

<div class="example" markdown="1">
#### The angle between two vectors

1. Let $\mathbf u = (1, 2, 2)$ and $\mathbf v = (2, 0, -1)$.
2. $\mathbf u\cdot\mathbf v = 2 + 0 - 2 = 0$.
3. A zero dot product means the vectors are perpendicular: $\theta = 90^\circ$.
4. With $\mathbf v = (3, 0, 4)$ instead: $\mathbf u\cdot\mathbf v = 3 + 8 = 11$, $\lVert\mathbf u\rVert = 3$ and $\lVert\mathbf v\rVert = 5$, so $\cos\theta = \frac{11}{15}$ and $\theta \approx 42.8^\circ$.
</div>

## Projection

The **projection** of $\mathbf u$ onto $\mathbf v$ is the shadow $\mathbf u$ casts on the line through $\mathbf v$:

$$\operatorname{proj}_{\mathbf v}\mathbf u = \frac{\mathbf u\cdot\mathbf v}{\mathbf v\cdot\mathbf v}\,\mathbf v.$$

What's left over, $\mathbf u - \operatorname{proj}_{\mathbf v}\mathbf u$, is perpendicular to $\mathbf v$. That's the dashed line in the interactive.

<div class="example" markdown="1">
#### Project $(3, 1)$ onto $(1, 2)$

1. $\mathbf u\cdot\mathbf v = 3 + 2 = 5$ and $\mathbf v\cdot\mathbf v = 1 + 4 = 5$.
2. $\operatorname{proj}_{\mathbf v}\mathbf u = \frac55(1, 2) = (1, 2)$.
3. The remainder is $(3, 1) - (1, 2) = (2, -1)$.
4. Check: $(2, -1)\cdot(1, 2) = 0$. ✓ It is perpendicular.
</div>

## The cross product (3D only)

For $\mathbf u, \mathbf v \in \mathbb R^3$, the **cross product** is a *vector* perpendicular to both:

$$\mathbf u\times\mathbf v = \begin{vmatrix}\mathbf i & \mathbf j & \mathbf k\\ u_1 & u_2 & u_3\\ v_1 & v_2 & v_3\end{vmatrix} = (u_2v_3 - u_3v_2,\;\; u_3v_1 - u_1v_3,\;\; u_1v_2 - u_2v_1).$$

- Its **length** is $\lVert\mathbf u\rVert\lVert\mathbf v\rVert\sin\theta$, the area of the parallelogram spanned by $\mathbf u$ and $\mathbf v$.
- Its **direction** follows the right-hand rule, so $\mathbf v\times\mathbf u = -(\mathbf u\times\mathbf v)$.
- $\mathbf u\times\mathbf v = \mathbf 0$ exactly when the vectors are parallel.

<div class="example" markdown="1">
#### A normal to a plane

1. Find a vector perpendicular to $\mathbf u = (1, 0, 2)$ and $\mathbf v = (0, 1, 3)$.
2. $\mathbf u\times\mathbf v = (0\cdot3 - 2\cdot1,\; 2\cdot0 - 1\cdot3,\; 1\cdot1 - 0\cdot0) = (-2, -3, 1)$.
3. Check: $(-2, -3, 1)\cdot(1, 0, 2) = 0$ and $(-2, -3, 1)\cdot(0, 1, 3) = 0$. ✓
</div>

!!! warning "Common trap"
    The dot product of two vectors is a **number**, not a vector. Writing $\mathbf u\cdot\mathbf v = (u_1v_1, u_2v_2)$ is the most common slip.

!!! cs "Why CS cares"
    Vectors represent positions, velocities and colours in graphics, and features in machine learning. The dot product powers lighting (brightness is $\cos$ of the angle to the light), similarity search (*cosine similarity* between embeddings ranks search results and recommendations), and the weighted sum inside every neuron.
