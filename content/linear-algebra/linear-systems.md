---
title: Linear systems
summary: Lines that meet, miss or coincide, and Gaussian elimination to solve any system.
visualiser: linsys
quiz: true
---

## One, none or infinitely many

A **linear system** is a set of linear equations that must all hold at once. With two unknowns, each equation is a line, and a solution is a point on *every* line. Two lines in a plane can only:

- **cross once**: exactly one solution;
- **be parallel**: no solution (the system is *inconsistent*);
- **be the same line**: infinitely many solutions.

Try all three in *Two lines* mode. The same three outcomes hold for any number of equations and unknowns. Over the real numbers, a linear system never has exactly two solutions.

## Matrix form

The system

$$\begin{aligned} x + y + z &= 6 \\ 2y + 5z &= -4 \\ 2x + 5y - z &= 27 \end{aligned}$$

is $A\mathbf x = \mathbf b$, with coefficient matrix $A$ and right-hand side $\mathbf b$. For elimination, write the **augmented matrix** $[A \mid \mathbf b]$: it's just the numbers, with the variable names left out.

$$\left[\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & 2 & 5 & -4 \\ 2 & 5 & -1 & 27 \end{array}\right]$$

## Gaussian elimination

Three **row operations** change the equations without changing the solutions:

1. Swap two rows.
2. Multiply a row by a non-zero number.
3. Add a multiple of one row to another.

The strategy is to use these to clear everything below each **pivot** (the leading entry of a row). That gives **row echelon form**, a staircase of pivots that you can solve from the bottom up by *back-substitution*. Going further, making each pivot $1$ and clearing *above* it too, gives **reduced row echelon form** (Gauss–Jordan), where the solution can be read off directly.

Step through *Row reduction* in the interactive. Each step names its operation, and the boxed entry is the current pivot.

<div class="example" markdown="1">
#### A $2\times2$ by elimination

1. Solve $x + 2y = 5$ and $3x - y = 1$.
2. Do $R_2 \leftarrow R_2 - 3R_1$: $\;-7y = -14$.
3. So $y = 2$.
4. Back-substitute: $x + 4 = 5$, so $x = 1$. The solution is $(1, 2)$.
</div>

<div class="example" markdown="1">
#### The $3\times3$ system above

1. Start from the augmented matrix $\left[\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & 2 & 5 & -4 \\ 2 & 5 & -1 & 27 \end{array}\right]$.
2. $R_3 \leftarrow R_3 - 2R_1$ gives $[\,0\;\;3\;{-3} \mid 15\,]$. Then $R_3 \leftarrow \tfrac13R_3$ gives $[\,0\;\;1\;{-1} \mid 5\,]$.
3. Swap $R_2$ and $R_3$, so that the pivot in column 2 is $1$: $\left[\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & 1 & -1 & 5 \\ 0 & 2 & 5 & -4 \end{array}\right]$.
4. $R_3 \leftarrow R_3 - 2R_2$ gives $[\,0\;\;0\;\;7 \mid -14\,]$. That's row echelon form.
5. Back-substitute: $7z = -14$ gives $z = -2$. Then $y - z = 5$ gives $y = 3$, and $x + y + z = 6$ gives $x = 5$.
6. Check in the third original equation: $2(5) + 5(3) - (-2) = 27$. ✓
</div>

## Reading the outcome

After elimination:

- a row $[\,0\;0\;0 \mid c\,]$ with $c \ne 0$ says $0 = c$, so there is **no solution**;
- if there is no contradiction row, a column with no pivot gives a **free variable**, so there are **infinitely many** solutions, described by a parameter;
- a pivot in every column (and no contradiction) means a **unique** solution.

<div class="example" markdown="1">
#### A free variable

1. Suppose elimination gives $x + 2y = 4$ and $0 = 0$.
2. $y$ has no pivot, so it's free: let $y = t$.
3. Then $x = 4 - 2t$.
4. Every solution is $(x, y) = (4, 0) + t(-2, 1)$: a whole line of them.
</div>

## Cramer's rule

For a square system with $\det A \ne 0$, there is a formula for each unknown:

$$x_i = \frac{\det A_i}{\det A},$$

where $A_i$ is $A$ with column $i$ replaced by $\mathbf b$. For $ax + by = e$, $cx + dy = f$:

