---
title: Roots of unity
summary: Solving zⁿ = w gives n points evenly spaced round a circle.
visualiser: complex
options:
  mode: roots
quiz: true
---

## $n$ answers, not one

Over the reals, $x^3 = 8$ has one solution. Over the complex numbers it has **three**, and $z^n = w$ always has exactly $n$ solutions (for $w \ne 0$). Polar form finds them all.

Write $w = Re^{i\phi}$ and look for $z = re^{i\theta}$. Then $z^n = r^ne^{in\theta}$ must equal $Re^{i\phi}$, so

- $r^n = R$, which gives $r = R^{1/n}$ (the real positive root);
- $n\theta = \phi + 2\pi k$, because angles are only defined up to full turns.

So

$$z_k = R^{1/n}\,e^{i(\phi + 2\pi k)/n}, \qquad k = 0, 1, \dots, n - 1.$$

!!! idea "Key idea"
    The $n$ roots lie on a circle of radius $R^{1/n}$, **evenly spaced** $\frac{2\pi}{n}$ apart. They are the vertices of a regular $n$-gon. Slide $n$ in the interactive and drag $w$ to see this.

## The roots of unity

The special case $w = 1$ gives the **$n$th roots of unity**:

$$\omega^k = e^{2\pi ik/n}, \qquad k = 0, \dots, n - 1, \qquad \text{where } \omega = e^{2\pi i/n}.$$

They always include $1$ itself. Each one is a power of $\omega = e^{2\pi i/n}$, the *principal primitive* root (every $e^{2\pi ik/n}$ with $\gcd(k, n) = 1$ is also primitive): stepping round the circle by $\omega$ visits every root and returns to $1$ after $n$ steps.

<div class="example" markdown="1">
#### Cube roots of unity

1. $\omega = e^{2\pi i/3} = \cos 120^\circ + i\sin 120^\circ = -\frac12 + \frac{\sqrt3}{2}i$.
2. The three roots are $1$, $\omega$ and $\omega^2 = -\frac12 - \frac{\sqrt3}{2}i$.
3. They form an equilateral triangle on the unit circle.
4. They sum to $0$: the real parts give $1 - \frac12 - \frac12 = 0$ and the imaginary parts cancel.
</div>

## They sum to zero

For $n \ge 2$, $1 + \omega + \omega^2 + \cdots + \omega^{n-1} = 0$. It's a geometric series:

$$\sum_{k=0}^{n-1}\omega^k = \frac{1 - \omega^n}{1 - \omega} = \frac{1 - 1}{1 - \omega} = 0.$$

Geometrically, the polygon is perfectly balanced about the origin.

<div class="example" markdown="1">
#### Solve $z^4 = -16$

1. $-16 = 16e^{i\pi}$, so $R = 16$ and $\phi = \pi$.
2. The radius is $16^{1/4} = 2$, and the angles are $\frac{\pi + 2\pi k}{4} = \frac{\pi}{4}, \frac{3\pi}{4}, \frac{5\pi}{4}, \frac{7\pi}{4}$.
3. So $z = 2e^{i\pi/4} = \sqrt2 + \sqrt2 i$, and the other three are the same point rotated by $90^\circ$ each time.
4. The four roots are $\pm\sqrt2 \pm \sqrt2\,i$: the corners of a square.
</div>

!!! warning "Common trap"
    Don't stop at $k = 0$. Forgetting the $+2\pi k$ finds only one root. Remember there are always $n$ of them, and $k = n$ just brings you back to $k = 0$.

!!! cs "Why CS cares"
    The [fast Fourier transform](/complex-numbers/fft) evaluates a polynomial at the $n$th roots of unity. Their symmetry ($\omega^{k + n/2} = -\omega^k$) lets it split the work in half recursively, cutting the cost from $O(n^2)$ to $O(n\log n)$. That's how big integers and polynomials are multiplied quickly, and the same idea, using modular roots of unity, appears in lattice cryptography.
