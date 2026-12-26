---
title: Powers, roots & absolute value
summary: Negative and fractional exponents, surds, and |x| as distance.
visualiser: powers
quiz: true
---

## Powers

For a whole number $n \ge 1$, $a^n$ means $n$ copies of $a$ multiplied together: $2^5 = 2\cdot2\cdot2\cdot2\cdot2 = 32$. Here $a$ is the **base** and $n$ is the **exponent**, also called the index or power.

Three laws follow from counting the copies:

$$a^m a^n = a^{m+n}, \qquad \frac{a^m}{a^n} = a^{m-n}, \qquad (a^m)^n = a^{mn}.$$

There are also two rules for products and quotients: $(ab)^n = a^n b^n$ and $\left(\frac ab\right)^n = \frac{a^n}{b^n}$.

## Zero and negative exponents

Keep the laws working, and the meaning of other exponents is forced. Each step down in the exponent divides by $a$:

$$2^3 = 8,\quad 2^2 = 4,\quad 2^1 = 2,\quad 2^0 = 1,\quad 2^{-1} = \tfrac12,\quad 2^{-2} = \tfrac14.$$

So for $a \ne 0$,

$$a^0 = 1, \qquad a^{-n} = \frac{1}{a^n}.$$

A negative exponent means "one over". It does **not** make the answer negative: $2^{-3} = \frac18$, not $-8$. In the interactive, slide $n$ below zero and watch the point move towards $0$ without ever reaching it.

## Roots and fractional exponents

The **square root** $\sqrt a$, for $a \ge 0$, is the number $\ge 0$ whose square is $a$. More generally, $\sqrt[n]a$ is the number whose $n$-th power is $a$, taking the one that is $\ge 0$ when $n$ is even. So $\sqrt[4]{16} = 2$ (not $-2$), and $\sqrt[3]{-8} = -2$. Odd roots of negative numbers are fine; even roots of negative numbers are not real numbers.

The law $(a^m)^n = a^{mn}$ tells you what a fractional exponent must mean: $(a^{1/n})^n = a^1 = a$. So $a^{1/n}$ is the $n$-th root of $a$, and

$$a^{1/n} = \sqrt[n]a, \qquad a^{m/n} = \left(\sqrt[n]a\right)^m = \sqrt[n]{a^m} \qquad (a > 0).$$

Take the root first to keep the numbers small: $8^{2/3} = (\sqrt[3]8)^2 = 2^2 = 4$.

<div class="example" markdown="1">
#### Evaluate $16^{-3/4}$

1. The minus sign means "one over": $16^{-3/4} = \dfrac{1}{16^{3/4}}$.
2. The $\tfrac14$ means the 4th root: $\sqrt[4]{16} = 2$.
3. The $3$ means cube it: $2^3 = 8$.
4. So $16^{-3/4} = \tfrac18$.
</div>

## Surds

A **surd** is a root that is irrational (it can't be written as a fraction), such as $\sqrt2$ or $\sqrt{12}$. $\sqrt9 = 3$ and $\sqrt{\tfrac14} = \tfrac12$ are not surds. Surds follow two rules, valid for $a, b \ge 0$:

$$\sqrt{ab} = \sqrt a\,\sqrt b, \qquad \sqrt{\frac ab} = \frac{\sqrt a}{\sqrt b}\ (b > 0).$$

**To simplify a surd,** pull out the largest square factor: $\sqrt{72} = \sqrt{36\cdot 2} = 6\sqrt2$.

**To rationalise a denominator,** multiply the top and bottom by a surd that clears the root from the bottom:

$$\frac{6}{\sqrt3} = \frac{6\sqrt3}{3} = 2\sqrt3, \qquad \frac{1}{3 + \sqrt2} = \frac{3 - \sqrt2}{(3+\sqrt2)(3-\sqrt2)} = \frac{3-\sqrt2}{9 - 2} = \frac{3 - \sqrt2}{7}.$$

The second example uses the difference of two squares, $(a+b)(a-b) = a^2 - b^2$, from Algebraic manipulation.

!!! warning "Common trap"
    $\sqrt{a + b} \ne \sqrt a + \sqrt b$. For example, $\sqrt{9 + 16} = 5$ but $\sqrt9 + \sqrt{16} = 7$. Roots split over $\times$ and $\div$, never over $+$. The same goes for powers: $(a + b)^2 \ne a^2 + b^2$.

## Absolute value

The **absolute value** $|x|$ is the distance from $x$ to $0$ on the number line, so it is never negative:

$$|x| = \begin{cases} x & x \ge 0 \\ -x & x < 0 \end{cases} \qquad\text{for example } |{-7}| = 7,\ |3| = 3.$$

Equivalently, $|x| = \max(x, -x) = \sqrt{x^2}$. That last form is a reminder that $\sqrt{x^2}$ is $|x|$, not $x$.

More usefully, $|x - a|$ is the **distance between $x$ and $a$**. So $|x - 3| = 2$ means "$x$ is $2$ away from $3$", which gives $x = 1$ or $x = 5$. Switch to **Absolute value** in the interactive and drag the points to see it.

Absolute value has three rules:
- **Products:** $|ab| = |a|\,|b|$.
- **Quotients:** $\left|\frac ab\right| = \frac{|a|}{|b|}$.
- **The triangle inequality:** $|a + b| \le |a| + |b|$. A detour can't be shorter than the direct route.

<div class="example" markdown="1">
#### Solve $|2x + 1| = 7$

1. The inside is $7$ away from $0$, so $2x + 1 = 7$ or $2x + 1 = -7$.
2. The first gives $2x = 6$, so $x = 3$.
3. The second gives $2x = -8$, so $x = -4$.
4. Check: $|2(3)+1| = 7$ and $|2(-4)+1| = |-7| = 7$.
</div>

!!! cs "Why CS cares"
    Powers of $2$ are everywhere. A $k$-bit field has $2^k$ values, $2^{10} = 1024 \approx 10^3$ (which is why 1024 bytes, a kibibyte or KiB, is close to a kilobyte), and $2^{-k}$ is the precision of $k$ binary fraction bits. Negative exponents appear in floating point: a float stores $m\times2^{e}$, and $e$ is often negative. Absolute value is how numerical code compares floats: test `abs(a - b) < 1e-9`, never `a == b`.
