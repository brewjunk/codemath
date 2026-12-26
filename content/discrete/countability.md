---
title: Countability & infinity
summary: Bijections, countable sets and Cantor's diagonal argument.
visualiser: diagonal
quiz: true
---

## Comparing sizes without counting

Two sets have the **same cardinality**, $\lvert A\rvert = \lvert B\rvert$, if there's a **bijection** between them: a perfect one-to-one pairing. For finite sets this is ordinary counting. For infinite sets it leads to surprises.

- $f(n) = 2n$ pairs $\mathbb N$ with the even numbers. A set can be the same size as a proper part of itself.
- $f(x) = \tan(\pi(x - \frac12))$ pairs $(0, 1)$ with all of $\mathbb R$.

## Countable sets

A set is **countable** if it is finite or has a bijection with $\mathbb N$. In other words, you can list its elements $a_0, a_1, a_2, \dots$ so that every element eventually appears.

- $\mathbb Z$: list it as $0, 1, -1, 2, -2, 3, \dots$
- $\mathbb N\times\mathbb N$: walk the anti-diagonals. Switch the interactive to *Enumerate ℕ × ℕ* to watch it. The explicit formula is **Cantor's pairing function** $\langle i, j\rangle = \frac{(i + j)(i + j + 1)}{2} + j$.
- $\mathbb Q$: the same zig-zag lists the positive fractions $q_1, q_2, \dots$, skipping repeats like $\frac24$ (see *Enumerate ℚ⁺*). Then $0, q_1, -q_1, q_2, -q_2, \dots$ lists all of $\mathbb Q$. So there are no more fractions than whole numbers, even though fractions are dense.
- All finite strings over a finite alphabet: list them by length, then alphabetically. So there are only countably many programs, proofs and Python files.

!!! idea "Key idea"
    A countable union of countable sets is countable, and so is a finite product of countable sets. "Countable" means "can be enumerated by a (possibly infinite) loop".

## Cantor's diagonal argument

**Theorem.** The set of infinite binary sequences, and hence $\mathbb R$, is **uncountable**.

**Proof.** Suppose there were a complete list $s_1, s_2, s_3, \dots$ Build a new sequence $d$ by flipping the diagonal: the $k$-th digit of $d$ is the opposite of the $k$-th digit of $s_k$. Then $d$ differs from every $s_k$ in position $k$, so $d$ is not on the list. That contradicts completeness. $\blacksquare$

Press *Add d to the list* in the interactive. Adding $d$ doesn't help, because the new list has a new diagonal and a new missing sequence.

<div class="example" markdown="1">
#### Cantor's theorem: $\lvert\mathcal P(S)\rvert > \lvert S\rvert$

1. Suppose $f: S \to \mathcal P(S)$ were onto.
2. Let $D = \{x \in S : x \notin f(x)\}$, the diagonal again.
3. Since $f$ is onto, $D = f(d)$ for some $d$. Is $d \in D$? If yes, then by definition $d \notin f(d) = D$. If no, then $d \in D$. Either way, a contradiction. So no $f$ is onto, and $\lvert\mathcal P(S)\rvert \ne \lvert S\rvert$.
4. And $x \mapsto \{x\}$ is an injection $S \to \mathcal P(S)$, so $\lvert S\rvert \le \lvert\mathcal P(S)\rvert$. Together with step 3, $\lvert S\rvert < \lvert\mathcal P(S)\rvert$.
5. So there is an endless ladder of infinities: $\lvert\mathbb N\rvert < \lvert\mathcal P(\mathbb N)\rvert < \lvert\mathcal P(\mathcal P(\mathbb N))\rvert < \cdots$
</div>

## Comparing infinite sizes

Write $\lvert A\rvert \le \lvert B\rvert$ when there's an **injection** (a one-to-one map) $A \to B$: $A$ fits inside $B$. Is this a sensible "less than or equal"? The key fact is that it can't go both ways without being equal.

**Cantor–Schröder–Bernstein theorem.** If there are injections $A \to B$ and $B \to A$, then there is a bijection $A \to B$, so $\lvert A\rvert = \lvert B\rvert$.

The proof builds the bijection by following chains of the two maps back and forth. You rarely need it: the point is that two easy injections replace one hard bijection.

<div class="example" markdown="1">
#### $[0, 1]$ and $(0, 1)$ are the same size

1. A bijection between them is fiddly to write down (the endpoints $0$ and $1$ have to go somewhere).
2. But $x \mapsto x$ is an injection $(0, 1) \to [0, 1]$.
3. And $x \mapsto \frac{x + 1}{3}$ is an injection $[0, 1] \to (0, 1)$: its values lie in $[\tfrac13, \tfrac23]$.
4. By Cantor–Schröder–Bernstein, $\lvert[0, 1]\rvert = \lvert(0, 1)\rvert$. The same trick shows $\lvert\mathbb R\rvert = \lvert\mathcal P(\mathbb N)\rvert$.
</div>

<div class="example" markdown="1">
#### Uncomputable functions exist

1. There are countably many programs, because each is a finite string.
2. There are uncountably many functions $\mathbb N \to \{0, 1\}$, by the diagonal argument.
3. So almost every function has **no** program that computes it.
4. Turing's halting problem is a specific example, and its proof is a diagonal argument too (see [Turing machines & decidability](/computation/computability)).
</div>

!!! warning "Common trap"
    "Infinite" does not mean "uncountable". $\mathbb Q$ is dense, since there's a fraction between any two reals, yet it is countable. And the diagonal argument does **not** work for $\mathbb Q$: the flipped decimal $d$ is generally irrational, so it isn't a missing *rational*.

!!! cs "Why CS cares"
    Countability is the root of computability theory. Diagonalisation proves the halting problem undecidable, separates complexity classes (the time hierarchy theorem) and underlies Gödel's incompleteness theorems. It explains why some problems simply cannot be solved by any program, however clever.
