---
title: Equations & inequalities
summary: Solving and rearranging, simultaneous equations, inequalities and intervals.
visualiser: balance
quiz: true
---

## Solving linear equations

An equation is a balance: both sides have the same value. You can do anything to it, as long as you do the **same thing to both sides**. Doing the same to both sides keeps it balanced.

The aim is to get $x$ alone. Undo what has been done to $x$, in reverse order. To solve $3x + 5 = 20$:
1. Subtract $5$ from both sides: $3x = 15$.
2. Divide both sides by $3$: $x = 5$.

**Always check** by substituting back: $3(5) + 5 = 20$. ✓

<div class="example" markdown="1">
#### Solve $\dfrac{x + 4}{3} = 2x - 7$

1. Clear the fraction by multiplying both sides by $3$: $x + 4 = 6x - 21$.
2. Collect the $x$ terms on one side by subtracting $x$: $4 = 5x - 21$.
3. Add $21$: $25 = 5x$.
4. Divide by $5$: $x = 5$.
5. Check: the left side is $\frac{9}{3} = 3$ and the right side is $10 - 7 = 3$. ✓
</div>

## Rearranging formulas

A formula is an equation with several letters in it. **Making $t$ the subject** means solving for $t$ while treating every other letter as a known number. The steps are the same as before.

$$v = u + at \;\Rightarrow\; v - u = at \;\Rightarrow\; t = \frac{v - u}{a}\quad(a \ne 0).$$

The condition $a \ne 0$ isn't decoration: you divided by $a$.

## Simultaneous equations

Two equations in two unknowns usually pin down one solution: the point where two lines cross. There are two methods.

**Substitution.** Solve one equation for a variable, then put the result into the other.

**Elimination.** Scale the equations so that one variable has matching coefficients, then add or subtract to remove it.

<div class="example" markdown="1">
#### Solve $2x + 3y = 12$ and $x - y = 1$

1. **Substitution.** From the second equation, $x = y + 1$.
2. Put that into the first: $2(y + 1) + 3y = 12$, so $5y + 2 = 12$, which gives $y = 2$.
3. Then $x = y + 1 = 3$.
4. **Elimination** gets there too. Double the second equation: $2x - 2y = 2$.
5. Subtract it from the first: $5y = 10$, so $y = 2$.
6. Check: $2(3) + 3(2) = 12$ and $3 - 2 = 1$. ✓
</div>

If the lines are parallel there's no solution. If both equations describe the same line, there are infinitely many. Linear systems covers this properly, with matrices.

## Inequalities

An inequality such as $2x - 3 < 7$ is solved like an equation, with **one exception**: multiplying or dividing both sides by a **negative** number **flips** the sign.

$$-3x + 4 > 10 \;\Rightarrow\; -3x > 6 \;\Rightarrow\; x < -2.$$

To see why, take $2 < 5$. Multiply both sides by $-1$ and you get $-2 > -5$: negating the numbers reverses their order. Adding or subtracting never flips the sign, and neither does multiplying by a positive number.

**Intervals** write a solution set compactly. A square bracket means the endpoint is included; a round bracket means it isn't.

| Inequality | Interval | On the number line |
|---|---|---|
| $-2 \le x < 5$ | $[-2, 5)$ | filled dot at $-2$, open dot at $5$ |
| $x > 3$ | $(3, \infty)$ | open dot at $3$, shading to the right |
| $x \le 1$ | $(-\infty, 1]$ | filled dot at $1$, shading to the left |

$\infty$ is not a number, so it always gets a round bracket.

!!! warning "Common trap"
    Forgetting the flip. $-x < 4$ means $x > -4$, not $x < -4$. Check by testing a number: is $x = 0$ a solution? $-0 < 4$ is true, and $0 > -4$ agrees.

## Absolute-value inequalities

$|x - a|$ is the distance from $x$ to $a$ (see Powers, roots & absolute value). So:

$$|x - a| < r \iff a - r < x < a + r, \qquad |x - a| > r \iff x < a - r \ \text{ or } \ x > a + r.$$

So $|x - 3| < 2$ is the interval $(1, 5)$: everything within $2$ of $3$. This is exactly the form that the definition of a limit uses later on: "$|x - a| < \delta$" means $x$ is within $\delta$ of $a$.

<div class="example" markdown="1">
#### Solve $|2x - 1| \le 5$

1. The inside is within $5$ of $0$: $-5 \le 2x - 1 \le 5$.
2. Add $1$ to all three parts: $-4 \le 2x \le 6$.
3. Divide by $2$, which is positive, so nothing flips: $-2 \le x \le 3$.
4. As an interval: $[-2, 3]$.
</div>

!!! cs "Why CS cares"
    An `if` condition such as `lo <= x < hi` is an interval, $[\text{lo}, \text{hi})$. Half-open intervals are the convention for array slices and `range(lo, hi)`, because lengths subtract cleanly: $[a, b)$ and $[b, c)$ join without overlap. Simultaneous linear equations are the smallest case of the systems that graphics, optimisation and machine learning solve all the time. Tolerance checks such as `abs(x - target) < eps` are absolute-value inequalities.
