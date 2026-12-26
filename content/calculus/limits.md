---
title: Limits
summary: What a function approaches, and how continuity is defined.
visualiser: limit
quiz: true
---

## What a limit asks

$\lim_{x\to a} f(x) = L$ means: **as $x$ gets close to $a$, $f(x)$ gets close to $L$.** It says nothing about what happens *at* $a$. The function may be undefined there, or defined as something else entirely.

In the interactive, the blue point comes in from the left ($x = a - d$) and the red point from the right ($x = a + d$). Press **Approach** and watch whether their heights settle on one value.

!!! idea "Key idea"
    The limit exists exactly when **both one-sided limits exist and agree**:
    $$\lim_{x\to a} f(x) = L \iff \lim_{x\to a^-} f(x) = L \;\text{ and }\; \lim_{x\to a^+} f(x) = L.$$

## Four ways it can go

| Example | What happens near $a$ | Limit |
|---|---|---|
| $\dfrac{x^2-1}{x-1}$ at $1$ | a **hole**: undefined at $1$, but both sides approach $2$ | $2$ |
| $\lfloor x \rfloor$ at $1$ | a **jump**: left gives $0$, right gives $1$ | does not exist |
| $\dfrac{1}{x^2}$ at $0$ | **blows up** on both sides | $+\infty$ (not a number) |
| $\sin(1/x)$ at $0$ | **oscillates** between $-1$ and $1$ forever | does not exist |

Try the zoom slider on each. Zooming into a function with a limit makes the graph flatten towards a single height. Zoom into $\sin(1/x)$ and it stays chaotic at every scale.

## Computing limits

If $f$ is continuous at $a$, just substitute: $\lim_{x\to 2}(x^2 + 1) = 5$. The interesting cases are the indeterminate forms such as $\tfrac00$, where substitution tells you nothing and the expression has to be rewritten first.

<div class="example" markdown="1">
#### Cancel the troublesome factor

1. Find $\displaystyle\lim_{x\to 3}\frac{x^2 - 9}{x - 3}$. Substituting $x = 3$ gives $\tfrac{0}{0}$: indeterminate, not "undefined, so no limit".
2. Factor the numerator: $x^2 - 9 = (x-3)(x+3)$.
3. For $x \ne 3$, which is all the limit cares about, cancel: $\dfrac{(x-3)(x+3)}{x-3} = x + 3$.
4. Now substitute: $$\lim_{x\to3}(x+3) = 6.$$
</div>

<div class="example" markdown="1">
#### Limits at infinity

1. Find $\displaystyle\lim_{x\to\infty}\frac{3x^2 + 5x}{2x^2 - 7}$.
2. Divide every term by the highest power, $x^2$: $\dfrac{3 + 5/x}{2 - 7/x^2}$.
3. As $x \to \infty$, $5/x \to 0$ and $7/x^2 \to 0$.
4. So the limit is $\dfrac{3}{2}$, the ratio of the leading coefficients.
</div>

Two standard limits are worth memorising:

$$\lim_{x\to0}\frac{\sin x}{x} = 1, \qquad \lim_{x\to0}\frac{e^x - 1}{x} = 1.$$

## The formal definition: ε and δ

"Gets close" is made precise as a challenge and response. Someone names a tolerance $\varepsilon > 0$ around $L$, and you must find a $\delta > 0$ around $a$ that keeps $f$ inside that tolerance:

$$\forall \varepsilon > 0\;\exists \delta > 0:\quad 0 < |x - a| < \delta \Rightarrow |f(x) - L| < \varepsilon.$$

Switch on **Show ε band and δ** in the interactive. The amber band is $L \pm \varepsilon$, and the blue strip is the widest $\delta$ that works. Shrink $\varepsilon$ and $\delta$ shrinks too, but it never hits zero when the limit exists. For the jump function no $\delta$ works once $\varepsilon < \tfrac12$.

<div class="example" markdown="1">
#### Prove $\lim_{x \to 2}(3x + 1) = 7$ from the definition

1. Given $\varepsilon > 0$, we need $|(3x + 1) - 7| < \varepsilon$.
2. Simplify the gap: $|(3x + 1) - 7| = |3x - 6| = 3|x - 2|$.
3. So we need $3|x - 2| < \varepsilon$, which means $|x - 2| < \varepsilon/3$. Choose $\delta = \varepsilon/3$.
4. Check: if $0 < |x - 2| < \delta$, then $|(3x + 1) - 7| = 3|x - 2| < 3\delta = \varepsilon$. ✓
5. For example, $\varepsilon = 0.03$ needs $\delta = 0.01$: keeping $x$ within $0.01$ of $2$ keeps $3x + 1$ within $0.03$ of $7$.
</div>

## Continuity

$f$ is **continuous at $a$** when three things hold:

1. $f(a)$ is defined,
2. $\lim_{x\to a} f(x)$ exists, and
3. they are equal: $\lim_{x\to a} f(x) = f(a)$.

The starred example $x^2\,(\ast)$ fails condition 3: the limit is $1$ but $f(1) = 3$. That is a *removable* discontinuity, fixed by redefining one point. A jump discontinuity can't be fixed that way.

!!! warning "Common trap"
    "Plug in and get $\tfrac00$" does **not** mean the limit doesn't exist. It means you need algebra (factor, rationalise, or use a standard limit) before you can tell.

!!! cs "Why CS cares"
    Big-O notation is about limiting behaviour: $f(n) = O(g(n))$ says $f(n)/g(n)$ stays bounded as $n \to \infty$. Floating-point code meets limits whenever it evaluates $\tfrac{\sin x}{x}$ or $\tfrac{e^x-1}{x}$ near $0$. At $x = 0$ both are $\tfrac00$, so code must special-case that point. Near $0$, computing $e^x - 1$ directly also cancels away nearly all its digits, which is why libraries provide `expm1`.
