---
title: Second-order ODEs
summary: Constant-coefficient equations, the characteristic equation, and oscillation.
visualiser: oscillator
quiz: true
---

## The equation

A **linear second-order ODE with constant coefficients** has the form

$$a\,y'' + b\,y' + c\,y = g(t).$$

It is **homogeneous** if $g = 0$. The classic example is a mass on a spring: $m\,x'' + \gamma\,x' + k\,x = 0$, where $m$ is the mass, $\gamma$ the damping (friction) and $k$ the spring stiffness. Newton's second law, $F = ma$, says the acceleration $x''$ is driven by the spring force $-kx$ and the friction $-cx'$. (Matching it to the general form, $a = m$, $b = c$ and the general form's $c$ is $k$, so the discriminant below is $c^2 - 4mk$.)

## The characteristic equation

Guess $y = e^{rt}$. Then $y' = re^{rt}$ and $y'' = r^2e^{rt}$, and substituting gives

$$e^{rt}\,(ar^2 + br + c) = 0 \quad\Longrightarrow\quad ar^2 + br + c = 0.$$

So solving an ODE reduces to solving a **quadratic**. Its discriminant decides everything:

| $\Delta = b^2 - 4ac$ | Roots | General solution | Spring behaviour |
|---|---|---|---|
| $> 0$ | real $r_1 \ne r_2$ | $Ae^{r_1t} + Be^{r_2t}$ | over-damped: slow creep |
| $= 0$ | repeated $r$ | $(A + Bt)\,e^{rt}$ | critically damped |
| $< 0$ | $\alpha \pm \beta i$ | $e^{\alpha t}(A\cos\beta t + B\sin\beta t)$ | under-damped: oscillates |

The complex case comes from Euler's formula, $e^{(\alpha + \beta i)t} = e^{\alpha t}(\cos\beta t + i\sin\beta t)$. Try the presets in the interactive: the motion changes character exactly as the discriminant changes sign.

!!! idea "Key idea"
    A second-order equation needs **two** initial conditions, usually $y(0)$ and $y'(0)$ (the starting position and velocity), to pin down the two constants $A$ and $B$.

<div class="example" markdown="1">
#### An initial value problem

1. Solve $y'' + 3y' + 2y = 0$ with $y(0) = 1$ and $y'(0) = 0$.
2. The characteristic equation is $r^2 + 3r + 2 = (r + 1)(r + 2) = 0$, so $r = -1, -2$.
3. The general solution is $y = Ae^{-t} + Be^{-2t}$.
4. $y(0) = A + B = 1$ and $y'(0) = -A - 2B = 0$, so $A = 2$, $B = -1$.
5. $y = 2e^{-t} - e^{-2t}$.
</div>

<div class="example" markdown="1">
#### A repeated root: $y'' + 4y' + 4y = 0$, $y(0) = 1$, $y'(0) = 0$

1. $r^2 + 4r + 4 = (r + 2)^2 = 0$, so $r = -2$ twice, and $\Delta = 0$.
2. The general solution is $y = (A + Bt)\,e^{-2t}$. The extra factor $t$ supplies the second independent solution.
3. $y(0) = A = 1$.
4. $y' = Be^{-2t} - 2(A + Bt)e^{-2t}$, so $y'(0) = B - 2A = 0$ and $B = 2$.
5. $y = (1 + 2t)\,e^{-2t}$: critically damped. It returns to $0$ as fast as possible without overshooting.
</div>

<div class="example" markdown="1">
#### Undamped oscillation

1. $y'' + 9y = 0$ gives $r^2 + 9 = 0$, so $r = \pm 3i$ (here $\alpha = 0$, $\beta = 3$).
2. So $y = A\cos 3t + B\sin 3t$: oscillation forever, with angular frequency $3$ and period $\frac{2\pi}{3}$.
3. In general $\omega_0 = \sqrt{k/m}$. A stiffer spring or a lighter mass oscillates faster.
</div>

## Non-homogeneous equations

For $ay'' + by' + cy = g(t)$, the general solution is

$$y = y_h + y_p,$$

where $y_h$ is the homogeneous solution found above and $y_p$ is **any one** particular solution. Find $y_p$ by **undetermined coefficients**: guess a function of the same type as $g$.

| $g(t)$ | Try $y_p =$ |
|---|---|
| constant $K$ | $C$ |
| polynomial of degree $n$ | general polynomial of degree $n$ |
| $Ke^{kt}$ | $Ce^{kt}$ |
| $K\cos\omega t$ or $K\sin\omega t$ | $C\cos\omega t + D\sin\omega t$ |

If your guess already solves the homogeneous equation, multiply it by $t$. If it still does (a repeated root), multiply by $t^2$.

<div class="example" markdown="1">
#### Solve $y'' + y = t$

1. Homogeneous part: $r^2 + 1 = 0$, so $r = \pm i$ and $y_h = A\cos t + B\sin t$.
2. $g(t) = t$ is a degree-1 polynomial, so try $y_p = Ct + D$. Then $y_p'' = 0$.
3. Substitute: $0 + (Ct + D) = t$. Match coefficients: $C = 1$ and $D = 0$, so $y_p = t$.
4. General solution: $y = A\cos t + B\sin t + t$.
5. Check: $y'' = -A\cos t - B\sin t$, so $y'' + y = t$. ✓
</div>

!!! warning "Common trap"
    Apply the initial conditions to the **full** solution $y_h + y_p$, not to $y_h$ alone. And with a repeated root, the second solution is $te^{rt}$, not another copy of $e^{rt}$.

!!! cs "Why CS cares"
    Physics engines in games simulate exactly these spring-damper equations: soft bodies, camera smoothing, UI spring animations. Recurrence relations such as $a_n = a_{n-1} + a_{n-2}$ are the discrete twin of these ODEs and are solved the same way, with a characteristic equation. Control systems and signal filters are designed by placing the roots of characteristic equations.
