---
title: Span, independence & basis
summary: Which vectors you can reach, when vectors are redundant, and dimension.
visualiser: span
quiz: true
---

## Linear combinations and span

A **linear combination** of $\mathbf u$ and $\mathbf v$ is any vector $a\mathbf u + b\mathbf v$, with scalars $a, b$. The **span** of a set of vectors is the set of *all* their linear combinations: everywhere you can reach by scaling and adding them.

In the interactive, the skewed blue grid is made of the lines $a\mathbf u + b\mathbf v$ for whole numbers $a$ and $b$. Use the sliders to reach any point. When $\mathbf u$ and $\mathbf v$ point in different directions, the grid covers the **whole plane**, so you can reach the purple target $\mathbf w$ wherever you drag it.

## Linear independence

Vectors $\mathbf v_1, \dots, \mathbf v_k$ are **linearly independent** if the only way to make zero is the trivial one:

$$c_1\mathbf v_1 + \cdots + c_k\mathbf v_k = \mathbf 0 \;\Longrightarrow\; c_1 = \cdots = c_k = 0.$$

Otherwise they're **dependent**: at least one vector is a combination of the others, so it adds nothing new to the span. Pick *Dependent* in the interactive: $\mathbf v$ is a multiple of $\mathbf u$, and the span collapses to a line.

!!! idea "Key idea"
    $n$ vectors in $\mathbb R^n$ are independent $\iff$ the matrix with those columns has $\det \ne 0$ $\iff$ it row-reduces to the identity $\iff$ they span $\mathbb R^n$. And more than $n$ vectors in $\mathbb R^n$ are **always** dependent.

<div class="example" markdown="1">
#### Are these independent?

1. Take $\mathbf v_1 = (1, 2, 3)$, $\mathbf v_2 = (4, 5, 6)$, $\mathbf v_3 = (7, 8, 9)$.
2. Row-reduce the matrix whose rows are these vectors: $R_2 - 4R_1 = (0, -3, -6)$ and $R_3 - 7R_1 = (0, -6, -12)$.
3. Then $R_3 - 2R_2 = (0, 0, 0)$: a zero row.
4. So they're **dependent**. Indeed $\mathbf v_3 = 2\mathbf v_2 - \mathbf v_1$, and they span only a plane.
</div>

## Basis and dimension

A **basis** of a space $V$ is a set of vectors that is both independent *and* spans $V$. Every vector in $V$ is then a combination of the basis vectors in **exactly one way**. Those unique coefficients are the vector's **coordinates** in that basis.

- The standard basis of $\mathbb R^2$ is $\mathbf e_1 = (1, 0)$, $\mathbf e_2 = (0, 1)$. But *any* two independent vectors form a basis too.
- Every basis of a space has the same number of vectors. That number is the space's **dimension**.
- A **subspace** is a subset closed under addition and scaling, and it must contain $\mathbf 0$. In $\mathbb R^3$, the subspaces are $\{\mathbf 0\}$, lines through the origin, planes through the origin, and $\mathbb R^3$ itself.

<div class="example" markdown="1">
#### Coordinates in a new basis

1. Write $\mathbf w = (3, 3)$ in terms of the basis $\mathbf u = (2, 1)$, $\mathbf v = (1, 2)$.
2. Solve $a(2, 1) + b(1, 2) = (3, 3)$: that's $2a + b = 3$ and $a + 2b = 3$.
3. So $a = b = 1$, and the coordinates of $\mathbf w$ in this basis are $(1, 1)$.
4. Press *Solve* in the interactive to do this for any $\mathbf w$.
</div>

!!! warning "Common trap"
    A span always contains $\mathbf 0$. A line *not* through the origin is not a subspace. And "independent" is a property of the whole set: three vectors can be pairwise non-parallel and still be dependent (all in one plane).

!!! cs "Why CS cares"
    Dimension is information. In machine learning, features that are linear combinations of others are redundant (multicollinearity), and PCA finds a small basis that captures most of the data. In coding theory, a linear code is the span of a few generator vectors over $\mathbb F_2$. In graphics, changing basis switches between world, camera and object coordinates.
