## Vectors

[Lesson →](/linear-algebra/vectors)

| | |
|---|---|
| Length | $\lVert\mathbf v\rVert = \sqrt{v_1^2 + \cdots + v_n^2}$ |
| Dot product | $\mathbf u\cdot\mathbf v = \sum u_iv_i = \lVert\mathbf u\rVert\lVert\mathbf v\rVert\cos\theta$ |
| Orthogonal | $\mathbf u\cdot\mathbf v = 0$ |
| Cross product ($\mathbb R^3$) | $\mathbf u\times\mathbf v = (u_2v_3 - u_3v_2,\; u_3v_1 - u_1v_3,\; u_1v_2 - u_2v_1)$; its length is the parallelogram area |
| Unit vector | $\hat{\mathbf v} = \mathbf v/\lVert\mathbf v\rVert$ |
| Triangle inequality | $\lVert\mathbf u + \mathbf v\rVert \le \lVert\mathbf u\rVert + \lVert\mathbf v\rVert$ |

## Matrix transformations

[Lesson →](/linear-algebra/matrix-transformations)

| | |
|---|---|
| Columns | the columns of $A$ are where $\mathbf e_1, \mathbf e_2, \dots$ land |
| Product | $(AB)_{ij} = \sum_k A_{ik}B_{kj}$; $AB$ means "do $B$ first, then $A$" |
| Rotation by $\theta$ | $\begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$ |
| Not commutative | in general $AB \ne BA$ |
| Transpose | $(AB)^{\mathsf T} = B^{\mathsf T}A^{\mathsf T}$ |

## Determinants

[Lesson →](/linear-algebra/determinants)

| | |
|---|---|
| $2\times2$ | $\det\begin{pmatrix}a & b\\ c & d\end{pmatrix} = ad - bc$ |
| Cofactor expansion | $\det A = \sum_j (-1)^{i+j}a_{ij}M_{ij}$ along any row $i$ |
| Products | $\det(AB) = \det A\det B,\quad \det A^{-1} = 1/\det A,\quad \det A^{\mathsf T} = \det A$ |
| Row operations | swap: $\times(-1)$; scale a row by $k$: $\times k$; add a multiple of a row: unchanged |
| Meaning | $\lvert\det A\rvert$ = area/volume scale factor; $\det A = 0 \iff$ singular |

## Systems of equations

[Lesson →](/linear-algebra/linear-systems)

| | |
|---|---|
| Elementary row ops | swap rows, scale a row by $k \ne 0$, add a multiple of one row to another |
| Solutions | none (a row $0 = c \ne 0$), one (consistent, with a pivot in every column of $A$), or infinitely many (consistent, with a free variable) |
| Cramer's rule | $x_i = \det A_i / \det A$, where $A_i$ has column $i$ replaced by $\mathbf b$ |
| LU factorisation | $A = LU$: $L$ lower triangular with the elimination multipliers $\ell_{ij}$, $U$ the echelon form |
| Solving with LU | $L\mathbf y = \mathbf b$ (forward), then $U\mathbf x = \mathbf y$ (back); about $\tfrac23n^3$ flops to factor, $2n^2$ per solve |

## Span, independence & basis

[Lesson →](/linear-algebra/span-independence)

| | |
|---|---|
| Span | $\text{span}\{\mathbf v_i\} = \{\sum c_i\mathbf v_i\}$ |
| Independent | $\sum c_i\mathbf v_i = \mathbf 0 \Rightarrow$ all $c_i = 0$ |
| Basis | independent + spanning; coordinates are unique |
| $n$ vectors in $\mathbb R^n$ | independent $\iff$ $\det \ne 0$ $\iff$ span $\mathbb R^n$ |
| Dimension | the number of vectors in any basis |

## Linear maps & change of basis

[Lesson →](/linear-algebra/change-of-basis)

