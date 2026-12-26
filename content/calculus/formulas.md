## Limits

[Lesson →](/calculus/limits)

| | |
|---|---|
| Definition | $\lim_{x\to a} f(x) = L$: $\forall\varepsilon>0\;\exists\delta>0$ with $0<\lvert x-a\rvert<\delta \Rightarrow \lvert f(x)-L\rvert<\varepsilon$ |
| Continuity | $\lim_{x\to a} f(x) = f(a)$ |
| Standard limits | $\lim_{x\to0}\frac{\sin x}{x} = 1,\quad \lim_{x\to0}\frac{e^x-1}{x} = 1,\quad \lim_{n\to\infty}(1+\tfrac1n)^n = e$ |
| Squeeze | $g \le f \le h$ and $g, h \to L$ $\Rightarrow$ $f \to L$ |

## Derivatives

[Lesson →](/calculus/derivatives)

| | |
|---|---|
| Definition | $f'(x) = \lim_{h\to0}\frac{f(x+h)-f(x)}{h}$ |
| Power | $(x^n)' = nx^{n-1}$ |
| Product | $(uv)' = u'v + uv'$ |
| Quotient | $\left(\frac uv\right)' = \frac{u'v - uv'}{v^2}$ |
| Chain | $\frac{d}{dx}f(g(x)) = f'(g(x))\,g'(x)$ |
| Standard | $(e^x)' = e^x,\; (\ln x)' = \frac1x,\; (\sin x)' = \cos x,\; (\cos x)' = -\sin x,\; (\tan x)' = \sec^2x$ |
| Inverse trig | $(\arctan x)' = \frac1{1+x^2},\quad (\arcsin x)' = \frac1{\sqrt{1-x^2}}$ |
| Implicit | differentiate both sides, $\frac{d}{dx}y^2 = 2y\,y'$, then solve for $y'$ |
| Inverse function | $(f^{-1})'(x) = \dfrac{1}{f'(f^{-1}(x))}$, where $f'(f^{-1}(x)) \ne 0$ |
| Other bases | $(a^x)' = a^x\ln a,\quad (\log_a x)' = \frac{1}{x\ln a}$ |

## Applications of derivatives

[Lesson →](/calculus/applications-derivatives)

