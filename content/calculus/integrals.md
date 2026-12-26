---
title: Integrals
summary: Area under a curve as a limit of sums, and the Fundamental Theorem.
visualiser: riemann
quiz: true
---

## Area as a limit of sums

How do you find the area under a curve? Chop the interval $[a, b]$ into $n$ strips of width $\Delta x = \frac{b-a}{n}$, approximate each strip by a rectangle, and add them up:

$$\sum_{k=1}^{n} f(x_k^*)\,\Delta x.$$

This is a **Riemann sum**. The sample point $x_k^*$ can be the left end, the right end or the midpoint of each strip. Press **Let n → ∞** in the interactive: as the strips get thinner the error shrinks towards zero, whichever rule you use.

!!! idea "Definition"
    The **definite integral** is the limit of Riemann sums:
    $$\int_a^b f(x)\,dx = \lim_{n\to\infty}\sum_{k=1}^{n} f(x_k^*)\,\Delta x.$$
    The $\int$ is a stretched S for *sum*, and $dx$ is the infinitely thin $\Delta x$.

## Signed area

Rectangles below the axis have negative height, so they count **negatively**. Pick $x^3 - 3x$ in the interactive: the red strips subtract from the total. That's why $\int_{-1}^{1} x^3\,dx = 0$ even though the curve encloses real area. For total geometric area, integrate $|f|$ instead.

Useful properties follow straight from the sum definition:

$$\int_a^b (f + g) = \int_a^b f + \int_a^b g, \qquad \int_a^b cf = c\int_a^b f, \qquad \int_a^b f = \int_a^c f + \int_c^b f.$$

## The Fundamental Theorem of Calculus

Limits of sums are painful to compute directly. The Fundamental Theorem links integrals to derivatives and turns the calculation into algebra.

**Part 1.** If $f$ is continuous on $[a, b]$, define the *area function* $A(x) = \int_a^x f(t)\,dt$. Then

$$A'(x) = f(x).$$

Toggle the amber area function in the interactive. Where $f$ is positive, $A$ rises; where $f$ is negative, $A$ falls; where $f$ crosses zero, $A$ has a peak or valley. The *rate* at which area accumulates is the height of the curve.

<div class="example" markdown="1">
#### Differentiate $G(x) = \int_0^{x^2} \cos t\,dt$

1. $G$ is the area function $A(u) = \int_0^u \cos t\,dt$, evaluated at $u = x^2$.
2. Part 1 gives $A'(u) = \cos u$, so the chain rule gives $G'(x) = A'(x^2)\cdot\dfrac{d}{dx}x^2 = 2x\cos(x^2)$.
3. Check with Part 2: $G(x) = \sin(x^2) - \sin 0 = \sin(x^2)$, whose derivative is $2x\cos(x^2)$. ✓
</div>

**Part 2.** If $f$ is continuous on $[a, b]$ and $F$ is any antiderivative of $f$ (so $F' = f$), then

$$\int_a^b f(x)\,dx = F(b) - F(a) = \Big[F(x)\Big]_a^b.$$

<div class="example" markdown="1">
#### Check the interactive's first example

1. We want $\int_0^2 x^2\,dx$. An antiderivative of $x^2$ is $F(x) = \frac{x^3}{3}$, since $F'(x) = x^2$.
2. Apply Part 2: $$\int_0^2 x^2\,dx = \frac{2^3}{3} - \frac{0^3}{3} = \frac83 \approx 2.6667.$$
3. Compare with the readout: with $n = 6$ left rectangles the sum is $\tfrac{55}{27} \approx 2.04$, an underestimate because $x^2$ is increasing.
4. Switch to **Midpoint**: the error drops dramatically. Midpoint and trapezoid errors shrink like $1/n^2$, while left and right errors shrink like $1/n$.
</div>

## Antiderivatives to know

| $f(x)$ | $\int f(x)\,dx$ |
|---|---|
| $x^n \;(n \ne -1)$ | $\dfrac{x^{n+1}}{n+1} + C$ |
| $\dfrac1x$ | $\ln\lvert x\rvert + C$ |
| $e^{x}$ | $e^{x} + C$ |
| $\sin x$ | $-\cos x + C$ |
| $\cos x$ | $\sin x + C$ |

The $+\,C$ matters for indefinite integrals: every function has a whole family of antiderivatives, all differing by a constant. For definite integrals the constant cancels in $F(b) - F(a)$.

!!! warning "Common trap"
    Not every function has an antiderivative you can write with elementary functions. $e^{-x^2}$ (the bell curve, the fourth example in the interactive) is the classic case. Its integral is still perfectly well defined, and the readout computes it numerically.

!!! cs "Why CS cares"
    Numerical integration is the Riemann-sum idea, refined: trapezoid, Simpson's rule and Monte Carlo methods all estimate integrals by adding up samples. Probability is built on integrals (areas under density curves), and physics engines integrate velocity to update positions every frame. For areas between curves, averages and volumes, see [Applications of integrals](/calculus/applications-integrals).
