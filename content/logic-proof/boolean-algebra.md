---
title: Boolean algebra & circuits
summary: Laws of Boolean algebra, logic gates and Karnaugh-map simplification.
visualiser: kmap
quiz: true
---

## Logic as algebra

**Boolean algebra** is propositional logic written like arithmetic, the notation hardware engineers use:

| Logic | Boolean | Gate |
|---|---|---|
| $p \land q$ | $AB$ (product) | AND |
| $p \lor q$ | $A + B$ (sum) | OR |
| $\lnot p$ | $\overline A$ | NOT |
| $\lnot(p \land q)$ | $\overline{AB}$ | NAND |
| $p \oplus q$ | $A\overline B + \overline AB$ | XOR |

Values are $0$ and $1$, and "$1 + 1 = 1$": OR, not addition.

## The laws

| Law | AND form | OR form |
|---|---|---|
| Identity | $A\cdot1 = A$ | $A + 0 = A$ |
| Null | $A\cdot0 = 0$ | $A + 1 = 1$ |
| Idempotent | $AA = A$ | $A + A = A$ |
| Complement | $A\overline A = 0$ | $A + \overline A = 1$ |
| Absorption | $A(A + B) = A$ | $A + AB = A$ |
| Distributive | $A(B + C) = AB + AC$ | $A + BC = (A + B)(A + C)$ |
| **De Morgan** | $\overline{AB} = \overline A + \overline B$ | $\overline{A + B} = \overline A\,\overline B$ |

Every law has a **dual**: swap $\cdot$ with $+$ and $0$ with $1$. Note the second distributive law, which has no counterpart in ordinary arithmetic.

<div class="example" markdown="1">
#### Simplify $F = AB + A\overline B + \overline AB$

1. Factor the first two terms: $AB + A\overline B = A(B + \overline B) = A$.
2. So $F = A + \overline AB$.
3. Distribute: $A + \overline AB = (A + \overline A)(A + B) = A + B$.
4. Three AND gates and an OR became a single OR gate.
</div>

## Sum of products

Any truth table can be written as a **sum of minterms**: OR together one product for each row where $F = 1$. Each **minterm** contains every variable, plain or barred. For example, $m_5 = A\overline BC$ is the row $101$. This is the canonical form, $F = \sum m(\dots)$, but it is usually far from minimal.

## Karnaugh maps

A **K-map** arranges the truth table in a grid using **Gray code** order ($00, 01, 11, 10$), so neighbouring cells differ in exactly one variable. The edges **wrap around**, like a torus.

!!! idea "Key idea"
    Circle rectangular blocks of $1, 2, 4$ or $8$ adjacent 1-cells (or all 16, when $F = 1$). A block of $2^k$ cells eliminates $k$ variables, the ones that change inside it. Cover every 1 with the **fewest, largest** blocks. Each block becomes one product term.

Click cells in the interactive to build a function. The coloured outlines are the groups chosen for the minimal form, and the circuit on the right is drawn from the result. **Don't-cares** (×) are inputs that can never occur, such as BCD codes 10–15. Count them as 1 if it makes a group bigger.

<div class="example" markdown="1">
#### The majority function

1. $F(A, B, C) = 1$ when at least two inputs are 1: $F = \sum m(3, 5, 6, 7)$.
2. On the K-map, $m_7$ pairs with each of $m_3$, $m_5$ and $m_6$.
3. The three groups give $BC$, $AC$ and $AB$.
4. So $F = AB + BC + AC$: 6 literals instead of the 12 in the canonical form.
</div>

!!! warning "Common trap"
    Groups must be rectangles whose sides are powers of two: a block of 3 or an L-shape is not allowed. Forgetting that the map wraps (the left and right columns are adjacent, and so are the four corners in a 4-variable map) misses the biggest groups. Try the *Corners* preset.

!!! cs "Why CS cares"
    Every CPU is built from these gates. Fewer literals means fewer transistors, less power and shorter delays. NAND alone is **universal**: any circuit can be built from NAND gates, which is how real chips are often made. Synthesis tools minimise logic with the Quine–McCluskey algorithm (used here) and its heuristic cousin, Espresso. Bitwise operators `&`, `|`, `^` and `~` in code are this same algebra applied 64 bits at a time.
