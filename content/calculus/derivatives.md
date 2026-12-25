---
title: Derivatives
summary: The slope of a curve at a single point, and the rules that make it easy to find.
visualiser: derivative
quiz: true
---

## From average slope to instant slope

A straight line has one slope. A curve's slope changes as you move along it, so what does "the slope at $x_0$" even mean?

Start with something we *can* compute: the slope of the **secant line** through two points on the curve, $x_0$ and $x_0 + h$:

$$\text{secant slope} = \frac{\text{rise}}{\text{run}} = \frac{f(x_0 + h) - f(x_0)}{h}.$$

Now slide the second point towards the first. In the interactive, press **Let h → 0** and watch the blue secant swing round until it lies on the dashed red tangent.

!!! idea "Definition"
    The **derivative** of $f$ at $x_0$ is the limit of secant slopes:
    $$f'(x_0) = \lim_{h\to 0} \frac{f(x_0+h) - f(x_0)}{h}.$$
    If this limit exists, $f$ is *differentiable* at $x_0$, and $f'(x_0)$ is the slope of the tangent line there.

We can't just set $h = 0$, because that gives $\tfrac{0}{0}$. The limit asks what the slopes *approach*, which is why limits come before derivatives.

<div class="example" markdown="1">
#### The derivative of $x^2$ from first principles

1. Write the difference quotient for $f(x) = x^2$: $$\frac{f(x+h) - f(x)}{h} = \frac{(x+h)^2 - x^2}{h}.$$
2. Expand the square: $(x+h)^2 = x^2 + 2xh + h^2$, so the numerator is $2xh + h^2$.
3. Divide by $h$. This is allowed because $h \neq 0$ while we take the limit: $$\frac{2xh + h^2}{h} = 2x + h.$$
4. Now let $h \to 0$: $$f'(x) = \lim_{h\to 0}(2x + h) = 2x.$$ At $x = 1.5$ the tangent has slope $3$. Check it in the interactive with $f(x) = x^2$.
</div>

## The rules you will actually use

Nobody takes limits every time. These rules all follow from the definition:

| Rule | Statement |
|---|---|
| Power | $\dfrac{d}{dx}x^n = n x^{n-1}$ |
| Constant multiple & sum | $(af + bg)' = af' + bg'$ |
| Product | $(fg)' = f'g + fg'$ |
| Quotient | $\left(\dfrac{f}{g}\right)' = \dfrac{f'g - fg'}{g^2}$ |
| Chain | $\big(f(g(x))\big)' = f'(g(x))\cdot g'(x)$ |

And the derivatives of the standard functions:

$$\frac{d}{dx}\sin x = \cos x,\qquad \frac{d}{dx}\cos x = -\sin x,\qquad \frac{d}{dx}e^x = e^x,\qquad \frac{d}{dx}\ln x = \frac1x.$$

<div class="example" markdown="1">
#### Chain rule: $\dfrac{d}{dx}\sin(3x^2)$

1. Spot the layers: the outer function is $\sin(u)$ and the inner function is $u = 3x^2$.
2. Differentiate the outside and leave the inside alone: $\cos(3x^2)$.
3. Multiply by the derivative of the inside: $\dfrac{d}{dx}3x^2 = 6x$.
4. Result: $$\frac{d}{dx}\sin(3x^2) = 6x\cos(3x^2).$$
</div>

## When the derivative doesn't exist

Pick $|x|$ in the interactive and put the point near $0$. Secants from the right have slope $+1$ and secants from the left have slope $-1$. The two one-sided limits disagree, so $|x|$ has **no derivative at $0$**: the graph has a corner.

!!! warning "Common trap"
    Continuity is *necessary* for differentiability but not *sufficient*. $|x|$ is continuous everywhere but not differentiable at $0$.

## Reading the graph of $f'$

Toggle **Graph of f′(x)** (the dashed amber curve). Where $f$ rises, $f'$ is positive; where $f$ falls, $f'$ is negative; and at peaks and valleys of $f$, $f'$ crosses zero. This is the basis of optimisation: to find a maximum or minimum, solve $f'(x) = 0$.

!!! cs "Why CS cares"
    Training a neural network is gradient descent: repeatedly step *against* the derivative to reduce a loss function. Backpropagation is the chain rule applied systematically. Numerical code also often uses the difference quotient with a small $h$ (finite differences), and choosing $h$ trades truncation error against floating-point round-off.
