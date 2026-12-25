---
title: Functions & graphs
summary: Domain, range, composition and inverses, and how transformations move a graph.
visualiser: functions
quiz: true
---

## What a function is

A **function** $f: A \to B$ assigns to every input in the **domain** $A$ exactly one output in the **codomain** $B$. The outputs that actually occur form the **range**. "Exactly one" is the whole point: a function is a deterministic rule, and in programming terms it's a pure function.

The **graph** of $f$ is the set of points $(x, f(x))$. A curve in the plane is the graph of a function exactly when every vertical line meets it at most once. This is the *vertical line test*.

| Function | Natural domain | Range |
|---|---|---|
| $x^2$ | all reals | $[0, \infty)$ |
| $\sqrt{x}$ | $[0, \infty)$ | $[0, \infty)$ |
| $\dfrac1x$ | $x \ne 0$ | $y \ne 0$ |
| $2^x$ | all reals | $(0, \infty)$ |

## Transforming graphs

Every transformation in the interactive fits one formula:

$$y = a\,f\big(b(x - h)\big) + k.$$

- $k$ shifts **up** by $k$, and $a$ stretches **vertically** by $a$. A negative $a$ flips the graph upside down.
- $h$ shifts **right** by $h$, and $b$ squeezes **horizontally** by a factor $b$. A negative $b$ mirrors the graph left to right.

!!! idea "Key idea"
    Changes *outside* $f$ act on outputs and behave as you'd expect. Changes *inside* $f$ act on inputs and behave **backwards**: $f(x - 3)$ moves the graph *right* by 3, because you need a larger $x$ to feed $f$ the same value.

<div class="example" markdown="1">
#### Sketch $y = 2\sqrt{x + 3} - 1$ from $y = \sqrt x$

1. Match $y = a\,f(b(x - h)) + k$: $f = \sqrt{\ }$, $a = 2$, $b = 1$, $h = -3$ and $k = -1$.
2. A point $(x, y)$ on $\sqrt x$ moves to $(x + h,\ 2y + k) = (x - 3,\ 2y - 1)$.
3. So the start $(0, 0)$ moves to $(-3, -1)$, and $(4, 2)$ moves to $(1, 3)$.
4. Check: $2\sqrt{1 + 3} - 1 = 3$. ✓ The graph is $\sqrt x$ shifted left 3, stretched up by 2, then down 1.
</div>

## Composition

$(f\circ g)(x) = f(g(x))$: apply $g$ first, then $f$. In general $f\circ g \neq g\circ f$.

<div class="example" markdown="1">
#### Order matters

1. Let $f(x) = 2x + 1$ and $g(x) = x^2$.
2. $(f\circ g)(x) = f(x^2) = 2x^2 + 1$.
3. $(g\circ f)(x) = g(2x+1) = (2x+1)^2 = 4x^2 + 4x + 1$.
4. At $x = 1$ they give $3$ and $9$: different functions.
</div>

## Inverses

$f^{-1}$ undoes $f$: $f^{-1}(f(x)) = x$. An inverse exists only when $f$ is **one-to-one** (injective), meaning different inputs always give different outputs. Strictly, that gives an inverse defined on the range of $f$; an inverse on the whole codomain needs $f$ to be a [bijection](/discrete/relations-functions). Graphically, $f^{-1}$ is the reflection of $f$ in the line $y = x$, since swapping $x$ and $y$ swaps inputs and outputs.

Turn on **Inverse** in the interactive. For $x^3$ or $2^x$ the reflection is a function. For $x^2$ it fails the vertical line test, because $2$ and $-2$ both square to $4$. Restricting the domain to $x \ge 0$ fixes that and gives $\sqrt{x}$.

<div class="example" markdown="1">
#### Find the inverse of $f(x) = 3x - 5$

1. Write $y = 3x - 5$.
2. Solve for $x$: $x = \dfrac{y + 5}{3}$.
3. Rename the variables: $f^{-1}(x) = \dfrac{x + 5}{3}$.
4. Check: $f\big(f^{-1}(x)\big) = 3\cdot\dfrac{x+5}{3} - 5 = x$. ✓
</div>

!!! warning "Common trap"
    $f^{-1}(x)$ means the inverse function, **not** $\dfrac{1}{f(x)}$. The reciprocal is written $f(x)^{-1}$ or $\frac{1}{f(x)}$.

!!! cs "Why CS cares"
    Functions are the basic unit of computation, and composition is the pipe operator `|`. One-to-one functions matter wherever information must be recoverable: encryption must be invertible, and lossless compression must be injective. A hash function, by contrast, is deliberately *not* invertible.
