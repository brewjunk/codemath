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

<div class="example" markdown="1">
#### $\sin 75^\circ$ exactly, from the addition formula

1. Split $75^\circ$ into special angles: $75^\circ = 45^\circ + 30^\circ$.
2. Use $\sin(a + b) = \sin a\cos b + \cos a\sin b$: $\sin 75^\circ = \frac{\sqrt2}{2}\cdot\frac{\sqrt3}{2} + \frac{\sqrt2}{2}\cdot\frac12$.
3. Combine: $\sin 75^\circ = \frac{\sqrt6 + \sqrt2}{4} \approx 0.9659$.
</div>

## Reciprocal functions

Three more functions are the reciprocals of these:

$$\sec\theta = \frac{1}{\cos\theta}, \qquad \csc\theta = \frac{1}{\sin\theta}, \qquad \cot\theta = \frac{1}{\tan\theta} = \frac{\cos\theta}{\sin\theta}.$$

Each is undefined wherever its denominator is zero, so $\sec$ is undefined at $\theta = \frac\pi2$, for example. Dividing $\sin^2 + \cos^2 = 1$ by $\cos^2\theta$ or by $\sin^2\theta$ gives the two identities that integration uses:

$$1 + \tan^2\theta = \sec^2\theta, \qquad 1 + \cot^2\theta = \csc^2\theta.$$

## Inverse trig functions

Given $\sin\theta = \frac12$, what is $\theta$? There are infinitely many answers: $\frac\pi6$, $\frac{5\pi}{6}$, and every $2\pi$ added to them. To get a *function*, which returns one answer, restrict to a range where sine takes each value exactly once. That gives the **principal value**:

| Function | Input | Output (principal range) |
|---|---|---|
| $\arcsin x$ | $-1 \le x \le 1$ | $-\frac\pi2 \le \theta \le \frac\pi2$ |
| $\arccos x$ | $-1 \le x \le 1$ | $0 \le \theta \le \pi$ |
| $\arctan x$ | any real $x$ | $-\frac\pi2 < \theta < \frac\pi2$ |

$\arcsin x$ is also written $\sin^{-1}x$. That's the inverse *function*, **not** $\frac{1}{\sin x}$, which is $\csc x$. Switch the interactive to **Inverse trig**: it marks every angle with the chosen value and fills in the principal one.

<div class="example" markdown="1">
#### Evaluate $\arcsin\left(-\tfrac12\right)$ and $\arccos\left(-\tfrac12\right)$

1. $\sin\theta = -\frac12$ at $\theta = -\frac\pi6$, which is in $[-\frac\pi2, \frac\pi2]$. So $\arcsin(-\frac12) = -\frac\pi6$.
2. $\cos\theta = -\frac12$ at $\theta = \frac{2\pi}{3}$, which is in $[0, \pi]$. So $\arccos(-\frac12) = \frac{2\pi}3$.
3. The other angles with these values, such as $\frac{7\pi}{6}$ for sine, lie outside the principal ranges.
</div>

**Finding an angle from coordinates.** For the point $(x, y)$, the angle is *not* simply $\arctan(y/x)$, because $(1, 1)$ and $(-1, -1)$ give the same ratio. The two-argument function $\operatorname{atan2}(y, x)$ uses the signs of $x$ and $y$ to pick the right quadrant. It returns an angle in $(-\pi, \pi]$, and Polar form uses it to find $\arg z$.

## The graphs

$\sin$ and $\cos$ have **period** $2\pi$ and **amplitude** $1$. Cosine is just sine shifted left by a quarter turn: $\cos\theta = \sin\left(\theta + \frac{\pi}{2}\right)$. In general, $y = A\sin(B(x - C)) + D$ has amplitude $|A|$, period $\frac{2\pi}{|B|}$, phase shift $C$ and midline $y = D$, using the same transformation rules as any other function.

!!! warning "Common trap"
    Calculators and programming languages use radians by default. `Math.sin(90)` is $\sin(90 \text{ rad}) \approx 0.894$, not $1$.

!!! cs "Why CS cares"
    Rotation in graphics uses $\cos$ and $\sin$ directly: the rotation matrix is $\begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$. Sound, signals and image compression (the Fourier transform, JPEG's discrete cosine transform) decompose data into sine and cosine waves. Game code computes headings with `atan2(y, x)`.
