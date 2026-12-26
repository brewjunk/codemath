---
title: Exponentials & logarithms
summary: Growth, decay and the inverse that turns multiplication into addition.
visualiser: explog
quiz: true
---

## Exponential functions

An **exponential function** $f(x) = b^x$ (with $b > 0$, $b \ne 1$) multiplies by the same factor $b$ every time $x$ increases by $1$. That constant *ratio* is what distinguishes exponential growth from linear growth, which adds the same amount each step.

- If $b > 1$, it grows: slowly at first, then explosively.
- If $0 < b < 1$, it decays towards $0$.
- Every curve passes through $(0, 1)$, because $b^0 = 1$, and is always positive.

Drag the base slider in the interactive. Bases above 1 rise, bases below 1 fall, and $b = 1$ would be a flat line, which is why it's excluded.

## Exponent laws

$$b^{x}b^{y} = b^{x+y}, \qquad \frac{b^x}{b^y} = b^{x-y}, \qquad (b^x)^y = b^{xy}, \qquad b^{-x} = \frac1{b^x}, \qquad b^{1/n} = \sqrt[n]{b}.$$

## Logarithms: the inverse

The **logarithm** answers the question "what power?":

$$\log_b y = x \quad\iff\quad b^x = y.$$

Since $b^x$ is one-to-one, it has an inverse, and $\log_b$ is it. In the interactive the red curve is the reflection of the blue one in $y = x$. Every point $(x, b^x)$ on the exponential matches a point $(b^x, x)$ on the logarithm.

The logarithm's domain is $x > 0$: you can't raise a positive base to any power and get zero or a negative number.

!!! idea "Key idea"
    Logarithms turn multiplication into addition:
    $$\log_b(xy) = \log_b x + \log_b y, \qquad \log_b\frac{x}{y} = \log_b x - \log_b y, \qquad \log_b(x^n) = n\log_b x \qquad (x, y > 0).$$
    These are just the exponent laws read backwards.

**Change of base** lets you compute any logarithm with $\ln$ (base $e$) or $\log_{10}$:

$$\log_b x = \frac{\ln x}{\ln b}.$$

In computer science, $\log$ with no base usually means $\log_2$. Inside $O(\cdot)$ the base doesn't matter, because changing it only multiplies by a constant.

<div class="example" markdown="1">
#### Expand, then condense

1. Expand $\log_2\dfrac{8x^3}{y}$: the quotient law gives $\log_2 8 + \log_2 x^3 - \log_2 y$, and the power law gives $3 + 3\log_2 x - \log_2 y$.
2. Condense $2\ln x - \ln(x + 1) + \ln 3$: the power law gives $\ln x^2 - \ln(x + 1) + \ln 3$, then $\ln\dfrac{3x^2}{x + 1}$.
3. Evaluate $\log_2 48 - \log_2 3 = \log_2 \frac{48}{3} = \log_2 16 = 4$, without a calculator.
4. Trap: $\log(x + y)$ does **not** split. There is no law for the log of a sum.
</div>

<div class="example" markdown="1">
#### Solve $5 \cdot 2^{x} = 80$

1. Isolate the exponential: $2^x = 16$.
2. Recognise $16 = 2^4$, so $x = 4$.
3. Without the lucky power, take logs of both sides instead: $x\ln 2 = \ln 16$, so $x = \frac{\ln 16}{\ln 2} = 4$.
4. The same method solves $2^x = 20$: $x = \frac{\ln 20}{\ln 2} \approx 4.32$.
</div>

## The number $e$

$e \approx 2.71828$ is the base for which the slope of $e^x$ at every point equals its height: $\frac{d}{dx}e^x = e^x$. It comes from continuous compounding:

$$e = \lim_{n\to\infty}\left(1 + \frac1n\right)^n.$$

The natural logarithm is $\ln x = \log_e x$. Toggle **Compare with eˣ** and set the base to $e$ to see them coincide.

<div class="example" markdown="1">
#### Half-life

1. A sample decays as $N(t) = N_0\left(\frac12\right)^{t/T}$, where $T$ is the half-life.
2. With $T = 8$ days, how long until only $10\%$ remains? Solve $\left(\tfrac12\right)^{t/8} = 0.1$.
3. Take logs: $\frac{t}{8}\ln\tfrac12 = \ln 0.1$.
4. So $t = 8\cdot\frac{\ln 0.1}{\ln 0.5} \approx 26.6$ days.
</div>

!!! warning "Common trap"
    $\log(x + y)$ is **not** $\log x + \log y$. The product rule is $\log(xy) = \log x + \log y$. There is no simple rule for the log of a sum.

!!! cs "Why CS cares"
    $\log_2 n$ is everywhere in algorithm analysis: binary search takes about $\log_2 n$ steps, a balanced tree has height about $\log_2 n$, and $n$ distinct values need $\lceil\log_2 n\rceil$ bits. Exponential running time, like $2^n$ for brute-force subset search, is why some problems are infeasible. Information theory measures information content in bits as $-\log_2 p$.
