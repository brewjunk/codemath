---
title: Numerical integration
summary: 'Trapezoid, Simpson and Monte Carlo, and their errors.'
visualiser: quadrature
quiz: true
---

## Why approximate

Many integrals have no antiderivative in closed form, such as $\int e^{-x^2}\,dx$ and most probability calculations. Others involve data you only have at sample points. **Quadrature** approximates $\int_a^b f(x)\,dx$ by a weighted sum of values of $f$:

$$\int_a^b f(x)\,dx \approx \sum_i w_i\, f(x_i).$$

Throughout, split $[a, b]$ into $n$ equal pieces of width $h = (b - a)/n$, with points $x_k = a + kh$. Riemann sums (see Integrals) are the crudest version; the rules below are much better for the same work.

## The trapezoid rule

Join neighbouring points with straight lines and add up the trapezoids:

$$T_n = h\left[\tfrac12 f(x_0) + f(x_1) + \dots + f(x_{n-1}) + \tfrac12 f(x_n)\right].$$

If $f''$ is continuous, the error is

$$\int_a^b f - T_n = -\frac{(b - a)\,h^2}{12} f''(\xi)$$

for some $\xi$ in $[a, b]$. So the error is $O(h^2) = O(1/n^2)$: **doubling $n$ cuts the error by about $4$**. The rule is exact for straight lines (where $f'' = 0$), and it overestimates when $f$ is convex.

## Simpson's rule

Fit a **parabola** through each pair of panels instead (so $n$ must be even). The weights come out as $1, 4, 2, 4, \dots, 2, 4, 1$:

$$S_n = \frac{h}{3}\left[f(x_0) + 4f(x_1) + 2f(x_2) + 4f(x_3) + \dots + 4f(x_{n-1}) + f(x_n)\right].$$

The error is

$$\int_a^b f - S_n = -\frac{(b - a)\,h^4}{180} f^{(4)}(\xi),$$

which is $O(h^4)$: **doubling $n$ cuts the error by about $16$**. Surprisingly, Simpson is exact for **cubics**, not just quadratics, because the cubic term's error cancels by symmetry.

<div class="example" markdown="1">
#### $\int_0^\pi \sin x\,dx = 2$, both ways

1. With $n = 4$, $h = \pi/4$. The values are $0,\ \tfrac{\sqrt2}{2},\ 1,\ \tfrac{\sqrt2}{2},\ 0$.
2. Trapezoid: $T_4 = \frac{\pi}{4}\left(0 + \tfrac{\sqrt2}{2} + 1 + \tfrac{\sqrt2}{2} + 0\right) = \frac{\pi}{4}(1 + \sqrt2) \approx 1.8961$. Error $0.104$.
3. Simpson: $S_4 = \frac{\pi}{12}\left(0 + 4\cdot\tfrac{\sqrt2}{2} + 2\cdot 1 + 4\cdot\tfrac{\sqrt2}{2} + 0\right) = \frac{\pi}{12}(2 + 4\sqrt2) \approx 2.0046$. Error $0.0046$.
4. Doubling to $n = 8$: the trapezoid error becomes $0.0258$ (divided by $4.0$), and Simpson's becomes $0.00027$ (divided by $17$). On the interactive's log-log plot these show up as straight lines with slopes $-2$ and $-4$.
</div>

The order of a rule assumes $f$ is **smooth**. For $\sqrt{x}$ on $[0, 1]$, whose derivative is infinite at $0$, both rules converge more slowly than advertised; try it in the interactive. When that happens, change variables or split the interval at the bad point.

!!! idea "Key idea"
    A method of order $p$ has error about $C/n^p$, so on a log-log plot of error against $n$ it is a straight line with slope $-p$. Measuring the slope from two runs tells you the order, and lets you **extrapolate**. Combining $T_n$ and $T_{2n}$ as $\frac{4T_{2n} - T_n}{3}$ cancels the $h^2$ term (that combination is exactly Simpson's rule). Repeating the trick is **Romberg integration**. **Gaussian quadrature** goes further by choosing the points too: $n$ well-placed points integrate polynomials of degree up to $2n - 1$ exactly.

## Monte Carlo integration

Pick $n$ points $U_1, \dots, U_n$ uniformly at random in $[a, b]$, and estimate

$$\int_a^b f(x)\,dx \approx (b - a)\cdot\frac1n\sum_{i=1}^{n} f(U_i).$$

This is $(b - a)$ times the sample mean of $f(U)$, so it is **unbiased**. By the variance-of-the-mean result (see Inequalities & the law of large numbers), its **standard error** is

$$\mathrm{SE} = (b - a)\,\frac{\sigma}{\sqrt n}, \qquad \sigma^2 = \operatorname{Var} f(U).$$

That's only $O(n^{-1/2})$: to get one more correct digit you need **100 times** as many samples. In one dimension it's hopeless against Simpson. But the rate **doesn't depend on the dimension**. A grid with $n$ points per axis in $d$ dimensions uses $N = n^d$ points, and its error is $O(N^{-2/d})$ for the trapezoid rule ($O(N^{-4/d})$ for Simpson). Monte Carlo's error with $N$ samples is $O(N^{-1/2})$ in any dimension. Against the trapezoid rule Monte Carlo wins above about $4$ dimensions (around $8$ against Simpson), which is why it rules in physics, finance and graphics.

<div class="example" markdown="1">
#### How many samples?

1. Estimate $\int_0^1 \frac{4}{1 + x^2}\,dx = \pi$ by Monte Carlo. Here $\sigma \approx 0.64$ (the standard deviation of $f(U)$).
2. For a standard error of $0.001$: $\frac{0.64}{\sqrt n} \le 0.001$, so $n \ge 640^2 \approx 410{,}000$ samples.
3. Simpson's rule gets $\pi$ to about $10^{-12}$ with $n = 64$. This is why you reach for Monte Carlo only when the dimension is high or the region is awkward.
</div>

!!! warning "Common trap"
    Simpson's rule needs an **even** number of panels: $n$ counts the panels, not the parabolas. And a smaller formula error bound isn't a guarantee of a better answer if $f$ isn't smooth enough for the bound to apply, or if rounding error starts to dominate at huge $n$. Check by comparing $n$ with $2n$: if the answers don't agree to the digits you need, refine.

!!! cs "Why CS cares"
    `scipy.integrate.quad` uses adaptive Gauss–Kronrod quadrature, refining only where the error estimate is large. Physics engines and simulations integrate ODEs with the same ideas (Runge–Kutta 4 is Simpson's rule for ODEs). Path tracers render images by Monte Carlo integration of light: the noise in a render is the $\sigma/\sqrt n$ error, and denoisers and importance sampling exist to reduce $\sigma$. Bayesian inference integrates over high-dimensional posteriors with Markov chain Monte Carlo.
