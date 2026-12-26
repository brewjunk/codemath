---
title: Root finding
summary: 'Bisection, Newton and secant, and how fast each converges.'
visualiser: rootfind
quiz: true
---

## The problem

Most equations, such as $\cos x = x$ or $x^5 - x - 1 = 0$, have no formula for their solution. Root finding computes $x^*$ with $f(x^*) = 0$ to any accuracy you want, by **iteration**: start with a guess and improve it, step by step.

What matters is **how fast** the error $e_n = x_n - x^*$ shrinks. A method has **order** $p$ if

$$|e_{n+1}| \approx C\,|e_n|^p.$$

With $p = 1$ (**linear**, which needs $C < 1$) you gain a fixed number of digits per step. With $p = 2$ (**quadratic**) the number of correct digits **doubles** each step. The interactive plots $\log|e_n|$ for three methods: a straight line means linear, and a curve that bends downwards means faster.

## Bisection

If $f$ is continuous and $f(a)$, $f(b)$ have opposite signs, the **intermediate value theorem** guarantees a root in $[a, b]$. Bisection keeps halving the bracket:

1. Let $c = \frac{a + b}{2}$.
2. If $f(a)$ and $f(c)$ have opposite signs, the root is in $[a, c]$; otherwise it's in $[c, b]$.
3. Repeat.

After $n$ steps the bracket has width $(b - a)/2^n$. So to get within a tolerance $\tau$ you need

$$n \ge \log_2\frac{b - a}{\tau}$$

steps. It's linear convergence with $C = \frac12$: **one bit per step**, about $3.3$ steps per decimal digit. It's slow, but it **can't fail**, provided you start with a sign change.

<div class="example" markdown="1">
#### How many bisection steps?

1. $f(x) = x^2 - 2$ on $[1, 2]$: $f(1) = -1 < 0 < 2 = f(2)$, so there's a root ($\sqrt2$) in between.
2. To get the bracket width down to $10^{-6}$, you need $2^n \ge 10^6$, so $n \ge \log_2 10^6 \approx 19.93$: $20$ steps.
3. The first steps: $c = 1.5$ ($f > 0$, so keep $[1, 1.5]$), $c = 1.25$ ($f < 0$, keep $[1.25, 1.5]$), $c = 1.375$ ($f < 0$, keep $[1.375, 1.5]$).
</div>

## Newton's method

Replace $f$ by its **tangent line** at $x_n$, and jump to where the tangent crosses zero:

$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}.$$

Near a **simple** root (where $f'(x^*) \ne 0$), Newton converges **quadratically**:

$$e_{n+1} \approx \frac{f''(x^*)}{2f'(x^*)}\,e_n^2.$$

This follows from Taylor's theorem: the tangent's error is the quadratic term.

<div class="example" markdown="1">
#### $\sqrt2$ by Newton

1. $f(x) = x^2 - 2$ and $f'(x) = 2x$, so $x_{n+1} = x_n - \frac{x_n^2 - 2}{2x_n} = \frac12\left(x_n + \frac{2}{x_n}\right)$. This is often called the Babylonian (or Heron's) method: Babylonian tablets from about 1800 BC give $\sqrt2$ this accurately, and Heron described the iteration in the 1st century AD.
2. Start from $x_0 = 2$: $x_1 = 1.5$, $x_2 = 1.41\underline{6}67$, $x_3 = 1.41421\underline{5}69$, $x_4 = 1.41421356237\underline{4}69$.
3. The correct digits go $1, 3, 6, 12$: they double each step. One more step reaches full double precision.
</div>

**When Newton fails:**
- $f'(x_n) = 0$: a horizontal tangent sends the next guess to infinity.
- Starting too far away, it can diverge or cycle. For $f(x) = x^3 - 2x + 2$ from $x_0 = 0$ it bounces between $0$ and $1$ for ever.
- At a **multiple root** $f'(x^*) = 0$ too, and convergence drops to **linear**. The interactive's $(x-1)^2(x+1)$ shows the error only halving each step.

So in practice, combine it with bisection: take Newton steps while they stay inside a bracket, and bisect otherwise.

## The secant method

If $f'$ is unavailable or expensive, replace the tangent with the line through the **last two** points:

$$x_{n+1} = x_n - f(x_n)\,\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}.$$

It has order $p = \varphi = \frac{1 + \sqrt5}{2} \approx 1.618$ (the golden ratio). That's slower per step than Newton, but each step needs only **one** new evaluation of $f$ and none of $f'$. So per function evaluation it often wins.

## Fixed-point iteration

Rewrite $f(x) = 0$ as $x = g(x)$ and iterate $x_{n+1} = g(x_n)$. Near the fixed point, $e_{n+1} \approx g'(x^*)\,e_n$, so the iteration **converges if $|g'(x^*)| < 1$**, linearly, with rate $|g'(x^*)|$. For example, $x_{n+1} = \cos x_n$ converges to $0.739085\ldots$ with rate $|\sin 0.739| \approx 0.67$. Newton's method *is* a fixed-point iteration, with $g(x) = x - f(x)/f'(x)$; at a simple root $g'(x^*) = 0$, which is why it's faster than linear.

!!! warning "Common trap"
    A small $|f(x_n)|$ doesn't mean $x_n$ is close to the root: if $f$ is very flat, $f(x)$ can be tiny far from $x^*$. Also, in floating point you can't expect $|f(x_n)|$ to fall below about $\varepsilon \times$ the size of the terms in $f$. Stop when the steps $|x_{n+1} - x_n|$ are small (relative to $|x_n|$), when the bracket is narrow enough, or after a maximum number of iterations, and never loop on `f(x) == 0`.

!!! cs "Why CS cares"
    Hardware and libraries compute $\sqrt{x}$ and $1/x$ with a few Newton steps from a table lookup; the famous "fast inverse square root" is one Newton step from a clever first guess. Newton's method on the gradient is the basis of second-order **optimisation**. Ray tracers find ray–surface intersections by root finding, and `scipy.optimize.brentq` (Brent's method: bisection, secant and inverse quadratic interpolation combined) is the safe default for one-dimensional problems. Binary search *is* bisection on a monotone function.
