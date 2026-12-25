---
title: Matrix algebra
summary: Multiplying, transposing and inverting matrices, and why AB ≠ BA.
visualiser: matmul
quiz: true
---

## Matrices and their entries

An $m\times n$ matrix is a grid of numbers with $m$ rows and $n$ columns. The entry in row $i$, column $j$ is written $a_{ij}$: **row first, then column**.

$$A = \begin{pmatrix} 1 & 4 & -2 \\ 0 & 3 & 5 \end{pmatrix} \text{ is } 2\times3, \qquad a_{12} = 4,\quad a_{23} = 5.$$

Matrices of the **same size** add entry by entry, and a scalar multiplies every entry: $(A + B)_{ij} = a_{ij} + b_{ij}$ and $(cA)_{ij} = c\,a_{ij}$.

## Multiplication: row times column

The product $AB$ is defined when the number of **columns of $A$** equals the number of **rows of $B$**. The sizes chain like dominoes:

$$\underset{m\times n}{A}\;\underset{n\times p}{B} = \underset{m\times p}{AB}.$$

Each entry of the product is a row of $A$ dotted with a column of $B$:

$$(AB)_{ij} = \sum_{k=1}^{n} a_{ik}\,b_{kj} = a_{i1}b_{1j} + a_{i2}b_{2j} + \dots + a_{in}b_{nj}.$$

In the interactive, hover over any cell of the product. Its row of $A$ and column of $B$ light up, and the sum is written out. **Step through** fills the product one entry at a time.

<div class="example" markdown="1">
#### Compute $AB$ for $A = \begin{pmatrix}1 & 2\\3 & 4\end{pmatrix}$, $B = \begin{pmatrix}0 & 1\\5 & -2\end{pmatrix}$

1. $(AB)_{11}$ = row 1 · column 1 = $1\cdot0 + 2\cdot5 = 10$.
2. $(AB)_{12}$ = row 1 · column 2 = $1\cdot1 + 2\cdot(-2) = -3$.
3. $(AB)_{21}$ = row 2 · column 1 = $3\cdot0 + 4\cdot5 = 20$.
4. $(AB)_{22}$ = row 2 · column 2 = $3\cdot1 + 4\cdot(-2) = -5$.
5. So $AB = \begin{pmatrix}10 & -3\\20 & -5\end{pmatrix}$.
6. For comparison, $BA = \begin{pmatrix}3 & 4\\-1 & 2\end{pmatrix}$. That's different.
</div>

**Why this rule?** A matrix is a linear transformation (see Matrix transformations), and $AB$ is "do $B$, then $A$". The $j$-th column of $AB$ is $A$ applied to the $j$-th column of $B$: it's where $B$ sends a basis vector, moved on by $A$. Multiplication is defined this way so that it *is* composition.

## The rules, and the ones that break

Matrix multiplication is **associative**: $(AB)C = A(BC)$. It **distributes** over addition: $A(B + C) = AB + AC$. But:

!!! warning "Common trap"
    - **$AB \ne BA$ in general.** The order of transformations matters, and if $A$ is $2\times3$, then $BA$ might not even be defined. Toggle **Compare BA** in the interactive.
    - **$AB = 0$ doesn't mean $A = 0$ or $B = 0$.** For example, $\begin{pmatrix}0&1\\0&0\end{pmatrix}^2 = 0$.
    - **You can't cancel.** $AB = AC$ doesn't imply $B = C$ unless $A$ is invertible.

The **identity matrix** $I_n$ has $1$s on the diagonal and $0$s elsewhere. It does nothing: $AI = IA = A$.

**Powers** are repeated products of a square matrix: $A^2 = AA$, $A^3 = AAA$, and $A^0 = I$.

## Transpose and symmetric matrices

The **transpose** $A^{\mathsf T}$ swaps rows and columns: $(A^{\mathsf T})_{ij} = a_{ji}$. An $m\times n$ matrix becomes $n\times m$.

$$\begin{pmatrix} 1 & 4 & -2 \\ 0 & 3 & 5 \end{pmatrix}^{\mathsf T} = \begin{pmatrix} 1 & 0 \\ 4 & 3 \\ -2 & 5\end{pmatrix}.$$

Transposing a product **reverses the order**:

$$(AB)^{\mathsf T} = B^{\mathsf T}A^{\mathsf T}.$$

The order has to reverse: $B^{\mathsf T}$ is $p\times n$ and $A^{\mathsf T}$ is $n\times m$, so only that order chains. A matrix with $A^{\mathsf T} = A$ is **symmetric**. For any matrix $A$, both $A^{\mathsf T}A$ and $AA^{\mathsf T}$ are symmetric, and this comes up constantly in least squares and statistics.

A vector is an $n\times1$ matrix, so a dot product is a matrix product: $\mathbf u\cdot\mathbf v = \mathbf u^{\mathsf T}\mathbf v$.

## Inverses

A square matrix $A$ is **invertible** if there's a matrix $A^{-1}$ with

$$AA^{-1} = A^{-1}A = I.$$

For a $2\times2$ matrix there's a formula: swap the diagonal, negate the off-diagonal, and divide by the determinant:

$$\begin{pmatrix} a & b \\ c & d\end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a\end{pmatrix}\qquad (ad - bc \ne 0).$$

If $\det A = ad - bc = 0$, there's no inverse: the transformation squashes the plane flat, and you can't undo that. Larger inverses are found by row reduction (Linear systems).

The inverse of a product reverses the order too, like taking off socks and shoes: $(AB)^{-1} = B^{-1}A^{-1}$.

<div class="example" markdown="1">
#### Invert $A = \begin{pmatrix}3 & 1\\5 & 2\end{pmatrix}$ and use it to solve $A\mathbf x = \begin{pmatrix}4\\7\end{pmatrix}$

1. $\det A = 3\cdot2 - 1\cdot5 = 1$, which isn't zero, so $A$ is invertible.
2. $A^{-1} = \frac11\begin{pmatrix}2 & -1\\-5 & 3\end{pmatrix}$.
3. Check one entry of $AA^{-1}$: row 1 · column 1 is $3\cdot2 + 1\cdot(-5) = 1$. ✓
4. $\mathbf x = A^{-1}\begin{pmatrix}4\\7\end{pmatrix} = \begin{pmatrix}2\cdot4 - 7\\-5\cdot4 + 3\cdot7\end{pmatrix} = \begin{pmatrix}1\\1\end{pmatrix}$.
5. Check: $3 + 1 = 4$ and $5 + 2 = 7$. ✓
</div>

!!! cs "Why CS cares"
    - **Graphics.** Every 3D engine multiplies $4\times4$ matrices, and a whole chain of transforms collapses into one matrix.
    - **Neural networks.** A dense layer is $\mathbf y = W\mathbf x + \mathbf b$. Training is dominated by matrix products, which is why GPUs exist.
    - **Graphs.** The $(i, j)$ entry of $A^k$, for an adjacency matrix $A$, counts the walks of length $k$ from $i$ to $j$.
    - **Cost.** Multiplying an $m\times n$ by an $n\times p$ matrix the direct way costs $mnp$ multiplications. So the order of a chain $ABC$ can change the cost enormously, even though the answer is the same.
