---
title: Polar form
summary: Length and angle, Euler's formula, and why powers spiral.
visualiser: complex
options:
  mode: polar
quiz: true
---

## Length and angle

A point in the plane can be described by its coordinates $(a, b)$, or by its **distance** from the origin and its **angle** from the positive real axis:

$$r = |z| = \sqrt{a^2 + b^2}, \qquad \theta = \arg z.$$

Then $a = r\cos\theta$ and $b = r\sin\theta$, so

$$z = r(\cos\theta + i\sin\theta).$$

The **principal argument** $\operatorname{Arg} z$ is the angle chosen in $(-\pi, \pi]$ (for $z \ne 0$; $0$ has no argument). You can add any multiple of $2\pi$ and still describe the same point.

!!! warning "Common trap"
    $\theta = \arctan(b/a)$ only works in quadrants I and IV. For $z = -1 + i$, $\arctan(-1) = -\frac{\pi}{4}$ is wrong: the point is in quadrant II, so $\theta = \frac{3\pi}{4}$. Always sketch the point. In code, use `atan2(b, a)`, which handles quadrants for you.

## Euler's formula

$$e^{i\theta} = \cos\theta + i\sin\theta.$$

This follows from the Maclaurin series of $e^x$, $\sin$ and $\cos$; see the series topic. It packs polar form into a single exponential: $z = re^{i\theta}$. Setting $\theta = \pi$ gives the famous identity $e^{i\pi} + 1 = 0$.

## Multiplying in polar form

Exponent laws make multiplication easy:

$$r_1e^{i\theta_1}\cdot r_2e^{i\theta_2} = r_1r_2\,e^{i(\theta_1 + \theta_2)}.$$

**Multiply the lengths, add the angles.** Dividing divides the lengths and subtracts the angles. This is the geometric meaning of complex multiplication that the arithmetic topic hinted at.

<div class="example" markdown="1">
#### Divide $\dfrac{2 + 2\sqrt3\,i}{1 + i}$ in polar form

1. Top: $|2 + 2\sqrt3\,i| = \sqrt{4 + 12} = 4$, at angle $\frac\pi3$. Bottom: $|1 + i| = \sqrt2$, at angle $\frac\pi4$.
2. Divide the lengths: $\frac4{\sqrt2} = 2\sqrt2$. Subtract the angles: $\frac\pi3 - \frac\pi4 = \frac\pi{12}$.
3. So the quotient is $2\sqrt2\,e^{i\pi/12}$.
4. Check in rectangular form: multiplying top and bottom by $1 - i$ gives $(1 + \sqrt3) + (\sqrt3 - 1)i$, whose length is $\sqrt{(1 + \sqrt3)^2 + (\sqrt3 - 1)^2} = \sqrt8 = 2\sqrt2$. ✓
</div>

## De Moivre's theorem: powers

Apply the rule repeatedly:

$$\big(re^{i\theta}\big)^n = r^ne^{in\theta}, \quad\text{i.e.}\quad (\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta \qquad (n \text{ an integer}).$$

Drag $z$ in the interactive and raise $n$. The powers $z, z^2, z^3, \dots$ step round by $\theta$ each time. They **spiral outward** if $|z| > 1$, **inward** if $|z| < 1$, and stay on the unit circle if $|z| = 1$.

<div class="example" markdown="1">
#### $(1 + i)^8$ without expanding

1. $|1 + i| = \sqrt2$ and $\arg(1 + i) = \frac{\pi}{4}$, so $1 + i = \sqrt2\,e^{i\pi/4}$.
2. $(1 + i)^8 = (\sqrt2)^8\,e^{i\cdot 8\pi/4} = 16\,e^{2\pi i}$.
3. $e^{2\pi i} = 1$ (a full turn).
4. So $(1 + i)^8 = 16$. Multiplying it out directly would take seven multiplications.
</div>

<div class="example" markdown="1">
#### Converting back

1. $z = 4e^{i\,2\pi/3}$.
2. $a = 4\cos\frac{2\pi}{3} = 4\cdot(-\tfrac12) = -2$.
3. $b = 4\sin\frac{2\pi}{3} = 4\cdot\tfrac{\sqrt3}{2} = 2\sqrt3$.
4. So $z = -2 + 2\sqrt3\,i$.
</div>

!!! idea "Key idea"
    Use rectangular form $a + bi$ to **add**, and polar form $re^{i\theta}$ to **multiply, divide and take powers**. Converting between them is the main skill.

!!! cs "Why CS cares"
    Rotating a 2D point by $\theta$ is multiplying by $e^{i\theta}$. That's the same as the rotation matrix, but in a single complex number, and quaternions extend the idea to 3D rotations in games and robotics. Signal processing writes every sinusoid as $Ae^{i(\omega t + \phi)}$, so amplitude and phase become the modulus and argument.
