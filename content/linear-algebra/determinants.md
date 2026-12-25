---
title: Determinants
summary: One number that says how a matrix scales area, and whether it can be undone.
visualiser: matrix
options:
  m: [2, 1, 0.5, 1.5]
  showV: false
quiz: true
---

## Area scaling

Every $2\times2$ matrix moves the unit square to a parallelogram. The **determinant** is the area of that parallelogram, with a sign:

$$\det\begin{pmatrix} a & b \\ c & d\end{pmatrix} = ad - bc.$$

Every shape gets its area multiplied by $|\det A|$, not just the square. Drag the basis vectors and watch the shaded area and the $\det A$ readout move together.

!!! idea "Key idea"
    - $|\det A|$ is the factor by which areas (in 3D, volumes) scale.
    - $\det A < 0$ means the transformation **flips orientation**: $\hat\imath$ and $\hat\jmath$ swap their clockwise order, like a mirror.
    - $\det A = 0$ means the plane is **squashed** flat onto a line or a point. Information is lost, so $A$ has no inverse.

## $3\times3$ determinants

Expand along the first row, with alternating signs $+,-,+$:

$$\det\begin{pmatrix} a & b & c\\ d & e & f\\ g & h & i\end{pmatrix} = a\begin{vmatrix} e & f\\ h & i\end{vmatrix} - b\begin{vmatrix} d & f\\ g & i\end{vmatrix} + c\begin{vmatrix} d & e\\ g & h\end{vmatrix}.$$

Each small determinant is a **minor**: delete the entry's row and column. You can expand along *any* row or column, using the checkerboard of signs $\begin{smallmatrix}+&-&+\\-&+&-\\+&-&+\end{smallmatrix}$, so pick the one with the most zeros.

<div class="example" markdown="1">
#### Expand along a helpful row

1. Find $\det\begin{pmatrix} 2 & 0 & 1\\ 3 & 0 & 4\\ 1 & 5 & 2\end{pmatrix}$.
2. Column 2 is mostly zeros, so expand down it. Only the $5$ survives, at position $(3,2)$, with sign $-$.
3. $\det = -5\begin{vmatrix} 2 & 1\\ 3 & 4\end{vmatrix} = -5(8 - 3) = -25$.
4. Negative, so the transformation flips orientation and scales volume by $25$.
</div>

## Rules worth knowing

| Operation | Effect on $\det$ |
|---|---|
| Swap two rows | changes sign |
| Multiply one row by $k$ | multiplies by $k$ |
| Add a multiple of one row to another | no change |
| $kA$ for an $n\times n$ matrix | multiplies by $k^n$ |
| Transpose | no change: $\det A^{\mathsf T} = \det A$ |
| Triangular matrix | product of the diagonal |

And the two big ones:

$$\det(AB) = \det A\,\det B, \qquad \det(A^{-1}) = \frac{1}{\det A}.$$

The first makes sense geometrically: do one transformation, then the other, and the area factors multiply.

<div class="example" markdown="1">
#### Check $\det(AB) = \det A\,\det B$

1. Take $A = \begin{pmatrix}2 & 1\\ 1 & 3\end{pmatrix}$ and $B = \begin{pmatrix}1 & 4\\ 0 & 2\end{pmatrix}$. Then $\det A = 6 - 1 = 5$, and $\det B = 2$ because $B$ is triangular.
2. $AB = \begin{pmatrix}2 & 10\\ 1 & 10\end{pmatrix}$, so $\det(AB) = 20 - 10 = 10 = 5 \times 2$. ✓
3. Two more from the table: $\det(3A) = 3^2\cdot5 = 45$, because a $2\times2$ has two rows to scale, and $\det(A^{-1}) = \frac15$.
</div>

<div class="example" markdown="1">
#### Determinant by elimination

1. Row reduce to triangular form, keeping track of the operations.
2. $\begin{pmatrix}1&2\\3&4\end{pmatrix}$: $R_2 \leftarrow R_2 - 3R_1$ gives $\begin{pmatrix}1&2\\0&-2\end{pmatrix}$ (no change to $\det$).
3. Triangular, so $\det = 1\cdot(-2) = -2$.
4. Check: $ad - bc = 4 - 6 = -2$. ✓
</div>

!!! warning "Common trap"
    $\det(A + B) \ne \det A + \det B$ in general, and $\det(2A) = 2^n\det A$, not $2\det A$.

!!! cs "Why CS cares"
    A zero determinant flags a singular system that has no unique solution, or a degenerate mesh triangle in graphics. The sign of a $2\times2$ determinant is the *orientation test* at the heart of computational geometry: it decides whether three points turn left or right, which drives convex hulls and line-intersection checks. Determinants also appear in change-of-variables formulas in probability and physics.
