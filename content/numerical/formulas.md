## Floating-point error

[Lesson →](/numerical/floating-point-error)

| | |
|---|---|
| Double | $(-1)^s \times (1.f)_2 \times 2^{e - 1023}$; 1 + 11 + 52 bits |
| Machine epsilon | $\varepsilon = 2^{-52} \approx 2.22 \times 10^{-16}$; unit roundoff $u = \varepsilon/2$ |
| Rounding model | $\operatorname{fl}(x \circ y) = (x \circ y)(1 + \delta)$, $\lvert\delta\rvert \le u$ (no overflow or subnormal result) |
| Exact integers | up to $2^{53}$ (double), $2^{24}$ (single) |
| Errors | absolute $\lvert\hat x - x\rvert$; relative $\lvert\hat x - x\rvert / \lvert x\rvert$ |
| Condition number | $\kappa(x) = \left\lvert\frac{x f'(x)}{f(x)}\right\rvert$; expect to lose $\log_{10}\kappa$ digits |
| Avoid cancellation | $x_2 = c/(a x_1)$; $\;1 - \cos x = 2\sin^2(x/2)$ |
| Finite difference | best $h \approx \sqrt\varepsilon$ (forward), $\varepsilon^{1/3}$ (central) |

## Root finding

[Lesson →](/numerical/root-finding)

| | |
|---|---|
| Order $p$ | $\lvert e_{n+1}\rvert \approx C\lvert e_n\rvert^p$ |
| Bisection | width $(b - a)/2^n$; steps $n \ge \log_2\frac{b - a}{\tau}$; linear, $C = \frac12$ |
| Newton | $x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$; quadratic, $e_{n+1} \approx \frac{f''}{2f'}e_n^2$ |
| Secant | $x_{n+1} = x_n - f(x_n)\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}$; order $\varphi \approx 1.618$ |
| Fixed point | $x_{n+1} = g(x_n)$ converges if $\lvert g'(x^*)\rvert < 1$, rate $\lvert g'(x^*)\rvert$ |
| Multiple root | Newton drops to linear convergence |

## Numerical integration

[Lesson →](/numerical/numerical-integration)

| | |
|---|---|
| Trapezoid | $T_n = h\left[\tfrac12 f_0 + f_1 + \dots + f_{n-1} + \tfrac12 f_n\right]$; error $-\frac{(b-a)h^2}{12}f''(\xi)$ |
| Simpson ($n$ even) | $S_n = \frac h3[f_0 + 4f_1 + 2f_2 + \dots + 4f_{n-1} + f_n]$; error $-\frac{(b-a)h^4}{180}f^{(4)}(\xi)$ |
| Doubling $n$ | trapezoid error $\div 4$, Simpson $\div 16$, Monte Carlo $\div\sqrt2$ |
| Richardson | $\frac{4T_{2n} - T_n}{3} = S_{2n}$ |
| Monte Carlo | $(b - a)\frac1n\sum f(U_i)$; standard error $(b - a)\sigma/\sqrt n$ |
| Gaussian quadrature | $n$ points exact for degree $\le 2n - 1$ |
