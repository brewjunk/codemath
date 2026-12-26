---
title: SVD & PCA
summary: 'The singular value decomposition, low-rank approximation and principal components.'
visualiser: svdpca
quiz: true
---

## Every matrix is rotate, stretch, rotate

The spectral theorem only covers symmetric matrices. The **singular value decomposition** covers every matrix, even rectangular ones:

$$A = U\Sigma V^{\mathsf T},$$

where $A$ is $m \times n$, $U$ ($m \times m$) and $V$ ($n \times n$) are orthogonal, and $\Sigma$ is $m \times n$ with the **singular values** $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ on its diagonal and zeros elsewhere. Read right to left: $V^{\mathsf T}$ rotates (or reflects), $\Sigma$ stretches along the axes, and $U$ rotates (or reflects) again. So a $2 \times 2$ matrix $A$ maps the unit circle to an ellipse with semi-axes $\sigma_1, \sigma_2$ (flattened to a segment if $\sigma_2 = 0$), just as in [Matrix transformations](/linear-algebra/matrix-transformations).

**Where it comes from.** $A^{\mathsf T}A$ is [symmetric and positive semidefinite](/linear-algebra/symmetric-matrices), so $A^{\mathsf T}A = V\Lambda V^{\mathsf T}$ with eigenvalues $\lambda_i \ge 0$. Then:

- the singular values are $\sigma_i = \sqrt{\lambda_i}$;
- the columns $\mathbf v_i$ of $V$ (the right singular vectors) are those eigenvectors;
- the left singular vectors are $\mathbf u_i = A\mathbf v_i/\sigma_i$ for each $\sigma_i > 0$.

The **rank** of $A$ is the number of non-zero singular values.

<div class="example" markdown="1">
#### Singular values by hand

1. $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$, so $A^{\mathsf T}A = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$.
2. Its eigenvalues are $25 \pm 20$: $45$ and $5$, with eigenvectors $\tfrac1{\sqrt2}(1, 1)$ and $\tfrac1{\sqrt2}(1, -1)$.
3. So $\sigma_1 = \sqrt{45} = 3\sqrt5$ and $\sigma_2 = \sqrt5$.
4. Checks: $\sigma_1\sigma_2 = 15 = \lvert\det A\rvert$, and $\sigma_1^2 + \sigma_2^2 = 50 = 3^2 + 4^2 + 5^2$, the sum of the squared entries.
</div>

## Low-rank approximation

Multiplying out $U\Sigma V^{\mathsf T}$ writes $A$ as a sum of rank-one pieces, in decreasing order of importance:

$$A = \sum_{i=1}^{r}\sigma_i\,\mathbf u_i\mathbf v_i^{\mathsf T}.$$

Keeping the first $k$ terms gives $A_k$, and the **Eckart–Young theorem** says it's the best possible:

$$\min_{\operatorname{rank} B \le k}\lVert A - B\rVert_2 = \lVert A - A_k\rVert_2 = \sigma_{k+1}, \qquad \lVert A - A_k\rVert_F = \sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}.$$

(The Frobenius norm $\lVert A\rVert_F$ is the square root of the sum of the squared entries, which equals $\sqrt{\sum\sigma_i^2}$.) Storing $A_k$ takes $k(m + n + 1)$ numbers instead of $mn$. In the interactive's Image mode, a $64 \times 64$ picture is already recognisable at $k = 8$, about a quarter of the storage.

!!! idea "Key idea"
    The singular values say how much "information" each direction carries. When they fall off fast, a matrix is close to low rank: a few terms capture almost everything, and the rest is mostly detail or noise.

## Principal component analysis

You have $n$ data points in $\mathbb R^d$, the rows of a matrix $X$. PCA finds the directions along which the data vary most.

1. **Centre** the data: subtract the mean of each column.
2. The sample covariance is $S = \frac{1}{n - 1}X^{\mathsf T}X$, a symmetric positive-semidefinite $d \times d$ matrix.
3. Its unit eigenvectors are the **principal components**, and each eigenvalue $\lambda_i$ is the variance of the data along that direction.
4. Equivalently, take the SVD $X = U\Sigma V^{\mathsf T}$: the principal components are the columns of $V$, and $\lambda_i = \sigma_i^2/(n - 1)$. Numerically this route is better, since it never forms $X^{\mathsf T}X$.

The **explained variance ratio** of the first $k$ components is $\frac{\lambda_1 + \dots + \lambda_k}{\lambda_1 + \dots + \lambda_d}$. Projecting onto them, $Z = XV_k$, keeps $k$ numbers per point, and among all $k$-dimensional subspaces it loses the least total squared distance. (Maximising the variance along a unit vector is a [Lagrange multiplier](/multivariable/lagrange-multipliers) problem whose answer is an eigenvector.)

<div class="example" markdown="1">
#### PCA in two dimensions

1. Centred data have covariance $S = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$.
2. $\operatorname{tr} S = 7$ and $\det S = 6$, so the eigenvalues are $6$ and $1$.
3. For $\lambda = 6$: $(S - 6I)\mathbf v = \mathbf 0$ gives $-v_1 + 2v_2 = 0$, so PC1 is $\tfrac{1}{\sqrt5}(2, 1)$.
4. PC1 explains $\tfrac{6}{7} \approx 86\%$ of the variance. Replacing each point by its single coordinate along PC1 keeps most of the structure.
</div>

!!! warning "Common trap"
    Centre the data before PCA, or PC1 just points at the mean. If the features have different units (metres against grams), standardise them too, or the feature with the biggest numbers dominates. Singular vectors are only defined up to sign, so two libraries can return $\mathbf v$ and $-\mathbf v$; both are right. And PCA only finds **linear** structure: data on a circle have no good one-dimensional projection.

!!! cs "Why CS cares"
    Low-rank SVD underlies image compression, latent semantic analysis in text search, and the matrix factorisations behind recommender systems (a user–item ratings matrix is roughly users' tastes times items' features). The pseudo-inverse $A^+ = V\Sigma^+U^{\mathsf T}$ solves least-squares problems even when $A^{\mathsf T}A$ is singular. The condition number $\sigma_1/\sigma_n$ says how much a linear solve can amplify [rounding error](/numerical/floating-point-error). PCA is the standard first step to visualise or compress high-dimensional data.