$$x = \frac{ed - bf}{ad - bc},\qquad y = \frac{af - ec}{ad - bc}.$$

It's elegant and handy for $2 \times 2$ systems by hand, but far slower than elimination for large ones.

<div class="example" markdown="1">
#### Cramer's rule for $2x + 3y = 8$, $x - y = -1$

1. $\det A = \begin{vmatrix} 2 & 3 \\ 1 & -1 \end{vmatrix} = -2 - 3 = -5$, which isn't zero, so there's a unique solution.
2. Replace column 1 with $\mathbf b$: $\det A_1 = \begin{vmatrix} 8 & 3 \\ -1 & -1 \end{vmatrix} = -8 + 3 = -5$, so $x = \frac{-5}{-5} = 1$.
3. Replace column 2 with $\mathbf b$: $\det A_2 = \begin{vmatrix} 2 & 8 \\ 1 & -1 \end{vmatrix} = -2 - 8 = -10$, so $y = \frac{-10}{-5} = 2$.
4. Check: $2 + 6 = 8$ and $1 - 2 = -1$. ✓
</div>

## LU factorisation

Elimination does the same work on $A$ whatever $\mathbf b$ is. Record that work once and you can reuse it. Run forward elimination without scaling rows, and keep each multiplier $\ell_{ij}$ (the number of times row $j$ was subtracted from row $i$). Then

$$A = LU,$$

where $U$ is the upper-triangular echelon form and $L$ is lower triangular with $1$s on the diagonal and the multipliers below it. Solving $A\mathbf x = \mathbf b$ becomes two triangular solves:

1. **Forward substitution**: solve $L\mathbf y = \mathbf b$ from the top down.
2. **Back substitution**: solve $U\mathbf x = \mathbf y$ from the bottom up.

Factoring costs about $\tfrac23n^3$ operations, but each triangular solve costs only about $n^2$. With many right-hand sides (a simulation stepping in time, or a matrix inverse computed column by column), you factor once and solve cheaply ever after. Step through it in the interactive's LU mode.

<div class="example" markdown="1">
#### Factor, then solve

1. $A = \begin{pmatrix} 2 & 1 & 1 \\ 4 & 3 & 3 \\ 8 & 7 & 9 \end{pmatrix}$. Subtract $2\times$R1 from R2 and $4\times$R1 from R3: the rows become $(0, 1, 1)$ and $(0, 3, 5)$.
2. Subtract $3\times$R2 from R3: $(0, 0, 2)$. So $U = \begin{pmatrix} 2 & 1 & 1 \\ 0 & 1 & 1 \\ 0 & 0 & 2 \end{pmatrix}$ and $L = \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 4 & 3 & 1 \end{pmatrix}$.
3. Solve with $\mathbf b = (3, 7, 19)$. Forward: $y_1 = 3$, $y_2 = 7 - 2(3) = 1$, $y_3 = 19 - 4(3) - 3(1) = 4$.
4. Back: $x_3 = 4/2 = 2$, $x_2 = 1 - 2 = -1$, $x_1 = (3 - (-1) - 2)/2 = 1$. So $\mathbf x = (1, -1, 2)$.
</div>

**Pivoting.** If a pivot is $0$, elimination stalls, and a tiny pivot amplifies rounding errors. Real solvers swap rows to put the largest available entry in the pivot position (**partial pivoting**) and factor $PA = LU$, where the permutation matrix $P$ records the swaps. For symmetric positive-definite matrices no pivoting is needed, and the symmetric version $A = LL^{\mathsf T}$ is the [Cholesky factorisation](/linear-algebra/symmetric-matrices).

!!! warning "Common trap"
    A row of zeros $[\,0\;0\;0 \mid 0\,]$ is harmless: it says $0 = 0$. It's $[\,0\;0\;0 \mid 5\,]$ that means no solution.

!!! cs "Why CS cares"
    Solving $A\mathbf x = \mathbf b$ is one of the most-run computations on Earth: circuit simulation, physics engines, least-squares fitting, PageRank, and the linear-programming solvers behind scheduling and logistics. Elimination costs about $\tfrac23n^3$ operations, which is why libraries (LAPACK, NumPy's `solve`) factor $PA = LU$ once and reuse it, and why huge sparse systems use iterative methods instead.
