---
title: Coordinates & straight lines
summary: Gradient, y = mx + c, distance, midpoint and where two lines meet.
visualiser: lines
quiz: true
---

## The coordinate plane

A point in the plane is a pair $(x, y)$. $x$ is how far it is across from the origin $(0, 0)$, and $y$ is how far up. The two axes cut the plane into four quadrants; in the bottom-left one, both coordinates are negative.

## Gradient

The **gradient**, or slope, of the line through $(x_1, y_1)$ and $(x_2, y_2)$ is **rise over run**:

$$m = \frac{y_2 - y_1}{x_2 - x_1} \qquad (x_1 \ne x_2).$$

- **$m > 0$:** the line goes up from left to right.
- **$m < 0$:** it goes down.
- **$m = 0$:** it's horizontal.
- **A vertical line** has no gradient. The run is $0$, and you can't divide by it.

In the interactive, drag the two points and watch the rise-and-run triangle. The gradient doesn't depend on which two points of the line you choose. That is what makes it a straight line.

## Equations of a line

A non-vertical line with gradient $m$ that crosses the $y$-axis at $c$ has equation

$$y = mx + c.$$

$c$ is the **$y$-intercept**: the value of $y$ when $x = 0$. If you know a point $(x_1, y_1)$ on the line instead of the intercept, use the **point–slope form**:

$$y - y_1 = m(x - x_1).$$

A vertical line has the equation $x = k$.

<div class="example" markdown="1">
#### Find the line through $(1, 2)$ and $(4, 11)$

1. Gradient: $m = \frac{11 - 2}{4 - 1} = \frac93 = 3$.
2. Point–slope form, using $(1, 2)$: $y - 2 = 3(x - 1)$.
3. Rearrange: $y = 3x - 3 + 2 = 3x - 1$.
4. Check with the other point: $3(4) - 1 = 11$. ✓
</div>

## Parallel and perpendicular lines

**Parallel** lines have the same gradient. **Perpendicular** lines (at right angles) have gradients that multiply to $-1$:

$$m_1 = m_2 \quad\text{(parallel)}, \qquad m_1 m_2 = -1 \;\iff\; m_2 = -\frac1{m_1} \quad\text{(perpendicular)}.$$

The perpendicular rule applies when neither line is vertical (so neither is horizontal either: a horizontal line, $m = 0$, is perpendicular to a vertical one, which has no gradient). For example, the line perpendicular to $y = 2x + 5$ has gradient $-\frac12$. Turn on **Perpendicular** in the interactive to see the right angle.

## Distance and midpoint

The distance between two points comes from **Pythagoras' theorem**, $a^2 + b^2 = c^2$ for a right-angled triangle with hypotenuse $c$. The run and the rise are the two shorter sides:

$$d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}.$$

The **midpoint** averages the coordinates:

$$M = \left(\frac{x_1 + x_2}{2},\ \frac{y_1 + y_2}{2}\right).$$

For $(1, 2)$ and $(4, 6)$: $d = \sqrt{3^2 + 4^2} = 5$ and $M = (2.5, 4)$.

## Where two lines meet

Two lines meet where both equations hold at once. That's a pair of simultaneous equations (see Equations & inequalities). When both are in the form $y = \dots$, set them equal to each other:

<div class="example" markdown="1">
#### Where do $y = 2x + 1$ and $y = -x + 7$ meet?

1. At the meeting point the $y$ values agree: $2x + 1 = -x + 7$.
2. So $3x = 6$, which gives $x = 2$.
3. Then $y = 2(2) + 1 = 5$, so the lines meet at $(2, 5)$.
4. Check in the other line: $-2 + 7 = 5$. ✓
</div>

Lines with equal gradients never meet, unless they're the same line.

!!! cs "Why CS cares"
    A screen is a coordinate plane, though the $y$-axis usually points *down*. Drawing a line pixel by pixel uses the gradient: Bresenham's algorithm steps along it using only integer arithmetic. Linear interpolation, `a + t*(b - a)`, is the point–slope form in disguise. It's used in animation, colour blending and resampling. Linear regression fits the best line $y = mx + c$ through data, and the $m$ it finds is the gradient.
