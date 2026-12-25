---
title: Matrix transformations
summary: A matrix is a function that moves the plane. See where the basis vectors land, and you know everything.
visualiser: matrix
quiz: true
---

## The one idea to hold on to

A $2\times 2$ matrix is a **function** that takes a vector in and gives a vector out:

$$\mathbf v \;\longmapsto\; A\mathbf v.$$

It is a special kind of function, a *linear* one: grid lines stay straight, parallel and evenly spaced, and the origin stays put. Because of that, the whole transformation is pinned down by just two vectors: where it sends

$$\hat\imath = \begin{pmatrix}1\\0\end{pmatrix} \quad\text{and}\quad \hat\jmath = \begin{pmatrix}0\\1\end{pmatrix}.$$

!!! idea "Key idea"
    **The columns of a matrix are where the basis vectors land.**
    $$A = \begin{pmatrix} \color{#b3261e}a & \color{#23774f}b \\ \color{#b3261e}c & \color{#23774f}d \end{pmatrix} \qquad \hat\imath \mapsto \begin{pmatrix}\color{#b3261e}a\\\color{#b3261e}c\end{pmatrix},\quad \hat\jmath \mapsto \begin{pmatrix}\color{#23774f}b\\\color{#23774f}d\end{pmatrix}$$

In the interactive above, the red arrow is column 1 and the green arrow is column 2. Drag them and the blue grid (the image of the original grid) follows.

## Multiplying a matrix by a vector

Any vector is a combination of the basis vectors: $(x, y) = x\,\hat\imath + y\,\hat\jmath$. Linearity means the transformation respects that combination, so

$$A\begin{pmatrix}x\\y\end{pmatrix} = x\begin{pmatrix}a\\c\end{pmatrix} + y\begin{pmatrix}b\\d\end{pmatrix} = \begin{pmatrix}ax + by\\ cx + dy\end{pmatrix}.$$

Read it as: *take $x$ steps along the new $\hat\imath$, then $y$ steps along the new $\hat\jmath$.* The purple vector $\mathbf v$ in the interactive does exactly this. Drag it and watch $A\mathbf v$.

<div class="example" markdown="1">
#### Apply a shear

1. Let $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$ and $\mathbf v = (3, -1)$. Read the columns: $\hat\imath \mapsto (1, 0)$ stays put, $\hat\jmath \mapsto (2, 1)$ leans over to the right.
2. Write $\mathbf v$ as $3\hat\imath - 1\hat\jmath$, then replace each basis vector with its image: $$A\mathbf v = 3\begin{pmatrix}1\\0\end{pmatrix} - 1\begin{pmatrix}2\\1\end{pmatrix}.$$
3. Add it up: $$A\mathbf v = \begin{pmatrix}3 - 2\\ 0 - 1\end{pmatrix} = \begin{pmatrix}1\\-1\end{pmatrix}.$$
4. Sanity check with the row formula: $(1\cdot 3 + 2\cdot(-1),\; 0\cdot 3 + 1\cdot(-1)) = (1, -1)$. ✓
</div>

## A gallery of transformations

Try each preset in the interactive and match it to its matrix:

| Transformation | Matrix | What happens to $\hat\imath$, $\hat\jmath$ |
|---|---|---|
| Rotation by $\theta$ | $\begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$ | both turn by $\theta$ |
| Scale by $k$ | $\begin{pmatrix}k & 0\\ 0 & k\end{pmatrix}$ | both stretch by $k$ |
| Horizontal shear | $\begin{pmatrix}1 & k\\ 0 & 1\end{pmatrix}$ | $\hat\imath$ fixed, $\hat\jmath$ leans |
| Reflect in $y = x$ | $\begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}$ | they swap |
| Project onto $x$-axis | $\begin{pmatrix}1 & 0\\ 0 & 0\end{pmatrix}$ | $\hat\jmath$ collapses to $\mathbf 0$ |

## Determinant: how area changes

The yellow square in the interactive is the image of the unit square. Its area is the **determinant**, up to sign:

$$\det A = ad - bc.$$

- $|\det A|$ is the factor by which **every** area is scaled.
- $\det A < 0$ means orientation flips: $\hat\imath$ and $\hat\jmath$ swap their clockwise order, as in a mirror. The square turns red.
- $\det A = 0$ means the plane is squashed onto a line or a point. Information is destroyed, so the transformation **cannot be undone**, and $A$ has no inverse. Try the *Squash* preset.

## Composition is multiplication

Doing $B$ first and then $A$ is the single transformation $AB$ (read right to left, like $f(g(x))$). The order matters: rotating then shearing generally gives a different result from shearing then rotating, which is why $AB \ne BA$ in general.

!!! cs "Why CS cares"
    Every 2D/3D graphics pipeline, from game engines to CSS `transform: matrix(...)`, is a chain of matrix multiplications. Neural network layers are matrix transformations followed by a nonlinearity. Image filters, PageRank and 3D camera projection all reduce to "where do the basis vectors go?"
