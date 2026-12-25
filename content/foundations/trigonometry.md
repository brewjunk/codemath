---
title: Trigonometry
summary: The unit circle, radians, identities and the shape of sine and cosine.
visualiser: unitcircle
quiz: true
---

## Sine and cosine live on the unit circle

Walk anticlockwise round a circle of radius $1$, starting at $(1, 0)$, through an angle $\theta$. You land at the point

$$(\cos\theta,\; \sin\theta).$$

That's the definition. **Cosine is the $x$-coordinate and sine is the $y$-coordinate.** In the interactive, the blue segment is $\cos\theta$ and the red one is $\sin\theta$. As you go round, they trace out the two waves on the right.

Right-angled triangles (SOH-CAH-TOA) are the special case $0 < \theta < 90^\circ$. The circle definition works for every angle, including negative ones and angles beyond $360^\circ$.

## Radians

A **radian** is the angle that cuts off an arc equal in length to the radius. A full turn is the circumference $2\pi r$ divided by $r$, so

$$360^\circ = 2\pi \text{ rad}, \qquad 180^\circ = \pi, \qquad 1 \text{ rad} \approx 57.3^\circ.$$

To convert, multiply degrees by $\frac{\pi}{180}$. Calculus uses radians because $\frac{d}{dx}\sin x = \cos x$ only holds when $x$ is in radians.

## The special angles

Turn on **Snap to special angles** and visit each dot. You only need the first quadrant; everything else follows by symmetry.

| $\theta$ | $0$ | $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ |
|---|---|---|---|---|---|
| $\sin\theta$ | $0$ | $\frac12$ | $\frac{\sqrt2}{2}$ | $\frac{\sqrt3}{2}$ | $1$ |
| $\cos\theta$ | $1$ | $\frac{\sqrt3}{2}$ | $\frac{\sqrt2}{2}$ | $\frac12$ | $0$ |

In other quadrants, use the **reference angle** (the acute angle to the $x$-axis) for the size and the quadrant for the sign: sine is positive above the axis, and cosine is positive to the right of it.

<div class="example" markdown="1">
#### $\cos\frac{2\pi}{3}$

1. $\frac{2\pi}{3} = 120^\circ$, which lies in quadrant II.
2. The reference angle is $180^\circ - 120^\circ = 60^\circ$, and $\cos 60^\circ = \frac12$.
3. In quadrant II the point is left of the axis, so cosine is negative.
4. $\cos\frac{2\pi}{3} = -\frac12$. Check it in the interactive.
</div>

## Identities

Because $(\cos\theta, \sin\theta)$ lies on a circle of radius $1$, Pythagoras gives the most important identity:

$$\sin^2\theta + \cos^2\theta = 1.$$

Other identities worth knowing:

$$\tan\theta = \frac{\sin\theta}{\cos\theta}, \qquad \sin(-\theta) = -\sin\theta, \qquad \cos(-\theta) = \cos\theta,$$
$$\sin(a + b) = \sin a\cos b + \cos a\sin b, \qquad \cos(a+b) = \cos a\cos b - \sin a\sin b,$$
$$\sin 2\theta = 2\sin\theta\cos\theta, \qquad \cos 2\theta = \cos^2\theta - \sin^2\theta.$$

<div class="example" markdown="1">
#### From sine to cosine

1. Suppose $\sin\theta = \frac35$ and $\theta$ is in quadrant II.
2. $\cos^2\theta = 1 - \sin^2\theta = 1 - \frac{9}{25} = \frac{16}{25}$, so $\cos\theta = \pm\frac45$.
3. In quadrant II cosine is negative: $\cos\theta = -\frac45$.
4. Then $\tan\theta = \frac{\sin\theta}{\cos\theta} = -\frac34$.
</div>

## The graphs

$\sin$ and $\cos$ have **period** $2\pi$ and **amplitude** $1$. Cosine is just sine shifted left by a quarter turn: $\cos\theta = \sin\left(\theta + \frac{\pi}{2}\right)$. In general, $y = A\sin(B(x - C)) + D$ has amplitude $|A|$, period $\frac{2\pi}{|B|}$, phase shift $C$ and midline $y = D$, using the same transformation rules as any other function.

!!! warning "Common trap"
    Calculators and programming languages use radians by default. `Math.sin(90)` is $\sin(90 \text{ rad}) \approx 0.894$, not $1$.

!!! cs "Why CS cares"
    Rotation in graphics uses $\cos$ and $\sin$ directly: the rotation matrix is $\begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$. Sound, signals and image compression (the Fourier transform, JPEG's discrete cosine transform) decompose data into sine and cosine waves. Game code computes headings with `atan2(y, x)`.
