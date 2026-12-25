---
title: Partial orders
summary: Hasse diagrams, lattices and topological sorting.
visualiser: hasse
quiz: true
---

## What a partial order is

A relation $\preceq$ on a set is a **partial order** if it is:

| Property | Meaning |
|---|---|
| Reflexive | $a \preceq a$ |
| **Antisymmetric** | $a \preceq b$ and $b \preceq a$ $\Rightarrow$ $a = b$ |
| Transitive | $a \preceq b$ and $b \preceq c$ $\Rightarrow$ $a \preceq c$ |

Compare an equivalence relation, which is reflexive, *symmetric* and transitive: it groups things, while a partial order ranks them. Examples: $\le$ on numbers, $\subseteq$ on sets, divisibility $\mid$ on positive integers, and "must happen before" on tasks.

"Partial" means some pairs are **incomparable**. Neither $2 \mid 3$ nor $3 \mid 2$ holds. A **total order** is one where every pair is comparable, like $\le$.

## Hasse diagrams

A **Hasse diagram** draws a partial order with the clutter removed:

- no self-loops (reflexivity is understood);
- no edge implied by transitivity: draw $a$–$b$ only if $b$ **covers** $a$, meaning $a \prec b$ with nothing in between;
- larger elements are drawn higher, so no arrowheads are needed.

For divisors, $b$ covers $a$ exactly when $b/a$ is prime. Pick different $n$ in the interactive: 30 gives a cube, because $30 = 2\cdot3\cdot5$ has three independent prime "switches".

## Special elements and lattices

- **Maximal**: nothing is above it. **Greatest**: it is above everything. A poset can have many maximal elements but at most one greatest.
- An **upper bound** of $\{a, b\}$ is an element above both. The **join** $a \vee b$ is the *least* upper bound, and the **meet** $a \wedge b$ is the *greatest* lower bound. The symbols are borrowed from logic: in the lattice of truth values, or of subsets, meet and join *are* AND and OR.
- A **lattice** is a poset where every pair has a join and a meet.

!!! idea "Key idea"
    In the divisor lattice, join = **lcm** (least common multiple, the smallest number both divide) and meet = **gcd** (greatest common divisor, the largest number dividing both). In the subset lattice, join = **∪** and meet = **∩**. Click two elements in the interactive to see this.

<div class="example" markdown="1">
#### Divisors of 12

1. The elements are $1, 2, 3, 4, 6, 12$.
2. The covering pairs are $1\to2$, $1\to3$, $2\to4$, $2\to6$, $3\to6$, $4\to12$ and $6\to12$: 7 edges.
3. $4$ and $6$ are incomparable. Their join is $\text{lcm}(4, 6) = 12$ and their meet is $\gcd(4, 6) = 2$.
4. The least element is $1$ and the greatest is $12$.
</div>

## Topological sorting

A **topological sort** (or linear extension) lists the elements in an order consistent with $\preceq$: if $a \prec b$, then $a$ comes first. Every finite partial order has one, and usually many.

**Kahn's algorithm:** repeatedly output an element with no remaining predecessors, then remove it. Step through it in *Task order* mode.

<div class="example" markdown="1">
#### Getting ready

1. *wake* has no prerequisites, so it goes first.
2. That frees *shower* and *coffee*. Choose either.
3. Continue until *leave*, which needs *dress*, *pack bag* and *breakfast* all done.
4. One valid order: wake, shower, coffee, dress, breakfast, pack bag, leave.
</div>

!!! warning "Common trap"
    A topological sort exists only if there are **no cycles**. If $a \prec b \prec a$, antisymmetry fails and Kahn's algorithm gets stuck with no ready element. That is exactly how build tools detect circular dependencies.

!!! cs "Why CS cares"
    Build systems (Make, Bazel), package managers, spreadsheet recalculation, course prerequisites and instruction scheduling all topologically sort a dependency graph. Version-control history is a partial order of commits. Distributed systems use "happened-before" (Lamport clocks) because events on different machines may be incomparable.
