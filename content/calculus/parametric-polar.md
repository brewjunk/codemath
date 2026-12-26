---
title: Parametric & polar curves
summary: 'Curves traced over time, their slopes and arc length, and polar graphs.'
visualiser: paramcurve
quiz: true
---

## Curves traced over time

A **parametric curve** gives both coordinates as functions of a parameter, usually thought of as time:

$$\big(x(t),\ y(t)\big), \qquad a \le t \le b.$$

This describes curves that aren't graphs of a function, like a circle or a loop, and it records *how* the curve is traced: where the point is at each moment, and how fast it moves. For example, $(\cos t, \sin t)$ for $0 \le t \le 2\pi$ runs once anticlockwise round the unit circle, since $x^2 + y^2 = 1$. And $(2\cos t, \sin t)$ traces the ellipse $\tfrac{x^2}{4} + y^2 = 1$.

The **velocity** is the vector of derivatives, $\mathbf v(t) = \big(\dot x(t), \dot y(t)\big)$ (a dot means $d/dt$). It is tangent to the curve, and its length $\sqrt{\dot x^2 + \dot y^2}$ is the **speed**. Press *Play* in the interactive to watch the red velocity vector.

## Slopes

By the [chain rule](/calculus/derivatives), $\frac{dy}{dt} = \frac{dy}{dx}\cdot\frac{dx}{dt}$, so wherever $\dot x \ne 0$,

$$\frac{dy}{dx} = \frac{\dot y}{\dot x}.$$

The tangent is **horizontal** where $\dot y = 0$ (and $\dot x \ne 0$), and **vertical** where $\dot x = 0$ (and $\dot y \ne 0$). Where both are $0$ the point momentarily stops, and the curve may have a sharp **cusp**.

<div class="example" markdown="1">
#### The cycloid $(t - \sin t,\ 1 - \cos t)$

This is the path of a point on the rim of a rolling wheel of radius $1$.

1. $\dot x = 1 - \cos t$ and $\dot y = \sin t$.
2. At $t = \frac\pi2$: $\dot x = 1$ and $\dot y = 1$, so the slope is $1$. The point is $\big(\frac\pi2 - 1, 1\big)$.
3. At $t = \pi$: $\dot y = 0$ and $\dot x = 2$, so the tangent is horizontal, at the top of the arch $(\pi, 2)$.
4. At $t = 0$ and $t = 2\pi$ both derivatives are $0$: the rim point touches the ground and stops. Those are the cusps.
</div>

## Arc length

Over a short time $dt$, the point moves about $\sqrt{(\dot x\,dt)^2 + (\dot y\,dt)^2}$. Adding these up gives the **arc length**:

$$L = \int_a^b \sqrt{\dot x(t)^2 + \dot y(t)^2}\;dt,$$

the integral of the speed. For a graph $y = f(x)$, take $t = x$ to get $L = \int_a^b\sqrt{1 + f'(x)^2}\,dx$. These integrals often have no closed form (even the ellipse's doesn't), so in practice they're computed [numerically](/numerical/numerical-integration).

<div class="example" markdown="1">
#### One arch of the cycloid has length $8$

1. $\dot x^2 + \dot y^2 = (1 - \cos t)^2 + \sin^2 t = 2 - 2\cos t$.
2. The half-angle identity $1 - \cos t = 2\sin^2\frac t2$ turns this into $4\sin^2\frac t2$.
3. On $[0, 2\pi]$, $\sin\frac t2 \ge 0$, so the speed is $2\sin\frac t2$.
4. $L = \int_0^{2\pi} 2\sin\tfrac t2\,dt = \Big[-4\cos\tfrac t2\Big]_0^{2\pi} = 4 + 4 = 8.$
</div>

## Polar coordinates

A point can also be described by its distance $r$ from the origin and its angle $\theta$ from the positive $x$-axis:

$$x = r\cos\theta, \qquad y = r\sin\theta, \qquad r^2 = x^2 + y^2.$$

A **polar curve** $r = f(\theta)$ is the parametric curve $\big(f(\theta)\cos\theta,\ f(\theta)\sin\theta\big)$, so the slope and length formulas above apply with $t = \theta$. Two results come up often:

$$\text{Area swept} = \frac12\int_\alpha^\beta r^2\,d\theta, \qquad L = \int_\alpha^\beta \sqrt{r^2 + \Big(\frac{dr}{d\theta}\Big)^2}\,d\theta.$$

The area formula adds thin wedges, each roughly a sector of radius $r$ and angle $d\theta$, with area $\frac12r^2\,d\theta$.

<div class="example" markdown="1">
#### The cardioid $r = 1 + \cos\theta$

1. Its area is $\tfrac12\int_0^{2\pi}(1 + \cos\theta)^2\,d\theta = \tfrac12\int_0^{2\pi}\big(1 + 2\cos\theta + \cos^2\theta\big)\,d\theta = \tfrac12(2\pi + 0 + \pi) = \tfrac{3\pi}{2}.$
2. For the length: $r^2 + r'^2 = (1 + \cos\theta)^2 + \sin^2\theta = 2 + 2\cos\theta = 4\cos^2\frac\theta2$.
3. So $L = \int_0^{2\pi} 2\lvert\cos\tfrac\theta2\rvert\,d\theta = 8$. It's the same number as the cycloid, by coincidence.
</div>

Familiar shapes have simple polar equations. $r = c$ is a circle about the origin. $r = 2\cos\theta$ is the circle $(x - 1)^2 + y^2 = 1$: multiply by $r$ to get $x^2 + y^2 = 2x$. And the **rose** $r = \cos k\theta$, for a positive integer $k$, has $k$ petals when $k$ is odd and $2k$ when $k$ is even.

!!! warning "Common traps"
    **Polar coordinates aren't unique.** $(r, \theta)$, $(r, \theta + 2\pi)$ and $(-r, \theta + \pi)$ are the same point. A negative $r$ plots on the opposite side of the origin, which is how the limaçon $r = 1 + 2\cos\theta$ gets its inner loop. **Converting back needs care with the quadrant:** $\tan\theta = y/x$ can't tell $(1, 1)$ from $(-1, -1)$. That's why programming languages provide `atan2(y, x)`. **Overlaps count twice** in $\frac12\int r^2\,d\theta$ if the curve retraces itself, so integrate over just one trip round.

!!! cs "Why CS cares"
    Every curve in a font, an SVG path or a CSS easing function is a parametric **Bézier curve**. A cubic one is $\mathbf B(t) = (1 - t)^3P_0 + 3(1 - t)^2tP_1 + 3(1 - t)t^2P_2 + t^3P_3$, and its velocity at the start is $3(P_1 - P_0)$, which is why dragging a control point bends the curve as it does (try the *Bézier* mode). Games move objects along paths at constant speed by parametrising by arc length. Polar coordinates are natural for radar, lidar, robot arms and anything that rotates, and `atan2` appears everywhere angles are computed.
