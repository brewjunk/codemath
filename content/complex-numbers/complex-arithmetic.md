---
title: Complex arithmetic
summary: Numbers with a real and an imaginary part, as points in the plane.
visualiser: complex
options:
  mode: arith
quiz: true
---

## Inventing $i$

No real number squares to $-1$, so we invent one:

$$i^2 = -1.$$

A **complex number** is $z = a + bi$, with **real part** $\operatorname{Re} z = a$ and **imaginary part** $\operatorname{Im} z = b$. Both parts are real numbers. Every complex number is a point $(a, b)$ in the **complex plane**, also called the Argand diagram: real numbers lie along the horizontal axis and imaginary numbers along the vertical one.

The point of all this is that every polynomial equation now has solutions. $x^2 + 1 = 0$ has the roots $\pm i$. The *Fundamental Theorem of Algebra* says a degree-$n$ polynomial has exactly $n$ complex roots, counting repeats.

## Adding and subtracting

Treat $i$ like a variable and collect terms. This is exactly vector addition in the plane:

$$(a + bi) + (c + di) = (a + c) + (b + d)i.$$

## Multiplying

Expand the brackets and replace $i^2$ with $-1$:

$$(a + bi)(c + di) = (ac - bd) + (ad + bc)i.$$

!!! idea "Key idea"
    Switch the interactive to $z\cdot w$ and watch the angles. **Multiplication multiplies the lengths and adds the angles.** Multiplying by $i$ rotates by exactly $90^\circ$, which is why $i\cdot i = -1$: two quarter turns make a half turn. The next topic, polar form, is built on this.

<div class="example" markdown="1">
#### A product

1. $(2 + 3i)(1 - 4i) = 2 - 8i + 3i - 12i^2$.
2. $= 2 - 5i + 12$.
3. $= 14 - 5i$.
</div>

## Conjugates and division

The **conjugate** of $z = a + bi$ is $\bar z = a - bi$, the reflection in the real axis. Multiplying a number by its conjugate gives a real number:

$$z\bar z = a^2 + b^2 = |z|^2,$$

where the **modulus** $|z| = \sqrt{a^2 + b^2}$ is the distance from $0$.

To divide, multiply the top and bottom by the conjugate of the bottom. That makes the denominator real:

$$\frac{z}{w} = \frac{z\,\bar w}{|w|^2} \qquad (w \ne 0).$$

<div class="example" markdown="1">
#### A quotient

1. $\dfrac{3 + i}{1 + 2i} = \dfrac{(3 + i)(1 - 2i)}{(1 + 2i)(1 - 2i)}$.
2. Top: $3 - 6i + i - 2i^2 = 5 - 5i$. Bottom: $1 + 4 = 5$.
3. So the result is $\dfrac{5 - 5i}{5} = 1 - i$.
4. Check: $(1 - i)(1 + 2i) = 1 + 2i - i - 2i^2 = 3 + i$. ✓
</div>

## Powers of $i$

$$i^1 = i,\quad i^2 = -1,\quad i^3 = -i,\quad i^4 = 1,\quad i^5 = i,\ \dots$$

The powers cycle with period 4, which is four quarter turns round the circle. To find $i^n$, reduce $n \bmod 4$: the remainder when $n$ is divided by $4$. For example, $i^{27} = i^{3} = -i$, because $27 = 4\cdot6 + 3$.

!!! warning "Common trap"
    $\sqrt{a}\sqrt{b} = \sqrt{ab}$ fails for negative numbers. $\sqrt{-1}\sqrt{-1} = i\cdot i = -1$, but $\sqrt{(-1)(-1)} = 1$. Work with $i$ explicitly rather than with square roots of negatives.

!!! cs "Why CS cares"
    The [fast Fourier transform](/complex-numbers/fft), which powers audio, image compression, fast big-number multiplication and polynomial multiplication, is complex arithmetic at its core. Complex numbers describe AC circuits and signals with a phase. Quantum computing states are vectors of complex amplitudes, and fractals like the Mandelbrot set come from iterating $z \mapsto z^2 + c$.
