---
title: First-order ODEs
summary: Separable and linear first-order equations, slope fields and Euler's method.
visualiser: slopefield
quiz: true
---

## Equations whose unknown is a function

A **differential equation** relates a function to its derivatives. The simplest kind is first-order:

$$y' = f(x, y).$$

It says: at every point $(x, y)$ of the plane, a solution curve passing through there must have slope $f(x, y)$. A solution is a whole function $y(x)$, not a number.

## Slope fields

Draw a short line segment of slope $f(x, y)$ at a grid of points and you get a **slope field**, a map of the flow. Solutions are curves that follow the segments everywhere. In the interactive the grey segments are the field and the blue curve is the solution through the point you drag.

Notice that every starting point gives a different curve. A first-order equation has a one-parameter family of solutions (the $+\,C$), and an **initial condition** $y(x_0) = y_0$ picks one out.

## Separable equations

If $f(x, y)$ factors as $g(x)\,h(y)$, separate the variables and integrate each side:

$$\frac{dy}{dx} = g(x)\,h(y) \quad\Longrightarrow\quad \int \frac{dy}{h(y)} = \int g(x)\,dx.$$

<div class="example" markdown="1">
#### Exponential growth: $y' = ky$, $y(0) = y_0$

1. Separate: $\dfrac{dy}{y} = k\,dx$.
2. Integrate both sides: $\ln|y| = kx + c$.
3. Exponentiate: $|y| = e^{c}e^{kx}$, so $y = Ce^{kx}$, where $C$ absorbs the sign and $e^c$.
4. Apply $y(0) = y_0$: $C = y_0$, so $$y = y_0 e^{kx}.$$ With $k > 0$ this is growth (try $y' = y$), and with $k < 0$ it's decay (try $y' = -2y$).
</div>

The **logistic** equation $y' = y(1-y)$ is separable too. Its solutions grow like an exponential at first, then level off at $y = 1$. It models populations with limited resources, and it is the sigmoid of machine learning. In the interactive, $y = 0$ and $y = 1$ are *equilibria*: solutions starting there never move.

## First-order linear equations

Equations of the form $y' + p(x)y = q(x)$ are solved with an **integrating factor** $\mu(x) = e^{\int p\,dx}$. Multiplying through makes the left side an exact derivative:

$$(\mu y)' = \mu q \quad\Longrightarrow\quad y = \frac{1}{\mu}\int \mu q\,dx.$$

<div class="example" markdown="1">
#### $y' = x - y$

1. Rearrange to $y' + y = x$, so $p = 1$ and $\mu = e^{x}$.
2. Multiply through: $e^x y' + e^x y = xe^x$, and the left side is $(e^x y)'$.
3. Integrate (by parts on the right): $e^x y = (x - 1)e^x + C$.
4. Divide by $e^x$: $$y = x - 1 + Ce^{-x}.$$ As $x\to\infty$ every solution approaches the line $y = x - 1$. You can see this in the slope field.
</div>

## Euler's method

Most differential equations have no formula solution, so we step numerically. From $(x_n, y_n)$, follow the slope for a short step $h$:

$$y_{n+1} = y_n + h\,f(x_n, y_n), \qquad x_{n+1} = x_n + h.$$

The red polyline in the interactive is Euler's method. With a large $h$ it drifts away from the true curve, because each step uses the slope at the *start* of the step. Halve $h$ and the error roughly halves: Euler's method is **first-order accurate**.

<div class="example" markdown="1">
#### Euler's method for $y' = y$, $y(0) = 1$, up to $x = 1$

1. Here $f(x, y) = y$, so each step is $y_{n+1} = y_n + h\,y_n = (1 + h)\,y_n$.
2. With $h = 0.5$: $y_1 = 1.5$ at $x = 0.5$, then $y_2 = 2.25$ at $x = 1$.
3. With $h = 0.25$: four steps give $(1.25)^4 \approx 2.441$.
4. The exact answer is $y(1) = e \approx 2.718$. The errors are $0.468$ and $0.277$, so halving $h$ cut the error roughly in half. In general $(1 + \frac1n)^n \to e$ as the step $\frac1n \to 0$.
</div>

!!! warning "Common trap"
    When separating, dividing by $h(y)$ can lose solutions where $h(y) = 0$. For $y' = y(1-y)$, dividing by $y(1-y)$ assumes $y \ne 0, 1$, so check the constant solutions separately. In the form $y = 1/(1 + Ce^{-x})$, $y = 1$ is the case $C = 0$, but $y = 0$ is missing.

!!! cs "Why CS cares"
    Every physics engine, circuit simulator and epidemic model integrates differential equations numerically. Euler's method is the simplest; Runge–Kutta (RK4), which draws the blue curves here, is the workhorse. Gradient descent is Euler's method applied to the "gradient flow" $\mathbf{x}' = -\nabla L(\mathbf{x})$, and the learning rate is the step size $h$.