| | |
|---|---|
| Stationary point | $f'(c) = 0$ |
| Second-derivative test | $f''(c) > 0$ min, $\;f''(c) < 0$ max, $\;= 0$ inconclusive |
| Inflection | $f''$ changes sign |
| L'Hôpital | $\frac00$ or $\frac\infty\infty$: $\;\lim\frac fg = \lim\frac{f'}{g'}$ |
| Newton's method | $x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$ |
| Linear approximation | $f(a+h) \approx f(a) + hf'(a)$ |
| Mean value theorem | $f'(c) = \frac{f(b) - f(a)}{b - a}$ for some $c \in (a, b)$; so $\lvert f(x) - f(y)\rvert \le \max\lvert f'\rvert\,\lvert x - y\rvert$ |

## Integrals

[Lesson →](/calculus/integrals)

| | |
|---|---|
| Riemann sum | $\int_a^b f\,dx = \lim_{n\to\infty}\sum_{i=1}^n f(x_i^*)\,\Delta x$ |
| FTC part 1 | $\frac{d}{dx}\int_a^x f(t)\,dt = f(x)$ ($f$ continuous) |
| FTC part 2 | $\int_a^b f(x)\,dx = F(b) - F(a)$ where $F' = f$ ($f$ continuous on $[a, b]$) |
| Power | $\int x^n dx = \frac{x^{n+1}}{n+1} + C\;\;(n \ne -1),\quad \int\frac1x dx = \ln\lvert x\rvert + C$ |
| Standard | $\int e^x = e^x,\;\; \int\sin x = -\cos x,\;\; \int\cos x = \sin x,\;\; \int\frac{dx}{1+x^2} = \arctan x$ |

## Integration techniques

[Lesson →](/calculus/integration-techniques)

| | |
|---|---|
| Substitution | $\int f(g(x))g'(x)\,dx = \int f(u)\,du$ |
| By parts | $\int u\,dv = uv - \int v\,du$ (choose $u$ by LIATE) |
| Partial fractions | $\frac{1}{(x-a)(x-b)} = \frac{1}{a-b}\left(\frac{1}{x-a} - \frac{1}{x-b}\right)$ for $a \ne b$ |
| Trig substitution | $\sqrt{a^2-x^2}: x = a\sin\theta,\;\; \sqrt{a^2+x^2}: x = a\tan\theta,\;\; \sqrt{x^2-a^2}: x = a\sec\theta$ |
| Trig powers | $\sin^2x = \frac{1-\cos2x}2,\quad \cos^2x = \frac{1+\cos2x}2$ |
| Inverse trig integrals | $\int\frac{dx}{a^2+x^2} = \frac1a\arctan\frac xa,\quad \int\frac{dx}{\sqrt{a^2-x^2}} = \arcsin\frac xa$ |

## Improper integrals

[Lesson →](/calculus/improper-integrals)

| | |
|---|---|
| Infinite interval | $\int_a^\infty f = \lim_{b\to\infty}\int_a^b f$ |
| Unbounded at $a$ | $\int_a^b f = \lim_{t\to a^+}\int_t^b f$ |
| $p$-integral at $\infty$ | $\int_1^\infty x^{-p}\,dx = \frac{1}{p-1}$ if $p > 1$; diverges if $p \le 1$ |
| $p$-integral at $0$ | $\int_0^1 x^{-p}\,dx = \frac{1}{1-p}$ if $p < 1$; diverges if $p \ge 1$ |
| Exponential tail | $\int_a^\infty e^{-cx}\,dx = \frac{e^{-ca}}{c}$ for $c > 0$ |
| Comparison | $0 \le f \le g$: $\int g$ converges $\Rightarrow \int f$ converges |
| Gaussian | $\int_{-\infty}^\infty e^{-x^2}\,dx = \sqrt\pi$ |

## Applications of integrals

[Lesson →](/calculus/applications-integrals)

| | |
|---|---|
| Area between curves | $\int_a^b \big(f(x) - g(x)\big)\,dx$ where $f \ge g$; split at crossings |
| Total area vs integral | area $= \int_a^b \lvert f\rvert\,dx$; $\int_a^b f$ is signed |
| Average value | $\bar f = \frac{1}{b - a}\int_a^b f(x)\,dx$ |
| Mean value theorem for integrals | $f$ continuous $\Rightarrow f(c) = \bar f$ for some $c \in [a, b]$ |
| Disc method | $V = \pi\int_a^b f(x)^2\,dx$ (rotating about the $x$-axis) |

## Parametric & polar curves

[Lesson →](/calculus/parametric-polar)

| | |
|---|---|
| Velocity, speed | $\mathbf v = (\dot x, \dot y)$, $\;\lvert\mathbf v\rvert = \sqrt{\dot x^2 + \dot y^2}$ |
| Slope | $\frac{dy}{dx} = \frac{\dot y}{\dot x}$ where $\dot x \ne 0$; horizontal tangent when $\dot y = 0$ |
| Arc length | $L = \int_a^b\sqrt{\dot x^2 + \dot y^2}\,dt$; for $y = f(x)$, $\int_a^b\sqrt{1 + f'(x)^2}\,dx$ |
| Polar ↔ Cartesian | $x = r\cos\theta$, $y = r\sin\theta$, $r^2 = x^2 + y^2$, $\theta = \operatorname{atan2}(y, x)$ |
| Polar area | $A = \frac12\int_\alpha^\beta r^2\,d\theta$ |
| Polar arc length | $L = \int_\alpha^\beta\sqrt{r^2 + (dr/d\theta)^2}\,d\theta$ |
| Rose $r = \cos k\theta$ ($k$ a positive integer) | $k$ petals if $k$ is odd, $2k$ if even |
| Cubic Bézier | $\mathbf B(t) = \sum_{i=0}^3\binom3i(1 - t)^{3-i}t^iP_i$, $\;\mathbf B'(0) = 3(P_1 - P_0)$, $\mathbf B'(1) = 3(P_3 - P_2)$ |

## Sequences & series

[Lesson →](/calculus/series)

| | |
|---|---|
| Geometric | $\sum_{n=0}^\infty ar^n = \frac{a}{1-r}$ for $\lvert r\rvert<1$ |
| $p$-series | $\sum\frac1{n^p}$ converges iff $p > 1$ |
| Divergence test | $a_n \not\to 0 \Rightarrow$ diverges |
| Ratio / root | $\rho = \lim\left\lvert\frac{a_{n+1}}{a_n}\right\rvert$ or $\lim\sqrt[n]{\lvert a_n\rvert}$: $\rho<1$ converges, $\rho>1$ diverges |
| Alternating | $b_n \downarrow 0 \Rightarrow \sum(-1)^nb_n$ converges |
| Taylor | $\sum_{n=0}^\infty\frac{f^{(n)}(a)}{n!}(x-a)^n$; equals $f(x)$ inside the radius of convergence for the standard functions |
| Key series | $e^x = \sum\frac{x^n}{n!},\;\; \sin x = \sum\frac{(-1)^nx^{2n+1}}{(2n+1)!},\;\; \frac1{1-x} = \sum x^n\ (\lvert x\rvert<1)$ |
| Taylor's theorem | $R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - a)^{n+1}$; $\lvert R_n\rvert \le \frac{M\lvert x - a\rvert^{n+1}}{(n+1)!}$ |

## First-order ODEs

[Lesson →](/calculus/differential-equations)

| | |
|---|---|
| Separable | $\frac{dy}{dx} = g(x)h(y) \Rightarrow \int\frac{dy}{h(y)} = \int g(x)\,dx$ |
| Linear | $y' + p(x)y = q(x)$: multiply by $\mu = e^{\int p\,dx}$, then $(\mu y)' = \mu q$ |
| Exponential growth | $y' = ky,\ y(0) = y_0 \Rightarrow y = y_0e^{kx}$ |
| Euler's method | $y_{n+1} = y_n + h\,f(x_n, y_n)$ |

## Second-order ODEs

[Lesson →](/calculus/second-order-odes)

| | |
|---|---|
| Characteristic equation | $ay''+by'+cy=0 \;\Rightarrow\; ar^2+br+c=0$ |
| Distinct real roots | $y = Ae^{r_1t} + Be^{r_2t}$ |
| Repeated root | $y = (A+Bt)e^{rt}$ |
| Complex roots $\alpha\pm\beta i$ | $y = e^{\alpha t}(A\cos\beta t + B\sin\beta t)$ |
| Non-homogeneous | $y = y_h + y_p$ (undetermined coefficients) |
| Spring | $mx''+cx'+kx=0,\quad \omega_0 = \sqrt{k/m}$ |
