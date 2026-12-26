---
title: Eigenvalues & eigenvectors
summary: The directions a matrix only stretches, and what they reveal about repeated application.
visualiser: matrix
options:
  m: [2, 1, 1, 2]
  v: [1, 0.5]
  showEig: true
quiz: true
---

## Directions that don't turn

Most vectors get knocked off their own line by a matrix. An **eigenvector** is a special non-zero vector that stays on its line and is only stretched:

$$A\mathbf v = \lambda\mathbf v.$$

The stretch factor $\lambda$ is the **eigenvalue**. In the interactive, drag the purple test vector $\mathbf v$ until $A\mathbf v$ lies along the same line. The readout announces when you hit an eigenvector, and the dashed lines show where they all are.

- $\lambda > 1$ stretches, $0 < \lambda < 1$ shrinks, and $\lambda < 0$ reverses direction.
- $\lambda = 0$ means that direction is crushed to zero, so $\det A = 0$.

## Finding them

Rewrite $A\mathbf v = \lambda\mathbf v$ as $(A - \lambda I)\mathbf v = \mathbf 0$. A non-zero solution exists only if $A - \lambda I$ squashes space, so

$$\det(A - \lambda I) = 0.$$

This is the **characteristic equation**. For a $2\times2$ matrix it's a quadratic:

$$\lambda^2 - (\operatorname{tr}A)\,\lambda + \det A = 0,$$

where $\operatorname{tr}A = a + d$ is the **trace**. Solve it for the eigenvalues, then solve $(A - \lambda I)\mathbf v = \mathbf 0$ for each eigenvector.

<div class="example" markdown="1">
#### $A = \begin{pmatrix} 2 & 1\\ 1 & 2\end{pmatrix}$

1. $\operatorname{tr}A = 4$ and $\det A = 3$, so $\lambda^2 - 4\lambda + 3 = (\lambda - 1)(\lambda - 3) = 0$.
2. For $\lambda = 3$: $A - 3I = \begin{pmatrix}-1&1\\1&-1\end{pmatrix}$, which gives $x = y$, so $\mathbf v = (1, 1)$.
3. For $\lambda = 1$: $A - I = \begin{pmatrix}1&1\\1&1\end{pmatrix}$, which gives $x = -y$, so $\mathbf v = (1, -1)$.
4. This is the interactive's starting matrix. It stretches the diagonal $y = x$ by $3$ and leaves $y = -x$ alone.
</div>

!!! idea "Key idea"
    For any square matrix, the eigenvalues, counted with multiplicity (including complex ones), **sum to the trace** and **multiply to the determinant**. That's a quick check on any answer.

## When there are none (in the reals)

A rotation turns *every* vector, so no real vector stays on its line. Its characteristic equation has complex roots. For example, rotating by $90^\circ$ gives $\lambda^2 + 1 = 0$, so $\lambda = \pm i$. Try the *Rotate 90°* preset: the readout shows complex eigenvalues. This is one reason the complex numbers section matters.

## Why they matter: powers

If $\mathbf v$ is an eigenvector, applying $A$ repeatedly is easy: $A^k\mathbf v = \lambda^k\mathbf v$. Write any vector as a combination of eigenvectors, and repeated application is dominated by the eigenvalue with the **largest** $|\lambda|$, provided only one eigenvalue has that size. That's the long-run behaviour.

<div class="example" markdown="1">
#### Long-run behaviour

1. Take $A = \begin{pmatrix}2&1\\1&2\end{pmatrix}$ and $\mathbf x = (1, 0) = \tfrac12(1,1) + \tfrac12(1,-1)$.
2. $A^k\mathbf x = \tfrac12\cdot 3^k(1,1) + \tfrac12\cdot1^k(1,-1)$.
3. As $k$ grows, the $3^k$ term swamps everything else.
4. So $A^k\mathbf x$ swings round to point along $(1, 1)$, the dominant eigenvector.
</div>

!!! warning "Common trap"
    The zero vector always satisfies $A\mathbf 0 = \lambda\mathbf 0$, which is why it's excluded from being an eigenvector. A zero *eigenvalue*, on the other hand, is perfectly allowed.

!!! cs "Why CS cares"
    Google's original PageRank is the dominant eigenvector of the web's link matrix, found by repeated multiplication (*power iteration*). Principal component analysis finds the eigenvectors of a covariance matrix to compress data and reduce its dimensions. Markov chains settle to an eigenvector with $\lambda = 1$, and the stability of a dynamical system depends on whether its eigenvalues have $|\lambda| < 1$.
