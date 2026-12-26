## Complex arithmetic

[Lesson →](/complex-numbers/complex-arithmetic)

| | |
|---|---|
| Definition | $i^2 = -1$, $\;z = a + bi$, $\;\operatorname{Re}z = a$, $\operatorname{Im}z = b$ |
| Multiply | $(a + bi)(c + di) = (ac - bd) + (ad + bc)i$ |
| Conjugate | $\bar z = a - bi$, $\;z\bar z = a^2 + b^2 = \lvert z\rvert^2$ |
| Divide | $\frac{z}{w} = \frac{z\bar w}{\lvert w\rvert^2}$ ($w \ne 0$) |
| Reciprocal | $\frac1z = \frac{\bar z}{\lvert z\rvert^2}$ ($z \ne 0$) |
| Powers of $i$ | $i^n$ cycles $i, -1, -i, 1$; it depends on $n \bmod 4$ |
| Conjugate rules | $\overline{z + w} = \bar z + \bar w$, $\;\overline{zw} = \bar z\,\bar w$ |

## Polar form & De Moivre

[Lesson →](/complex-numbers/polar-form)

| | |
|---|---|
| Modulus | $\lvert z\rvert = r = \sqrt{a^2 + b^2}$ |
| Argument | $\theta = \arg z$, with $\tan\theta = b/a$ (check the quadrant) |
| Polar form | $z = r(\cos\theta + i\sin\theta) = re^{i\theta}$ |
| Euler's formula | $e^{i\theta} = \cos\theta + i\sin\theta$; $\;e^{i\pi} + 1 = 0$ |
| Multiply / divide | multiply moduli and add arguments; divide moduli and subtract arguments |
| De Moivre | $(re^{i\theta})^n = r^ne^{in\theta}$ for integer $n$ |
| Back to trig | $\cos\theta = \frac{e^{i\theta} + e^{-i\theta}}{2}$, $\;\sin\theta = \frac{e^{i\theta} - e^{-i\theta}}{2i}$ |

## Roots of unity

[Lesson →](/complex-numbers/roots-of-unity)

| | |
|---|---|
| $n$th roots of unity | $z^n = 1 \Rightarrow z = e^{2\pi ik/n}$, $\;k = 0, \dots, n - 1$ |
| Principal primitive root | $\omega = e^{2\pi i/n}$ (every $\omega^k$ with $\gcd(k,n)=1$ is primitive); the roots are $1, \omega, \omega^2, \dots, \omega^{n-1}$ |
| Sum | $1 + \omega + \cdots + \omega^{n-1} = 0$ for $n \ge 2$ |
| General roots | $z^n = Re^{i\phi}\ (R > 0) \Rightarrow z = R^{1/n}e^{i(\phi + 2\pi k)/n}$, $k = 0, \dots, n - 1$ |
| Geometry | a regular $n$-gon on the circle of radius $R^{1/n}$ |
| Fundamental theorem of algebra | a degree-$n$ polynomial has exactly $n$ complex roots (with multiplicity) |

## DFT & the fast Fourier transform

[Lesson →](/complex-numbers/fft)

| | |
|---|---|
| DFT | $\hat a_k = \sum_{j=0}^{n-1}a_j\omega^{jk}$, $\;\omega = e^{2\pi i/n}$; equivalently $\hat a_k = A(\omega^k)$ |
| Inverse DFT | $a_j = \frac1n\sum_{k=0}^{n-1}\hat a_k\omega^{-jk}$ |
| Butterfly | $\hat a_k = \hat E_k + \omega^k\hat O_k$, $\;\hat a_{k + n/2} = \hat E_k - \omega^k\hat O_k$ |
| Cost | direct $\Theta(n^2)$; FFT $T(n) = 2T(n/2) + \Theta(n) = \Theta(n\log n)$, $\frac n2\log_2 n$ butterflies |
| Polynomial product | pad to $n \ge \deg A + \deg B + 1$, FFT both, multiply pointwise, inverse FFT |
| Sign convention | NumPy uses $e^{-2\pi i/n}$: it swaps $\hat a_k \leftrightarrow \hat a_{n - k}$ |
