---
title: Rank, null space & inverses
summary: Column space, null space, the rank–nullity theorem and inverting a matrix.
visualiser: rank
quiz: true
---

## Four questions about a matrix

For an $m \times n$ matrix $A$, viewed as a function $\mathbf x \mapsto A\mathbf x$ from $\mathbb R^n$ to $\mathbb R^m$:

| Space | Definition | What it tells you |
|---|---|---|
| **Column space** $\text{Col}(A)$ | the span of the columns: every possible output $A\mathbf x$ | which $\mathbf b$ make $A\mathbf x = \mathbf b$ solvable |
| **Null space** $\text{Null}(A)$ | every $\mathbf x$ with $A\mathbf x = \mathbf 0$ | the inputs that get crushed to zero |
| **Rank** | $\dim\text{Col}(A)$ = the number of pivots | how many truly independent columns there are |
| **Nullity** | $\dim\text{Null}(A)$ = the number of free variables | how much information is lost |

## Reading them off the RREF

Row-reduce $A$ to reduced row-echelon form. The interactive shows each step with the pivots boxed.

- **Rank** = the number of pivots.
- **Column space**: take the pivot columns of the **original** $A$, not of the RREF.
- **Null space**: set each free variable to 1 in turn (and the others to 0), then solve for the pivot variables. Each choice gives one basis vector.

!!! idea "Key idea"
    **Rank–nullity theorem:** $\text{rank}(A) + \text{nullity}(A) = n$, the number of columns. Every input dimension either survives into the output or is crushed into the null space.

<div class="example" markdown="1">
#### Rank and null space

1. $A = \begin{pmatrix}1 & 2 & 3\\ 2 & 4 & 6\\ 1 & 0 & 1\end{pmatrix}$ reduces to $\begin{pmatrix}1 & 0 & 1\\ 0 & 1 & 1\\ 0 & 0 & 0\end{pmatrix}$.
2. The pivots are in columns 1 and 2, so the rank is 2. Column 3 is free, so the nullity is 1. Check: $2 + 1 = 3$ columns.
3. The null space comes from $x_1 = -x_3$ and $x_2 = -x_3$. Setting $x_3 = 1$ gives $\text{Null}(A) = \text{span}\{(-1, -1, 1)\}$.
4. The column space is $\text{span}\{(1, 2, 1), (2, 4, 0)\}$, a plane in $\mathbb R^3$.
</div>

## Inverses

A square matrix $A$ is **invertible** if there's a matrix $A^{-1}$ with $AA^{-1} = A^{-1}A = I$. Then $A\mathbf x = \mathbf b$ has exactly one solution, $\mathbf x = A^{-1}\mathbf b$.

**To compute $A^{-1}$**, row-reduce the augmented matrix $[A \mid I]$. If the left block becomes $I$, the right block is $A^{-1}$. If you get a zero row on the left, $A$ is singular. Switch the interactive to *Inverse via [A | I]* and step through.

For $2 \times 2$ matrices there's a shortcut:

$$\begin{pmatrix}a & b\\ c & d\end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix}d & -b\\ -c & a\end{pmatrix}.$$

<div class="example" markdown="1">
#### Invert $A = \begin{pmatrix}2 & 1\\ 5 & 3\end{pmatrix}$ with $[A \mid I]$

1. Start with $\left[\begin{array}{rr|rr} 2 & 1 & 1 & 0 \\ 5 & 3 & 0 & 1 \end{array}\right]$.
2. $R_1 \leftarrow \tfrac12R_1$: $\left[\begin{array}{rr|rr} 1 & \tfrac12 & \tfrac12 & 0 \\ 5 & 3 & 0 & 1 \end{array}\right]$.
3. $R_2 \leftarrow R_2 - 5R_1$, then $R_2 \leftarrow 2R_2$: $\left[\begin{array}{rr|rr} 1 & \tfrac12 & \tfrac12 & 0 \\ 0 & 1 & -5 & 2 \end{array}\right]$.
4. $R_1 \leftarrow R_1 - \tfrac12R_2$: $\left[\begin{array}{rr|rr} 1 & 0 & 3 & -1 \\ 0 & 1 & -5 & 2 \end{array}\right]$.
5. So $A^{-1} = \begin{pmatrix}3 & -1\\ -5 & 2\end{pmatrix}$. The shortcut agrees: $\det A = 6 - 5 = 1$, and swapping and negating gives the same matrix.
6. Check: $AA^{-1} = \begin{pmatrix}6 - 5 & -2 + 2\\ 15 - 15 & -5 + 6\end{pmatrix} = I$. ✓
</div>

## The invertible matrix theorem

For a square $n \times n$ matrix, all of these are equivalent:

1. $A$ is invertible.
2. $\det A \ne 0$.
3. $\text{rank}(A) = n$, so the RREF is $I$.
4. $\text{Null}(A) = \{\mathbf 0\}$.
5. The columns are independent, and form a basis of $\mathbb R^n$.
6. $A\mathbf x = \mathbf b$ has a unique solution for every $\mathbf b$.
7. $0$ is not an eigenvalue of $A$.

!!! warning "Common trap"
    $(AB)^{-1} = B^{-1}A^{-1}$: the order **reverses**, just as you take off your shoes before your socks. And $(A + B)^{-1}$ is generally **not** $A^{-1} + B^{-1}$.

!!! cs "Why CS cares"
    In practice you almost never compute $A^{-1}$ explicitly. Solvers use LU factorisation, which is faster and more numerically stable. But rank matters everywhere: low-rank matrices power recommendation systems (Netflix-style matrix factorisation), image compression via the SVD, and LoRA fine-tuning of large language models. And the null space of a parity-check matrix *is* the set of valid codewords.
