## Number systems

[Lesson →](/foundations/number-systems)

| | |
|---|---|
| Base $b$ place value | $(d_k\cdots d_1d_0)_b = \sum_i d_i\,b^i$ |
| $n$-bit unsigned range | $0 \;\dots\; 2^n - 1$ |
| $n$-bit two's complement range | $-2^{n-1} \;\dots\; 2^{n-1} - 1$ |
| Negate (two's complement) | flip all bits, add 1 |
| Hex ↔ binary | 1 hex digit = 4 bits |
| IEEE 754 float (32-bit) | $(-1)^s \times 1.m_2 \times 2^{e - 127}$ (1 / 8 / 23 bits) |

## Polynomials

[Lesson →](/foundations/polynomials)

| | |
|---|---|
| Factor theorem | $(x - a) \mid p(x) \iff p(a) = 0$ |
| Remainder theorem | $p(x) = (x - a)q(x) + p(a)$ |
| Quadratic formula | $x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$ |
| Discriminant | $\Delta = b^2 - 4ac$: $>0$ two, $=0$ one, $<0$ none real |
| Vieta (quadratic) | $r_1 + r_2 = -\tfrac ba,\quad r_1r_2 = \tfrac ca$ |
| Rational roots | $\tfrac rs$ in lowest terms, with $r \mid a_0$ and $s \mid a_n$ (integer coefficients) |
| Horner | $p(x) = (\cdots(a_nx + a_{n-1})x + \cdots)x + a_0$ |

## Sequences & sums

[Lesson →](/foundations/sequences-sums)

| | |
|---|---|
| Arithmetic term | $a_k = a + (k-1)d$ |
| Arithmetic sum | $S_n = \tfrac n2(a_1 + a_n) = \tfrac n2\big(2a + (n-1)d\big)$ |
| Geometric term | $a_k = ar^{k-1}$ |
| Geometric sum | $S_n = a\dfrac{1 - r^n}{1 - r}$ for $r \ne 1$ (and $S_n = na$ if $r = 1$) |
| Infinite geometric | $S_\infty = \dfrac{a}{1 - r}$ for $\lvert r\rvert < 1$ |
| $\sum k$, $\sum k^2$, $\sum k^3$ | $\tfrac{n(n+1)}2,\;\; \tfrac{n(n+1)(2n+1)}6,\;\; \left(\tfrac{n(n+1)}2\right)^2$ |
| Harmonic | $H_n = \sum_{k=1}^n \tfrac1k \approx \ln n + 0.5772$ |

## Functions & graphs

[Lesson →](/foundations/functions)

| | |
|---|---|
| Transformation | $y = a\,f\big(b(x - h)\big) + k$: shift right $h$, up $k$ |
| Composition | $(f\circ g)(x) = f(g(x))$ |
| Inverse | $f^{-1}(f(x)) = x$; exists iff $f$ is one-to-one (as a map onto its range); graph reflected in $y = x$ |

## Exponentials & logarithms

[Lesson →](/foundations/exponentials-logs)

| | |
|---|---|
| Definition | $\log_b y = x \iff b^x = y$ |
| Exponent laws | $b^xb^y = b^{x+y},\;\; (b^x)^y = b^{xy},\;\; b^{-x} = 1/b^x$ |
| Log laws | $\log(xy) = \log x + \log y,\;\; \log(x/y) = \log x - \log y,\;\; \log x^n = n\log x$ (for $x, y > 0$) |
| Change of base | $\log_b x = \dfrac{\ln x}{\ln b}$ |
| $e$ | $e = \lim_{n\to\infty}(1 + 1/n)^n \approx 2.71828$ |

## Trigonometry

[Lesson →](/foundations/trigonometry)

| | |
|---|---|
| Unit circle | $(\cos\theta, \sin\theta)$, $\tan\theta = \sin\theta/\cos\theta$ |
| Radians | $180^\circ = \pi$ |
| Pythagorean | $\sin^2\theta + \cos^2\theta = 1$ |
| Addition | $\sin(a\pm b) = \sin a\cos b \pm \cos a\sin b$, $\;\cos(a\pm b) = \cos a\cos b \mp \sin a\sin b$ |
| Double angle | $\sin 2\theta = 2\sin\theta\cos\theta$, $\;\cos 2\theta = \cos^2\theta - \sin^2\theta$ |
| Special values | $\sin\tfrac\pi6 = \tfrac12,\; \sin\tfrac\pi4 = \tfrac{\sqrt2}2,\; \sin\tfrac\pi3 = \tfrac{\sqrt3}2$ |
