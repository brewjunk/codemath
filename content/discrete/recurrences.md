---
title: Recurrence relations
summary: Linear recurrences, recursion trees and the master theorem.
visualiser: rectree
quiz: true
---

## Recurrences

A **recurrence** defines a sequence in terms of earlier terms, plus initial conditions. They arise naturally from recursive algorithms: merge sort's running time satisfies $T(n) = 2T(n/2) + n$, because it makes two recursive calls on halves and then does a linear-time merge.

## Unrolling

For simple recurrences, substitute repeatedly and look for the pattern:

$$a_n = a_{n-1} + c \;\Rightarrow\; a_n = a_0 + cn, \qquad a_n = r\,a_{n-1} \;\Rightarrow\; a_n = r^na_0.$$

<div class="example" markdown="1">
#### Tower of Hanoi

1. Moving $n$ discs means: move $n - 1$ off the top, move the biggest disc, then move the $n - 1$ back on. So $H_n = 2H_{n-1} + 1$, with $H_0 = 0$.
2. Add 1 to both sides: $H_n + 1 = 2(H_{n-1} + 1)$. So $H_n + 1$ doubles each step.
3. Therefore $H_n = 2^n - 1$. Check: $H_3 = 7$.
4. Prove it rigorously by induction.
</div>

## Linear recurrences with constant coefficients

For $a_n = c_1a_{n-1} + c_2a_{n-2}$, guess $a_n = r^n$. This gives the **characteristic equation**

$$r^2 = c_1r + c_2.$$

| Roots | General solution |
|---|---|
| distinct $r_1, r_2$ | $a_n = Ar_1^n + Br_2^n$ |
| repeated $r$ | $a_n = (A + Bn)\,r^n$ |

Then use $a_0$ and $a_1$ to find $A$ and $B$. This is the discrete twin of second-order ODEs. Try the presets in *Linear recurrence* mode.

<div class="example" markdown="1">
#### $a_n = 5a_{n-1} - 6a_{n-2}$ with $a_0 = 1$, $a_1 = 4$

1. The characteristic equation $r^2 - 5r + 6 = 0$ has roots $r = 2, 3$.
2. So $a_n = A\cdot2^n + B\cdot3^n$.
3. $a_0 = A + B = 1$ and $a_1 = 2A + 3B = 4$, giving $B = 2$ and $A = -1$.
4. $a_n = 2\cdot3^n - 2^n$. Check: $a_2 = 18 - 4 = 14 = 5\cdot4 - 6\cdot1$. ✓
</div>

## Divide and conquer: the master theorem

For $T(n) = a\,T(n/b) + \Theta(n^d)$, with $a \ge 1$ and $b > 1$, draw the **recursion tree**. Level $i$ has $a^i$ subproblems of size $n/b^i$, so it costs $n^d\left(\frac{a}{b^d}\right)^i$ in total. That's a geometric series, and the case depends on its ratio:

| Case | Condition | $T(n)$ | Where the work is |
|---|---|---|---|
| 1 | $d < \log_b a$ | $\Theta(n^{\log_b a})$ | the leaves |
| 2 | $d = \log_b a$ | $\Theta(n^d\log n)$ | spread evenly over the levels |
| 3 | $d > \log_b a$ | $\Theta(n^d)$ | the root |

!!! idea "Key idea"
    Compare the work at the root, $n^d$, with the number of leaves, $n^{\log_b a}$. Whichever is bigger wins; if they tie, you pay for every one of the $\log n$ levels.

| Algorithm | Recurrence | Result |
|---|---|---|
| Binary search | $T(n/2) + 1$ | $\Theta(\log n)$ |
| Merge sort | $2T(n/2) + n$ | $\Theta(n\log n)$ |
| Karatsuba multiplication | $3T(n/2) + n$ | $\Theta(n^{1.585})$ |
| Strassen matrix multiplication | $7T(n/2) + n^2$ | $\Theta(n^{2.807})$ |

!!! warning "Common trap"
    The master theorem needs subproblems of **equal size** $n/b$. It doesn't apply to $T(n) = T(n-1) + n$ (which is $\Theta(n^2)$, by unrolling) or to uneven splits like $T(n/3) + T(2n/3) + n$. For those, draw the recursion tree directly, or use the Akra–Bazzi theorem.

!!! cs "Why CS cares"
    Every recursive algorithm's running time is a recurrence. The master theorem explains why Karatsuba beats schoolbook multiplication: it replaces 4 half-size multiplications with 3. Linear recurrences describe dynamic-programming tables, counting problems and some pseudo-random generators.
