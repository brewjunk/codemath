---
title: Relations & functions
summary: Reflexive, symmetric, transitive; equivalence classes; injective, surjective, bijective.
visualiser: relations
quiz: true
---

## Relations

A **relation** $R$ on a set $A$ is any set of ordered pairs from $A \times A$. Write $a \mathrel R b$ when $(a, b) \in R$. Examples are "$\le$", "divides", "is congruent mod 2" and "is friends with". More generally, a relation **from $A$ to $B$** is any subset of $A \times B$.

There are three equivalent ways to show one:

- **list the pairs**: $\{(1,1), (1,2), (2,2)\}$;
- **a matrix**: put a $1$ in row $a$, column $b$ when $a \mathrel R b$;
- **an arrow diagram**: draw an arrow $a \to b$ for each pair, with a loop for $a \mathrel R a$.

The interactive keeps the matrix and the diagram in sync. Click the matrix cells to add or remove pairs.

## The four properties

| Property | Definition | In the diagram | In the matrix |
|---|---|---|---|
| **Reflexive** | $a \mathrel R a$ for all $a$ | every vertex has a loop | diagonal all $1$ |
| **Symmetric** | $a \mathrel R b \Rightarrow b \mathrel R a$ | every arrow has a partner back | matrix equals its transpose |
| **Antisymmetric** | $a \mathrel R b \land b \mathrel R a \Rightarrow a = b$ | no two-way arrows | no $1$ mirrored across the diagonal |
| **Transitive** | $a \mathrel R b \land b \mathrel R c \Rightarrow a \mathrel R c$ | every two-step path has a shortcut | — |

The interactive names the first pair that breaks each property, which makes it a quick way to build intuition.

## Equivalence relations

A relation that is reflexive, symmetric *and* transitive is an **equivalence relation**. It behaves like "is the same as, in some respect". An equivalence relation splits $A$ into disjoint **equivalence classes**,

$$[a] = \{x \in A : x \sim a\},$$

and every element lies in exactly one class. Try the *mod 2* preset: the classes are the odd numbers and the even numbers.

A relation that is reflexive, **anti**symmetric and transitive is a **partial order**, such as $\le$ or *divides*.

<div class="example" markdown="1">
#### Congruence mod 3 on $\{1, \dots, 7\}$

1. $a \sim b$ iff $3 \mid (a - b)$. Here $3 \mid m$ reads "$3$ divides $m$": $m = 3k$ for some integer $k$.
2. It's reflexive ($3 \mid 0$), symmetric (if $3 \mid (a - b)$ then $3 \mid (b - a)$) and transitive (add the two differences).
3. The classes are $\{3, 6\}$, $\{1, 4, 7\}$ and $\{2, 5\}$, one for each remainder.
</div>

## Functions

A **function** $f: A \to B$ is a relation in which every $a \in A$ has **exactly one** arrow out. $A$ is the domain, $B$ the codomain, and the set of outputs actually hit is the **range** (or image).

| Property | Meaning | Arrow picture |
|---|---|---|
| **Injective** (one-to-one) | $f(a_1) = f(a_2) \Rightarrow a_1 = a_2$ | no two arrows share a target |
| **Surjective** (onto) | every $b \in B$ is $f(a)$ for some $a$ | every element of $B$ is hit |
| **Bijective** | both | a perfect pairing, so an inverse exists |

!!! idea "Key idea"
    For finite sets, an injection $A \to B$ needs $|A| \le |B|$, a surjection needs $|A| \ge |B|$, and a bijection needs $|A| = |B|$. Comparing set sizes *is* finding bijections, which is how we show that some infinite sets are bigger than others.

<div class="example" markdown="1">
#### The codomain matters

1. $f(x) = x^2$ as a function $\mathbb R \to \mathbb R$: $f(-2) = f(2)$, so it's not injective, and $-1$ is never hit, so it's not surjective.
2. As a function $\mathbb R \to [0, \infty)$ it becomes surjective.
3. As a function $[0, \infty) \to [0, \infty)$ it's a bijection, with inverse $\sqrt{x}$.
4. The formula never changed, only the sets around it.
</div>

!!! warning "Common trap"
    Antisymmetric is **not** "not symmetric". The relation $=$ is both symmetric and antisymmetric. The relation $\{(1,2), (2,1), (1,3)\}$ is neither.

!!! cs "Why CS cares"
    Relational databases store relations as tables, literally sets of tuples. Equivalence classes are what union–find maintains (used in Kruskal's algorithm and type inference), and partial orders model dependencies (topological sort, build systems, version control). Hash functions are deliberately non-injective, while encodings and ciphers must be injective so they can be decoded.
