---
title: Applications of derivatives
summary: Optimisation, curve sketching, L'Hôpital's rule and Newton's method.
visualiser: optimise
quiz: true
---

## What the derivatives tell you

The first and second derivatives describe the shape of a graph completely:

| Sign | Meaning |
|---|---|
| $f'(x) > 0$ | increasing |
| $f'(x) < 0$ | decreasing |
| $f'(x) = 0$ | **stationary** point: a possible max or min (a point where $f'$ doesn't exist is also **critical**) |
| $f''(x) > 0$ | concave up (holds water) ∪ |
| $f''(x) < 0$ | concave down ∩ |
| $f''$ changes sign | **inflection point** |

In *Curve sketching* mode, the amber dashed curve is $f'$. Notice it crosses zero exactly where $f$ has a peak or a valley. Turn on $f''$ to see the concavity shaded.

!!! idea "Key idea"
    **Second-derivative test.** At a stationary point $c$: if $f''(c) > 0$ it's a local **min**; if $f''(c) < 0$ it's a local **max**; if $f''(c) = 0$ the test is inconclusive (try $x^3$ and $x^4$ at $0$), so check the sign of $f'$ on either side instead.

## The mean value theorem

Drive $100$ km in one hour and at some instant the speedometer read exactly $100$ km/h. That's the **mean value theorem** (MVT):

If $f$ is continuous on $[a, b]$ and differentiable on $(a, b)$, there is some $c$ with $a < c < b$ and

$$f'(c) = \frac{f(b) - f(a)}{b - a}.$$

Geometrically, somewhere the tangent is parallel to the secant joining the endpoints. The special case $f(a) = f(b)$, where the tangent is horizontal, is **Rolle's theorem**. In the [Derivatives](/calculus/derivatives) interactive, turn on *Mean value point c*: the green tangents are parallel to the blue secant. Try $|x|$ across $0$: the theorem's hypothesis fails, and so does its conclusion.

The MVT is the workhorse behind facts that look obvious but need proof:

- If $f' = 0$ on an interval, $f$ is constant there. (So two antiderivatives differ by a constant: the $+C$.)
- If $f' > 0$ on an interval, $f$ is increasing there.
- If $|f'| \le M$, then $|f(x) - f(y)| \le M|x - y|$. Errors can't grow faster than $M$ times the input change.

<div class="example" markdown="1">
#### Using the mean value theorem

1. For $f(x) = x^2$ on $[1, 3]$, the secant slope: $\dfrac{f(3) - f(1)}{3 - 1} = \dfrac{9 - 1}{2} = 4$.
2. Solve $f'(c) = 2c = 4$ to find the promised point: $c = 2$, which is in $(1, 3)$. ✓
3. Bound: $\sin$ has $|\sin'| = |\cos| \le 1$, so $|\sin x - \sin y| \le |x - y|$ for all $x, y$. That one line comes straight from the MVT.
</div>

## Optimisation

To find the largest or smallest value of a quantity:

1. Write the quantity as a function of **one** variable, using any constraint to eliminate the others.
2. Find the critical points, where $f'(x) = 0$ or $f'$ does not exist.
3. Check the critical points **and the endpoints** of the allowed interval. For $f$ continuous on a closed interval, the global max or min is at one of these (the extreme value theorem).

<div class="example" markdown="1">
#### The biggest open box

1. Cut squares of side $x$ from the corners of a $12 \times 8$ sheet and fold up the sides. Then $V(x) = x(12 - 2x)(8 - 2x)$ for $0 < x < 4$.
2. Expand: $V = 4x^3 - 40x^2 + 96x$, so $V'(x) = 12x^2 - 80x + 96$.
3. $V' = 0$ when $3x^2 - 20x + 24 = 0$, so $x = \frac{20 \pm \sqrt{112}}{6}$. Only $x \approx 1.569$ lies in $(0, 4)$.
4. $V''(1.569) = 24(1.569) - 80 < 0$, so it's a maximum: $V \approx 67.6$. Try it in *Optimisation* mode.
</div>

## L'Hôpital's rule

If $\lim \frac{f(x)}{g(x)}$ has the indeterminate form $\frac00$ or $\frac\infty\infty$, then

$$\lim_{x\to a}\frac{f(x)}{g(x)} = \lim_{x\to a}\frac{f'(x)}{g'(x)}$$

provided $f$ and $g$ are differentiable near $a$ with $g'(x) \ne 0$ there, and the right-hand side exists (or is $\pm\infty$). Differentiate the top and the bottom **separately**. This is not the quotient rule.

<div class="example" markdown="1">
#### Which grows faster?

1. $\lim_{x\to\infty} \frac{\ln x}{x}$ has the form $\frac\infty\infty$.
2. L'Hôpital: $\lim \frac{1/x}{1} = 0$.
3. So $\ln x$ grows more slowly than $x$. Applying the rule repeatedly shows $\frac{x^k}{e^{cx}} \to 0$ and $\frac{\ln x}{x^k} \to 0$ for every $k > 0$ and $c > 0$.
4. Since $2^n = e^{n\ln 2}$, this proves the hierarchy $\log n \ll n^k \ll 2^n$ used in algorithm analysis. Here $f \ll g$ means $f(n)/g(n) \to 0$; see Asymptotic notation.
</div>

## Newton's method

To solve $f(x) = 0$, start with a guess $x_0$ and follow the tangent line down to the axis:

$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}.$$

Near a simple root it converges **quadratically**: the number of correct digits roughly doubles each step. In *Newton's method* mode, drag $x_0$ and press *Next iteration*.

<div class="example" markdown="1">
#### Compute $\sqrt2$ with Newton's method

1. $\sqrt2$ is the positive root of $f(x) = x^2 - 2$, and $f'(x) = 2x$. The update is $x_{n+1} = x_n - \dfrac{x_n^2 - 2}{2x_n}$.
2. Start at $x_0 = 1$: $x_1 = 1 - \dfrac{-1}{2} = 1.5$.
3. $x_2 = 1.5 - \dfrac{0.25}{3} = \dfrac{17}{12} \approx 1.41667$.
4. $x_3 = \dfrac{577}{408} \approx 1.4142157$. The true value is $1.4142136\ldots$, so the correct digits went from 1 to 3 to 6: they roughly double each step.
</div>

!!! warning "Common trap"
    Newton's method can fail. It divides by zero at a stationary point ($f'(x_n) = 0$), it can jump to a different root, and for $x e^{-x}$ starting at $x_0 > 1$ it runs off to infinity. A good starting guess matters.

!!! cs "Why CS cares"
    Optimisation is the core of machine learning: training a model means minimising a loss function. Newton's method is how hardware and libraries compute $\sqrt x$ and $1/x$ (including the famous "fast inverse square root"), and it underlies many numerical solvers. L'Hôpital's rule settles which of two growth rates wins, the basis of big-O comparisons.
