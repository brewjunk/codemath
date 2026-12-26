---
title: Applications of integrals
summary: 'Area between curves, average value and volumes of revolution.'
visualiser: between
quiz: true
---

## Area between two curves

An [integral](/calculus/integrals) adds up thin strips. For the region between two curves, each strip at $x$ has height (top curve) $-$ (bottom curve), so if $f(x) \ge g(x)$ on $[a, b]$,

$$\text{Area} = \int_a^b \big(f(x) - g(x)\big)\,dx.$$

The steps are always the same:

1. Find where the curves cross by solving $f(x) = g(x)$. Often those crossings are the limits $a$ and $b$.
2. Work out which curve is on top in each interval. Test one point.
3. Integrate top minus bottom over each interval and add. Where the curves swap, split the integral.

Drag the curves in the interactive: the region and the area update, and the red strip shows the height $f - g$ being integrated.

<div class="example" markdown="1">
#### The region between $y = x^2$ and $y = x + 2$

1. Crossings: $x^2 = x + 2 \Rightarrow x^2 - x - 2 = (x - 2)(x + 1) = 0$, so $x = -1$ and $x = 2$.
2. Test $x = 0$: the line gives $2$ and the parabola $0$, so the line is on top.
3. $\displaystyle\int_{-1}^{2}\big(x + 2 - x^2\big)\,dx = \Big[\tfrac{x^2}{2} + 2x - \tfrac{x^3}{3}\Big]_{-1}^{2} = \big(2 + 4 - \tfrac83\big) - \big(\tfrac12 - 2 + \tfrac13\big) = \tfrac{10}{3} + \tfrac76 = \tfrac92.$
</div>

!!! warning "Common trap"
    $\int_a^b (f - g)\,dx$ is a *signed* area: if the curves cross inside $[a, b]$, the parts cancel. For the true area, split at every crossing, or integrate $\lvert f - g\rvert$. The same goes for a single curve: $\int_0^{2\pi}\sin x\,dx = 0$, but the area between $\sin$ and the axis is $4$.

## Average value

The **average value** of $f$ on $[a, b]$ is

$$\bar f = \frac{1}{b - a}\int_a^b f(x)\,dx.$$

It's the height of the rectangle on $[a, b]$ with the same area as the region under $f$. It's the continuous version of "add up and divide by how many". The **mean value theorem for integrals** says that a continuous $f$ actually takes its average value somewhere: $f(c) = \bar f$ for some $c$ in $[a, b]$.

<div class="example" markdown="1">
#### Average of $x^2$ on $[0, 3]$

1. $\int_0^3 x^2\,dx = \tfrac{27}{3} = 9$.
2. $\bar f = \tfrac{9}{3 - 0} = 3$.
3. $f(c) = c^2 = 3$ gives $c = \sqrt3 \approx 1.73$. It isn't the midpoint $1.5$, because $x^2$ grows faster towards the right.
</div>

The same formula appears in [probability](/probability/continuous-random-variables): the expected value of a uniform random variable on $[a, b]$ is exactly this average.

## Volumes of revolution

Spin the region under $y = f(x)$, $a \le x \le b$, around the $x$-axis. A thin slice at $x$ is a disc of radius $f(x)$ and thickness $dx$, with volume $\pi f(x)^2\,dx$. Adding the discs gives the **disc method**:

$$V = \pi\int_a^b f(x)^2\,dx.$$

<div class="example" markdown="1">
#### The volume of a cone

1. Rotate $y = \tfrac{r}{h}x$ for $0 \le x \le h$: it sweeps out a cone of radius $r$ and height $h$.
2. $V = \pi\int_0^h \tfrac{r^2}{h^2}x^2\,dx = \pi\tfrac{r^2}{h^2}\cdot\tfrac{h^3}{3} = \tfrac13\pi r^2h$.
3. Rotating $y = \sqrt{R^2 - x^2}$ on $[-R, R]$ the same way gives $\pi\int_{-R}^{R}(R^2 - x^2)\,dx = \tfrac43\pi R^3$, a sphere.
</div>

!!! idea "Key idea"
    Every application here follows one pattern: slice the quantity into thin pieces, find the size of one piece in terms of $x$ (a strip $(f - g)\,dx$, a disc $\pi f^2\,dx$), and integrate. Work, mass, probability and arc length (see [Parametric & polar curves](/calculus/parametric-polar)) all come from the same recipe.

!!! cs "Why CS cares"
    Average values are what profilers and monitoring report: mean CPU load over an interval, or the average signal power in audio. Areas between curves measure gaps between models, such as the area under a ROC curve (AUC) for a classifier. Volumes of revolution are how 3-D graphics tools build lathed objects, and slicing-and-summing is exactly what Monte Carlo and numerical integration automate.
