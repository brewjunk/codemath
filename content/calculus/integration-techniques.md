---
title: Integration techniques
summary: Substitution, integration by parts and partial fractions.
visualiser: parts
quiz: true
---

## Integration is pattern recognition

Differentiation is mechanical: there's a rule for everything. Integration is not, so you learn to recognise shapes. Three techniques cover most of what you will meet:

| If the integrand looks like… | Try |
|---|---|
| a function of $g(x)$ multiplied by $g'(x)$ | **substitution** |
| a product of two unrelated kinds of function | **integration by parts** |
| a ratio of polynomials | **partial fractions** |

## Substitution: the chain rule backwards

The chain rule says $\frac{d}{dx}F(g(x)) = F'(g(x))\,g'(x)$. Reading it backwards:

$$\int f(g(x))\,g'(x)\,dx = \int f(u)\,du, \qquad u = g(x),\; du = g'(x)\,dx.$$

<div class="example" markdown="1">
#### $\int 2x\cos(x^2)\,dx$

1. Spot the inner function $x^2$ and notice its derivative $2x$ sitting alongside. Let $u = x^2$.
2. Then $du = 2x\,dx$, which replaces the $2x\,dx$ exactly: $$\int 2x\cos(x^2)\,dx = \int \cos u\,du.$$
3. Integrate: $\int \cos u\,du = \sin u + C$.
4. Substitute back: $$\int 2x\cos(x^2)\,dx = \sin(x^2) + C.$$ Check by differentiating: $\frac{d}{dx}\sin(x^2) = 2x\cos(x^2)$. ✓
</div>

For definite integrals, change the limits too: when $x$ runs from $a$ to $b$, $u$ runs from $g(a)$ to $g(b)$.

## Integration by parts: the product rule backwards

The product rule $(uv)' = u'v + uv'$, integrated, rearranges to

$$\int u\,dv = uv - \int v\,du.$$

The interactive shows why this is true geometrically. Draw the curve $(u, v)$ as the variable runs from start to end. The blue area to the left of the curve is $\int u\,dv$, and the amber area below it is $\int v\,du$. Together they fill the big rectangle $u_1 v_1$ minus the small one $u_0 v_0$:

$$\int u\,dv + \int v\,du = \big[uv\big] = u_1v_1 - u_0v_0.$$

Drag the endpoints and the readout confirms the two areas always sum to $[uv]$.

<div class="example" markdown="1">
#### $\int x e^x\,dx$

1. Choose $u = x$, because it gets simpler when differentiated, and $dv = e^x\,dx$, because it's easy to integrate.
2. Then $du = dx$ and $v = e^x$.
3. Apply the formula: $$\int x e^x\,dx = x e^x - \int e^x\,dx.$$
4. The remaining integral is easy: $$\int x e^x\,dx = xe^x - e^x + C = (x-1)e^x + C.$$
</div>

!!! idea "Choosing u: LIATE"
    Pick $u$ as whichever comes first in: **L**ogarithms, **I**nverse trig, **A**lgebraic (powers of $x$), **T**rig, **E**xponentials. $\int \ln x\,dx$ is the surprising case: take $u = \ln x$ and $dv = dx$, which gives $x\ln x - x + C$. It's the third example in the interactive.

## Partial fractions

A rational function whose denominator factors can be split into simple pieces that integrate to logarithms.

<div class="example" markdown="1">
#### $\int \dfrac{1}{x^2 - 1}\,dx$

1. Factor: $x^2 - 1 = (x-1)(x+1)$, and write $\dfrac{1}{(x-1)(x+1)} = \dfrac{A}{x-1} + \dfrac{B}{x+1}$.
2. Multiply through: $1 = A(x+1) + B(x-1)$.
3. **Cover-up**: putting $x = 1$ gives $1 = 2A$, so $A = \tfrac12$. Putting $x = -1$ gives $1 = -2B$, so $B = -\tfrac12$.
4. Integrate each piece: $$\int\frac{dx}{x^2-1} = \tfrac12\ln|x-1| - \tfrac12\ln|x+1| + C = \tfrac12\ln\left|\frac{x-1}{x+1}\right| + C.$$
</div>

!!! warning "Common trap"
    Partial fractions need the degree of the numerator to be **less than** the degree of the denominator. If it isn't, do polynomial long division first.

!!! cs "Why CS cares"
    Computer algebra systems such as SymPy and Mathematica decide integrability with the Risch algorithm, a systematic version of these pattern-matching techniques. Partial fractions also appear in solving recurrences with generating functions, which is how you derive closed forms like Binet's formula for Fibonacci numbers.
