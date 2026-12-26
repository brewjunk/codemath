---
title: Symmetric & positive-definite matrices
summary: 'The spectral theorem, quadratic forms and positive definiteness.'
visualiser: symmetric
quiz: true
---

## The spectral theorem

A matrix is **symmetric** if $A^{\mathsf T} = A$. Symmetric matrices turn up everywhere in CS: Hessians, covariance matrices, Gram matrices $X^{\mathsf T}X$, and adjacency matrices of undirected graphs. They are also the best-behaved matrices there are.

!!! idea "Key idea: the spectral theorem"
    Every real symmetric matrix has **real** eigenvalues and an **orthonormal** basis of eigenvectors. So it diagonalises with an orthogonal matrix $Q$ (columns $\mathbf q_i$, and $Q^{-1} = Q^{\mathsf T}$):

    $$A = Q\Lambda Q^{\mathsf T} = \sum_i \lambda_i\,\mathbf q_i\mathbf q_i^{\mathsf T}.$$

    Geometrically, $A$ stretches space by $\lambda_i$ along perpendicular axes $\mathbf q_i$. In the interactive, the unit circle maps to an ellipse whose axes are exactly the eigenvectors.

Why are the eigenvectors perpendicular? If $A\mathbf q_1 = \lambda_1\mathbf q_1$ and $A\mathbf q_2 = \lambda_2\mathbf q_2$ with $\lambda_1 \ne \lambda_2$, then

$$\lambda_1\,\mathbf q_1\cdot\mathbf q_2 = (A\mathbf q_1)\cdot\mathbf q_2 = \mathbf q_1\cdot(A^{\mathsf T}\mathbf q_2) = \mathbf q_1\cdot(A\mathbf q_2) = \lambda_2\,\mathbf q_1\cdot\mathbf q_2,$$

so $(\lambda_1 - \lambda_2)\,\mathbf q_1\cdot\mathbf q_2 = 0$, and $\mathbf q_1\cdot\mathbf q_2 = 0$.

<div class="example" markdown="1">
#### A spectral decomposition

1. $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$. The characteristic polynomial is $(2 - \lambda)^2 - 1$, so $\lambda = 3$ and $\lambda = 1$.
2. Unit eigenvectors: $\mathbf q_1 = \tfrac{1}{\sqrt2}(1, 1)$ for $3$, and $\mathbf q_2 = \tfrac{1}{\sqrt2}(1, -1)$ for $1$. They're perpendicular.
3. Check $A = 3\mathbf q_1\mathbf q_1^{\mathsf T} + 1\,\mathbf q_2\mathbf q_2^{\mathsf T} = \tfrac32\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} + \tfrac12\begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.
</div>

## Quadratic forms

A symmetric $A$ defines the **quadratic form** $\mathbf x^{\mathsf T}A\mathbf x$. In two variables, with $A = \begin{pmatrix} a & b \\ b & c \end{pmatrix}$, it's $ax^2 + 2bxy + cy^2$. In the eigenvector coordinates $\mathbf x = u\mathbf q_1 + v\mathbf q_2$, the cross term disappears:

$$\mathbf x^{\mathsf T}A\mathbf x = \lambda_1u^2 + \lambda_2v^2.$$

So the signs of the eigenvalues decide everything. $A$ is

| | definition | eigenvalues | level sets of $\mathbf x^{\mathsf T}A\mathbf x$ |
|---|---|---|---|
| **positive definite** ($A \succ 0$) | $\mathbf x^{\mathsf T}A\mathbf x > 0$ for all $\mathbf x \ne \mathbf 0$ | all $> 0$ | ellipses |
| **positive semidefinite** ($A \succeq 0$) | $\mathbf x^{\mathsf T}A\mathbf x \ge 0$ for all $\mathbf x$ | all $\ge 0$ | ellipses, or parallel lines |
| **indefinite** | takes both signs | some $> 0$, some $< 0$ | hyperbolas |

Negative (semi)definite is the same with the signs reversed.

## Testing for positive definiteness

Computing eigenvalues is expensive, so there are cheaper tests. For a symmetric $A$, these are all equivalent to $A \succ 0$:

- every eigenvalue is positive;
- every **leading principal minor** is positive: the determinants of the top-left $1 \times 1$, $2 \times 2$, …, $n \times n$ blocks (Sylvester's criterion); for $2 \times 2$ that's $a > 0$ and $ac - b^2 > 0$;
- Gaussian elimination without row swaps gives all positive **pivots**;
- $A = LL^{\mathsf T}$ for a lower-triangular $L$ with positive diagonal (the **Cholesky** factorisation).

<div class="example" markdown="1">
#### Two tests

1. $A = \begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$. The leading minors are $2$, $\;2 \cdot 2 - 1 = 3$, and $\det A = 2(4 - 1) - (-1)(-2 - 0) = 4$. All positive, so $A \succ 0$.
2. $B = \begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$ has every entry positive, but $\det B = -3 < 0$, so it's indefinite. Indeed $\mathbf x = (1, -1)$ gives $\mathbf x^{\mathsf T}B\mathbf x = 1 - 4 + 1 = -2$.
</div>

**Gram matrices are always semidefinite.** For any matrix $X$, $\mathbf v^{\mathsf T}(X^{\mathsf T}X)\mathbf v = (X\mathbf v)\cdot(X\mathbf v) = \lVert X\mathbf v\rVert^2 \ge 0$. It's positive definite exactly when the columns of $X$ are [independent](/linear-algebra/span-independence). That's why the normal equations $X^{\mathsf T}X\mathbf w = X^{\mathsf T}\mathbf y$ in [least squares](/linear-algebra/orthogonality) have a unique solution when the columns are independent.

## Covariance matrices

For a random vector $\mathbf X$ with mean $\boldsymbol\mu$, the **covariance matrix** is $\Sigma = E\big[(\mathbf X - \boldsymbol\mu)(\mathbf X - \boldsymbol\mu)^{\mathsf T}\big]$, with $\Sigma_{ii} = \operatorname{Var}X_i$ and $\Sigma_{ij} = \operatorname{Cov}(X_i, X_j)$ (see [Joint distributions](/probability/joint-distributions)). It's symmetric, and positive semidefinite because the variance of any combination is

$$\operatorname{Var}(\mathbf w^{\mathsf T}\mathbf X) = \mathbf w^{\mathsf T}\Sigma\,\mathbf w \ge 0.$$

Its eigenvectors are the directions in which the data spread the most and least, and its eigenvalues are the variances in those directions. That's the whole idea behind [PCA](/linear-algebra/svd-pca).

!!! warning "Common trap"
    "All entries positive" says nothing about definiteness: see $B$ above. And for a **non-symmetric** matrix the eigenvalues don't decide the sign of $\mathbf x^{\mathsf T}A\mathbf x$; only the symmetric part matters, since $\mathbf x^{\mathsf T}A\mathbf x = \mathbf x^{\mathsf T}\tfrac{A + A^{\mathsf T}}{2}\mathbf x$.

!!! cs "Why CS cares"
    A positive-definite Hessian means a strict local minimum, and positive semidefinite everywhere means [convexity](/multivariable/taylor-convexity). Kernel methods need positive-semidefinite Gram matrices. Cholesky solves symmetric positive-definite systems about twice as fast as LU, and samples a multivariate normal as $\boldsymbol\mu + L\mathbf z$. The graph Laplacian is positive semidefinite, and its eigenvectors drive spectral clustering. The conjugate-gradient method, the workhorse for huge sparse systems, needs a symmetric positive-definite matrix.
