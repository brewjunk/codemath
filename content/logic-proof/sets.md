---
title: Sets
summary: Collections, the operations that combine them, and counting what's inside.
visualiser: venn
quiz: true
---

## What a set is

A **set** is an unordered collection of distinct objects, called its **elements**. Write $x \in A$ when $x$ is an element of $A$. Order and repetition don't matter: $\{1, 2, 2, 3\} = \{3, 1, 2\}$.

Sets are written either by listing, $\{2, 4, 6\}$, or by a rule (set-builder notation), $\{x \in \mathbb Z : x \text{ even}, 0 < x < 8\}$.

| Symbol | Meaning |
|---|---|
| $\varnothing$ | the empty set |
| $A \subseteq B$ | every element of $A$ is in $B$ |
| $\lvert A\rvert$ | the number of elements (cardinality) |
| $\mathbb N, \mathbb Z, \mathbb Q, \mathbb R$ | naturals, integers, rationals, reals (on this site $\mathbb N = \{0, 1, 2, \dots\}$; write $\mathbb Z^+$ for $\{1, 2, 3, \dots\}$) |

!!! note "Russell's paradox: not every rule makes a set"
    Can *any* property define a set? Bertrand Russell (1901) said no. Let $R = \{x : x \notin x\}$, the set of all sets that aren't members of themselves. Is $R \in R$? If it is, it fails the rule, so $R \notin R$. If it isn't, it passes the rule, so $R \in R$. Either way, a contradiction. The fix in modern set theory (the ZF axioms) is that a property can only carve out a **subset of a set you already have**, $\{x \in A : P(x)\}$, never "all $x$ such that". New sets come only from specific rules, such as pairing two sets, taking unions and taking power sets. It's the same self-reference trick as Cantor's diagonal argument and the halting problem.

## Operations

Each operation corresponds to a logical connective on membership:

| Operation | Elements in it | Logic |
|---|---|---|
| $A \cup B$ (union) | in $A$ **or** in $B$ | $\lor$ |
| $A \cap B$ (intersection) | in $A$ **and** in $B$ | $\land$ |
| $A \setminus B$ or $A - B$ (difference) | in $A$ but **not** in $B$ | $\land\lnot$ |
| $\overline A$, $A'$ or $A^c$ (complement; probability uses $A^c$) | in the universe $U$ but not in $A$ | $\lnot$ |
| $A \mathbin\triangle B$ (symmetric difference) | in exactly one | $\oplus$ |

Type any expression into the interactive to shade it, for example `(A ∪ B)' ` or `A ∩ (B − C)`. Fill in the second box to test whether two expressions describe the same set.

!!! idea "Key idea"
    Because set operations mirror the logical connectives, every law of logic gives a law of sets. **De Morgan** becomes
    $$\overline{A \cup B} = \overline A \cap \overline B, \qquad \overline{A \cap B} = \overline A \cup \overline B.$$
    To *prove* a set identity, show that an element belongs to the left side exactly when it belongs to the right side.

## Counting: inclusion–exclusion

Adding $|A| + |B|$ counts the overlap twice, so subtract it once:

$$|A \cup B| = |A| + |B| - |A \cap B|.$$

With three sets, add back the triple overlap:

$$|A \cup B \cup C| = |A| + |B| + |C| - |A \cap B| - |A \cap C| - |B \cap C| + |A \cap B \cap C|.$$

<div class="example" markdown="1">
#### Divisible by 2 or 3

1. How many of $1, \dots, 100$ are divisible by 2 or by 3?
2. Divisible by 2: $50$. Divisible by 3: $33$.
3. Divisible by both, which means by 6: $16$.
4. $50 + 33 - 16 = 67$.
</div>

<div class="example" markdown="1">
#### Divisible by 2, 3 or 5

1. How many of $1, \dots, 100$ are divisible by 2, 3 or 5? Singles: $50$ are divisible by 2, $33$ by 3 and $20$ by 5.
2. Pairs: $16$ are divisible by 6, $10$ by 10 and $6$ by 15.
3. Triple: $3$ are divisible by 30.
4. $|A \cup B \cup C| = 50 + 33 + 20 - 16 - 10 - 6 + 3 = 74$.
</div>

## Power sets and products

The **power set** $\mathcal P(A)$ is the set of all subsets of $A$. Each element is either in a subset or not, so $|\mathcal P(A)| = 2^{|A|}$.

The **Cartesian product** $A \times B = \{(a, b) : a \in A, b \in B\}$ is the set of ordered pairs, with $|A \times B| = |A|\,|B|$. The plane $\mathbb R^2 = \mathbb R \times \mathbb R$ is a Cartesian product.

<div class="example" markdown="1">
#### Power set of $\{a, b, c\}$

1. Size 0: $\varnothing$.
2. Size 1: $\{a\}, \{b\}, \{c\}$. Size 2: $\{a,b\}, \{a,c\}, \{b,c\}$.
3. Size 3: $\{a, b, c\}$.
4. That's $1 + 3 + 3 + 1 = 8 = 2^3$ subsets.
</div>

!!! warning "Common trap"
    $\varnothing \ne \{\varnothing\}$. The first is empty, and the second has one element (which happens to be the empty set). Likewise $a \in \{a\}$ always, but $a \subseteq \{a\}$ is false in general: it only makes sense when $a$ is a set, and even then it holds only for $a = \varnothing$.

!!! cs "Why CS cares"
    SQL is set algebra: `UNION`, `INTERSECT`, `EXCEPT`, and `JOIN` built on Cartesian products. Bitmasks store subsets of a small universe as integers, so `|` is union, `&` is intersection and `~` is complement. Enumerating the $2^n$ subsets is the brute-force core of many search problems. Hash sets, type systems and access-control lists are all sets underneath.
