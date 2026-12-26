---
title: Integration techniques
summary: Substitution, integration by parts, partial fractions and trig substitution.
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


## Trigonometric substitution

When you see $\sqrt{a^2 - x^2}$, $\sqrt{a^2 + x^2}$ or $\sqrt{x^2 - a^2}$, substitute a trig function so that a Pythagorean identity removes the square root:

| Expression | Substitute | Identity used |
|---|---|---|
| $\sqrt{a^2 - x^2}$ | $x = a\sin\theta$ | $1 - \sin^2\theta = \cos^2\theta$ |
| $\sqrt{a^2 + x^2}$ | $x = a\tan\theta$ | $1 + \tan^2\theta = \sec^2\theta$ |
| $\sqrt{x^2 - a^2}$ | $x = a\sec\theta$ | $\sec^2\theta - 1 = \tan^2\theta$ |

<div class="example" markdown="1">
#### $\int \dfrac{dx}{\sqrt{4 - x^2}}$

1. The form is $\sqrt{a^2 - x^2}$ with $a = 2$, so let $x = 2\sin\theta$ and $dx = 2\cos\theta\,d\theta$.
2. $\sqrt{4 - 4\sin^2\theta} = 2\cos\theta$.
3. The integral becomes $\int \frac{2\cos\theta}{2\cos\theta}\,d\theta = \int d\theta = \theta + C$.
4. Convert back: $\theta = \arcsin\frac x2$, so the answer is $\arcsin\frac x2 + C$.
</div>

<div class="example" markdown="1">
#### $\int \dfrac{dx}{1 + x^2}$

1. Let $x = \tan\theta$, so $dx = \sec^2\theta\,d\theta$ and $1 + x^2 = \sec^2\theta$.
2. The integral becomes $\int \frac{\sec^2\theta}{\sec^2\theta}\,d\theta = \theta + C = \arctan x + C$.
3. This is where the standard result $\int\frac{dx}{1 + x^2} = \arctan x + C$ comes from.
</div>

**Trig powers.** For $\int\sin^2 x\,dx$ and $\int\cos^2 x\,dx$, use the double-angle identities $\sin^2x = \frac{1 - \cos 2x}{2}$ and $\cos^2x = \frac{1 + \cos 2x}{2}$. So $\int\sin^2x\,dx = \frac x2 - \frac{\sin 2x}{4} + C$.

## Choosing a technique

1. **Is it a standard integral?** Powers, $e^x$, $\frac1x$, $\sin$, $\cos$, $\frac1{1+x^2}$.
2. **Can you simplify first?** Expand, cancel, split a fraction, or use an identity.
3. **Is there a function and its derivative?** Use substitution.
4. **Is it a product of unlike types?** Use integration by parts (choose $u$ with LIATE).
5. **Is it a rational function?** Use partial fractions, after long division if needed.
6. **Is there a square root of a quadratic?** Complete the square, then use a trig substitution.

Some integrals have **no elementary antiderivative** at all: $\int e^{-x^2}dx$ (the bell curve) and $\int\frac{\sin x}{x}dx$ are the famous ones. Those are evaluated numerically or with series.

!!! warning "Common trap"
    Partial fractions need the degree of the numerator to be **less than** the degree of the denominator. If it isn't, do polynomial long division first.

!!! cs "Why CS cares"
    Computer algebra systems such as SymPy and Mathematica combine these pattern-matching techniques with partial implementations of the Risch algorithm, a procedure that decides whether an elementary antiderivative exists. Partial fractions also appear in solving recurrences with generating functions, which is how you derive closed forms like Binet's formula for Fibonacci numbers.