| | |
|---|---|
| Linear | $T(\mathbf u + \mathbf v) = T\mathbf u + T\mathbf v,\ T(c\mathbf v) = cT\mathbf v$ |
| Coordinates | $\mathbf v = P[\mathbf v]_{\mathcal B},\ [\mathbf v]_{\mathcal B} = P^{-1}\mathbf v$ ($P$'s columns: the basis) |
| Matrix in a new basis | $[T]_{\mathcal B} = P^{-1}AP$ |
| Similarity invariants | $\det$, trace, rank, characteristic polynomial, eigenvalues |

## Rank, null space & inverses

[Lesson →](/linear-algebra/rank-inverses)

| | |
|---|---|
| Rank | the number of pivots $= \dim\text{Col}(A)$ |
| Rank–nullity | $\text{rank}(A) + \dim\text{Null}(A) = n$ (columns) |
| $2\times2$ inverse | $\frac{1}{ad - bc}\begin{pmatrix}d & -b\\ -c & a\end{pmatrix}$ |
| Gauss–Jordan | $[A \mid I] \to [I \mid A^{-1}]$ |
| Products | $(AB)^{-1} = B^{-1}A^{-1}$ |

## Orthogonality & least squares

[Lesson →](/linear-algebra/orthogonality)

| | |
|---|---|
| Projection | $\text{proj}_{\mathbf a}\mathbf b = \frac{\mathbf a\cdot\mathbf b}{\mathbf a\cdot\mathbf a}\mathbf a$ |
| Gram–Schmidt | $\mathbf u_k = \mathbf v_k - \sum_{j<k}\text{proj}_{\mathbf u_j}\mathbf v_k$ |
| Orthogonal matrix | $Q^{\mathsf T}Q = I$, so $Q^{-1} = Q^{\mathsf T}$; preserves lengths |
| Normal equations | $A^{\mathsf T}A\hat{\mathbf x} = A^{\mathsf T}\mathbf y$ |
| Line of best fit | $\begin{pmatrix}\sum x^2 & \sum x\\ \sum x & n\end{pmatrix}\begin{pmatrix}m\\ c\end{pmatrix} = \begin{pmatrix}\sum xy\\ \sum y\end{pmatrix}$ |

## Eigenvalues & eigenvectors

[Lesson →](/linear-algebra/eigenvalues)

| | |
|---|---|
| Definition | $A\mathbf v = \lambda\mathbf v$, $\mathbf v \ne \mathbf 0$ |
| Characteristic equation | $\det(A - \lambda I) = 0$ |
| $2\times2$ | $\lambda^2 - (\text{tr}A)\lambda + \det A = 0$ |
| Trace and determinant | $\text{tr}A = \sum\lambda_i,\quad \det A = \prod\lambda_i$ (with multiplicity, including complex $\lambda_i$) |
| Eigenvectors | a basis of $\text{Null}(A - \lambda I)$ |

## Diagonalisation & Markov chains

[Lesson →](/linear-algebra/diagonalisation)

| | |
|---|---|
| Diagonalisation | $A = PDP^{-1}$ (eigenvectors in $P$, eigenvalues in $D$) |
| Powers | $A^k = PD^kP^{-1}$ |
| Diagonalisable if | $n$ distinct eigenvalues, or $A$ symmetric (then $P$ is orthogonal) |
| Markov step | $\mathbf x_{n+1} = \mathbf x_nT$ (rows of $T$ sum to 1) |
| Stationary distribution | $\boldsymbol\pi T = \boldsymbol\pi$, $\sum\pi_i = 1$ (eigenvalue 1) |
| Two-state chain | $\pi_A = \frac{q}{p+q}$ |

## Symmetric & positive-definite matrices

[Lesson →](/linear-algebra/symmetric-matrices)

| | |
|---|---|
| Spectral theorem | $A = A^{\mathsf T} \Rightarrow A = Q\Lambda Q^{\mathsf T}$: real eigenvalues, orthonormal eigenvectors |
| Quadratic form | $\mathbf x^{\mathsf T}A\mathbf x = \sum\lambda_iy_i^2$ with $\mathbf y = Q^{\mathsf T}\mathbf x$ |
| Positive definite | $\mathbf x^{\mathsf T}A\mathbf x > 0$ for $\mathbf x \ne \mathbf 0$ $\iff$ all $\lambda_i > 0$ $\iff$ (2×2) $a > 0,\ \det A > 0$ |
| Variance of a combination | $\operatorname{Var}(\mathbf w^{\mathsf T}X) = \mathbf w^{\mathsf T}\Sigma\mathbf w$ |

## SVD & PCA

[Lesson →](/linear-algebra/svd-pca)

| | |
|---|---|
| SVD | $A = U\Sigma V^{\mathsf T}$, $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ |
| Singular values | $\sigma_i = \sqrt{\lambda_i(A^{\mathsf T}A)}$; rank $=$ number of nonzero $\sigma_i$ |
| Eckart–Young | best rank-$k$ approximation keeps the top $k$ terms; Frobenius error $\sqrt{\sigma_{k+1}^2 + \dots}$ |
| PCA | principal axes: eigenvectors of the covariance; share of variance $\lambda_i/\sum\lambda_j$ |
