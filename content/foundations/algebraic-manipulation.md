---
title: Algebraic manipulation
summary: Expanding, factorising and completing the square.
visualiser: tiles
quiz: true
---

## Expanding brackets

Multiplication distributes over addition: $a(b + c) = ab + ac$. **Expanding** means applying this until no brackets are left.

For two brackets, every term in the first multiplies every term in the second:

$$(x + 3)(x + 5) = x\cdot x + x\cdot 5 + 3\cdot x + 3\cdot 5 = x^2 + 8x + 15.$$

The interactive draws this as an area. A rectangle with sides $x + a$ and $x + b$ splits into an $x^2$ square, two strips of area $ax$ and $bx$, and an $ab$ block of unit squares.

Three products come up so often that they're worth knowing by heart:

$$(a + b)^2 = a^2 + 2ab + b^2, \qquad (a - b)^2 = a^2 - 2ab + b^2, \qquad (a + b)(a - b) = a^2 - b^2.$$

!!! warning "Common trap"
    $(x + 3)^2$ is **not** $x^2 + 9$. It's $x^2 + 6x + 9$: the two strips $3x$ and $3x$ are part of the square too. Check with $x = 1$: $(1 + 3)^2 = 16$, while $1 + 9 = 10$.

## Factorising

**Factorising** undoes expanding: it writes an expression as a product. There are three methods to try, in this order:

1. **A common factor.** $6x^2 + 9x = 3x(2x + 3)$.
2. **A difference of two squares.** $4x^2 - 25 = (2x)^2 - 5^2 = (2x - 5)(2x + 5)$.
3. **A trinomial, $x^2 + bx + c$.** Find two numbers $m$ and $n$ with $m + n = b$ and $mn = c$. Then $x^2 + bx + c = (x + m)(x + n)$.

For the trinomial, list the factor pairs of $c$. Their signs follow from the signs of $b$ and $c$: if $c > 0$, both numbers have the same sign as $b$; if $c < 0$, they have opposite signs.

<div class="example" markdown="1">
#### Factorise $x^2 - 2x - 15$

1. You need $mn = -15$ and $m + n = -2$.
2. Since the product is negative, the numbers have opposite signs. The factor pairs are $1\times15$ and $3\times5$.
3. $3 + (-5) = -2$, so $m = 3$ and $n = -5$.
4. Answer: $(x + 3)(x - 5)$. Expand to check: $x^2 - 5x + 3x - 15$.
</div>

**When the leading coefficient isn't 1,** as in $6x^2 + 7x + 2$, find two numbers that multiply to $6\cdot2 = 12$ and add to $7$. These are $3$ and $4$. Split the middle term with them, then factor in pairs:

$$6x^2 + 3x + 4x + 2 = 3x(2x + 1) + 2(2x + 1) = (3x + 2)(2x + 1).$$

Factorising is how you solve $p(x) = 0$: a product is zero only when one of its factors is. So $x^2 - 2x - 15 = 0$ means $x = -3$ or $x = 5$.

## Completing the square

Not every quadratic factorises neatly, but every one can be **completed into a square**. Halve the coefficient of $x$, then correct for the extra constant:

$$x^2 + bx + c = \left(x + \frac b2\right)^2 + c - \frac{b^2}{4}.$$

In the interactive's **Complete the square** mode, the $bx$ strip is cut in half and the halves are laid along two sides of $x^2$. The almost-square is missing a corner of area $(b/2)^2$. Adding that corner and then subtracting it again is all this formula does.

<div class="example" markdown="1">
#### Complete the square for $x^2 + 6x + 2$, then solve $x^2 + 6x + 2 = 0$

1. Half of $6$ is $3$, and $3^2 = 9$.
2. $x^2 + 6x + 2 = (x + 3)^2 - 9 + 2 = (x + 3)^2 - 7$.
3. To solve, set it to zero: $(x + 3)^2 = 7$.
4. Take roots, both signs: $x + 3 = \pm\sqrt7$, so $x = -3 \pm\sqrt7$.
5. The vertex of the parabola is at $(-3, -7)$: the smallest value, $-7$, occurs at $x = -3$.
</div>

Doing this to $ax^2 + bx + c$ in general gives the quadratic formula, $x = \dfrac{-b \pm\sqrt{b^2 - 4ac}}{2a}$, from Polynomials. Completing the square also turns up in integration, where $\int\frac{dx}{x^2 + 4x + 13}$ becomes $\int\frac{dx}{(x + 2)^2 + 9}$.

## Algebraic fractions

Algebraic fractions follow the same rules as number fractions.

**To simplify,** factorise the top and bottom, then cancel *common factors*:

$$\frac{x^2 - 9}{x^2 + 5x + 6} = \frac{(x - 3)(x + 3)}{(x + 2)(x + 3)} = \frac{x - 3}{x + 2} \qquad (x \ne -3).$$

The condition $x \ne -3$ matters, because the original expression isn't defined there.

**To add,** use a common denominator: $\dfrac1x + \dfrac1{x + 1} = \dfrac{(x + 1) + x}{x(x + 1)} = \dfrac{2x + 1}{x(x + 1)}$.

!!! warning "Common trap"
    You can only cancel **factors**, never terms. $\frac{x + 3}{x + 2}$ doesn't simplify to $\frac32$: the $x$ is added, not multiplied. With $x = 1$ it's $\frac43$.

!!! cs "Why CS cares"
    Rearranging expressions is how code gets faster. Rewriting `x*x - y*y` as `(x-y)*(x+y)` saves a multiplication. Horner's rule turns $ax^2 + bx + c$ into $(ax + b)x + c$, so it needs one multiplication fewer. In numerical work the form you choose matters: `(x-y)*(x+y)` loses less precision than `x*x - y*y` when $x \approx y$. Symbolic tools such as SymPy's `expand` and `factor` automate all of this.
