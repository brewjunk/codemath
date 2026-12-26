---
title: Linear maps & change of basis
summary: 'The matrix of a map in another basis, and similar matrices.'
visualiser: basis
quiz: true
---

## Linear maps

A function $T$ between vector spaces is **linear** if it respects addition and scaling:

$$T(\mathbf u + \mathbf v) = T(\mathbf u) + T(\mathbf v), \qquad T(c\mathbf v) = c\,T(\mathbf v).$$

Rotations, reflections, projections and shears of the plane are linear. So is differentiation of polynomials, since $(p + q)' = p' + q'$ and $(cp)' = cp'$. Translation $\mathbf v \mapsto \mathbf v + \mathbf a$ is **not** linear for $\mathbf a \ne \mathbf 0$ (it moves $\mathbf 0$), and neither is squaring.

Once you fix a basis, every linear map is a matrix: **column $j$ is the image of basis vector $j$**, written in coordinates. That's the rule from [Matrix transformations](/linear-algebra/matrix-transformations), and it works for any finite-dimensional vector space.

<div class="example" markdown="1">
#### The matrix of differentiation

1. Polynomials of degree at most $2$, with basis $1, x, x^2$. A polynomial $a + bx + cx^2$ has coordinates $(a, b, c)$.
2. $D = \frac{d}{dx}$ sends $1 \mapsto 0$, $x \mapsto 1$ and $x^2 \mapsto 2x$. Those images, in coordinates, are the columns:
   $$D = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}.$$
3. Check on $5 + 3x + 4x^2$: $D(5, 3, 4) = (3, 8, 0)$, which is $3 + 8x$. ✓
</div>

## Coordinates in another basis

If $\mathcal B = \{\mathbf b_1, \dots, \mathbf b_n\}$ is a [basis](/linear-algebra/span-independence), every vector is $\mathbf v = c_1\mathbf b_1 + \dots + c_n\mathbf b_n$ in exactly one way. The numbers $(c_1, \dots, c_n)$ are the **coordinates** $[\mathbf v]_{\mathcal B}$. Put the basis vectors (in standard coordinates) as the columns of $P$; then

$$\mathbf v = P\,[\mathbf v]_{\mathcal B}, \qquad [\mathbf v]_{\mathcal B} = P^{-1}\mathbf v.$$

In the interactive, the dashed path from the origin to $\mathbf v$ goes $c_1$ steps along $\mathbf b_1$, then $c_2$ steps along $\mathbf b_2$.

<div class="example" markdown="1">
#### Finding coordinates

1. $\mathcal B = \{(1, 1), (1, -1)\}$ and $\mathbf v = (3, 1)$.
2. Solve $c_1(1, 1) + c_2(1, -1) = (3, 1)$: $c_1 + c_2 = 3$ and $c_1 - c_2 = 1$, so $c_1 = 2$ and $c_2 = 1$.
3. So $[\mathbf v]_{\mathcal B} = (2, 1)$. Check: $2(1, 1) + (1, -1) = (3, 1)$. ✓
</div>

## The matrix of a map in another basis

Let $A$ be the matrix of $T$ in the standard basis $\mathcal E$. To apply $T$ to a vector given in $\mathcal B$-coordinates: convert to standard coordinates ($P$), apply $A$, and convert back ($P^{-1}$). So

$$[T]_{\mathcal B} = P^{-1}AP.$$

!!! idea "Key idea"
    $A$ and $P^{-1}AP$ are the **same map** described in two coordinate systems. Matrices related this way are called **similar**, and everything that belongs to the map rather than the coordinates is shared: the determinant, the trace, the rank, the characteristic polynomial and so the eigenvalues.

<div class="example" markdown="1">
#### Diagonalisation is a change of basis

1. $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$, with eigenvectors $(1, 1)$ (for $\lambda = 3$) and $(1, -1)$ (for $\lambda = 1$).
2. Take those as the basis: $P = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ and $P^{-1} = \tfrac12\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$.
3. $AP = \begin{pmatrix} 3 & 1 \\ 3 & -1 \end{pmatrix}$, so $P^{-1}AP = \tfrac12\begin{pmatrix} 6 & 0 \\ 0 & 2 \end{pmatrix} = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix}$.
4. In the eigenbasis the map just scales: by $3$ along $(1, 1)$ and by $1$ along $(1, -1)$. Trace $4$ and determinant $3$ are the same as $A$'s.
</div>

That's exactly what [diagonalisation](/linear-algebra/diagonalisation) is: $A = PDP^{-1}$ says "change to the eigenbasis, scale, change back". It's why $A^k = PD^kP^{-1}$ is easy. Not every map has such a basis: a (non-identity) shear has only one eigenvector direction, and a $90°$ rotation of the plane has no real eigenvectors at all. Try both in the interactive.

!!! warning "Common trap"
    The columns of $P$ are the **new** basis vectors written in the **old** coordinates. With that convention $P$ converts new coordinates to old, and the new matrix is $P^{-1}AP$, not $PAP^{-1}$. Get the order wrong and you describe the map in yet another basis. Similar matrices share eigenvalues but not eigenvectors: those are written in different coordinates.

!!! cs "Why CS cares"
    Graphics and robotics live on changes of basis: a model has its own coordinate frame, placed in the world, seen by a camera, and each step is a matrix (in homogeneous coordinates, so translations fit too). The discrete Fourier and cosine transforms behind JPEG and MP3 are changes of basis to waves, where most coefficients are tiny. [PCA](/linear-algebra/svd-pca) rotates data into the basis of its principal axes. And choosing the right basis is the whole trick in diagonalising a recurrence or a Markov chain.
