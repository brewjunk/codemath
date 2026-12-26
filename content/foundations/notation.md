---
title: Reading maths notation
summary: Σ, ∈, ⌊x⌋, n!, ⇒ and friends, each with the code it stands for.
visualiser: notation
quiz: true
---

## Reading a formula

Maths notation is a compact programming language with no keywords. Every symbol stands for an operation you could write in code. The trick to reading a formula is to say it aloud, one symbol at a time, and ask what each part *does*.

In the interactive, pick a formula and click any part of it. You'll see the English reading and the Python that does the same thing. The tables below are the reference: come back to them whenever a symbol on another page looks unfamiliar.

## Sums, products and counting

| Symbol | Read as | Code |
|---|---|---|
| $\displaystyle\sum_{k=1}^{n} a_k$ | "the sum of $a_k$ for $k$ from $1$ to $n$" | `sum(a[k] for k in range(1, n+1))` |
| $\displaystyle\prod_{k=1}^{n} a_k$ | "the product of $a_k$ for $k$ from $1$ to $n$" | `math.prod(a[k] for k in range(1, n+1))` |
| $a_k$, $x_i$ | "$a$ sub $k$": item $k$ of a sequence | `a[k]` |
| $n!$ | "$n$ factorial": $1\cdot2\cdots n$, and $0! = 1$ | `math.factorial(n)` |
| $\binom nk$ | "$n$ choose $k$" | `math.comb(n, k)` |

The letter under $\Sigma$ is a loop variable. It doesn't exist outside the sum, just as `k` belongs to its loop. Both ends are **inclusive**, unlike Python's `range`.

<div class="example" markdown="1">
#### Evaluate $\displaystyle\sum_{k=1}^{4} k^2$ and $\displaystyle\prod_{j=2}^{4} \frac{j}{j - 1}$

1. The sum runs $k = 1, 2, 3, 4$: $1 + 4 + 9 + 16 = 30$.
2. The product runs $j = 2, 3, 4$: $\frac21\cdot\frac32\cdot\frac43$.
3. Each numerator cancels the next denominator, leaving $\frac41 = 4$. This is called a telescoping product.
</div>

## Numbers and rounding

| Symbol | Read as | Code |
|---|---|---|
| $\mathbb N$ | natural numbers. On this site $\mathbb N = \{0, 1, 2, \dots\}$; $\mathbb Z^+ = \{1, 2, 3, \dots\}$ | `int` with `n >= 0` |
| $\mathbb Z,\ \mathbb Q,\ \mathbb R$ | integers, rationals (fractions), reals | `int`, `Fraction`, `float` (approximately) |
| $\lfloor x\rfloor$ | "floor of $x$": the largest integer $\le x$ | `math.floor(x)` |
| $\lceil x\rceil$ | "ceiling of $x$": the smallest integer $\ge x$ | `math.ceil(x)` |
| $\lvert x\rvert$ | absolute value: the distance from $0$ | `abs(x)` |
| $a \bmod n$ | the remainder when $a$ is divided by $n$ | `a % n` |
| $a \mid b$ | "$a$ divides $b$": $b = ak$ for some integer $k$ | `b % a == 0` (for $a \ne 0$) |
| $a \equiv b \pmod n$ | "$a$ is congruent to $b$ mod $n$": the same remainder | `a % n == b % n` |

Floors of negatives catch people out: $\lfloor -2.5\rfloor = -3$, because $-3$ is the largest integer below $-2.5$. Python's `//` is floor division, so `-5 // 2 == -3`. Note that $a \mid b$ is a *statement*, true or false, while $a/b$ is a *number*.

## Sets

| Symbol | Read as | Code |
|---|---|---|
| $x \in A$, $x \notin A$ | "$x$ is in $A$", "$x$ is not in $A$" | `x in A`, `x not in A` |
| $\{x \in A : P(x)\}$ | "the set of $x$ in $A$ such that $P(x)$" | `{x for x in A if P(x)}` |
| $A \subseteq B$ | "$A$ is a subset of $B$" | `A <= B` |
| $A \cup B,\ A \cap B,\ A \setminus B$ | union, intersection, difference | `A | B`, `A & B`, `A - B` |
| $\lvert A\rvert$ | the size of $A$ | `len(A)` |
| $[a, b],\ (a, b),\ [a, b)$ | intervals: square brackets include the endpoint | `a <= x <= b`, `a < x < b`, `a <= x < b` |
| $A \times B$ | all pairs $(a, b)$ | `itertools.product(A, B)` |

## Logic

| Symbol | Read as | Code |
|---|---|---|
| $\lnot p,\ p \land q,\ p \lor q$ | not, and, or | `not p`, `p and q`, `p or q` |
| $p \Rightarrow q$ | "if $p$ then $q$", "$p$ implies $q$" (also written $p \to q$) | `(not p) or q` |
| $p \iff q$ | "$p$ if and only if $q$" | `p == q` |
| $\forall x \in A,\ P(x)$ | "for all $x$ in $A$, $P(x)$" | `all(P(x) for x in A)` |
| $\exists x \in A,\ P(x)$ | "there exists $x$ in $A$ with $P(x)$" | `any(P(x) for x in A)` |
| $\therefore$, $\blacksquare$ | "therefore"; "end of proof" | |

In maths, $\Rightarrow$ is a claim about truth, not cause. "If $1 = 2$ then the moon is cheese" is *true*, because the "if" part is false. Propositional logic covers this properly.

## Functions and relations

| Symbol | Read as | Code |
|---|---|---|
| $f : A \to B$ | "$f$ from $A$ to $B$": the inputs come from $A$ and the outputs land in $B$ | `def f(x: A) -> B` |
| $x \mapsto x^2$ | "$x$ maps to $x^2$" | `lambda x: x**2` |
| $f \circ g$ | "$f$ after $g$": $(f\circ g)(x) = f(g(x))$ | `lambda x: f(g(x))` |
| $f^{-1}$ | the inverse function, **not** $1/f$ | |
| $:=$ | "is defined as" | `=` (assignment) |
| $\approx$ | approximately equal | `math.isclose(a, b)` |
| $\propto$ | "is proportional to": $y = kx$ for a constant $k$ | |
| $f \sim g$ | asymptotically equal: $f(n)/g(n) \to 1$ | |
| $f \ll g$ | grows much slower: $f(n)/g(n) \to 0$ (Asymptotic notation) | |

<div class="example" markdown="1">
#### Read $\{n \in \mathbb Z^+ : n \mid 12\}$ and list it

1. "The set of positive integers $n$ such that $n$ divides $12$."
2. In code: `{n for n in range(1, 13) if 12 % n == 0}`.
3. The divisors of $12$: $\{1, 2, 3, 4, 6, 12\}$.
</div>

!!! warning "Common trap"
    The same symbol can mean different things in different fields. Watch for these:
    - **$|x|$** is absolute value, $|A|$ is the size of a set, and $a \mid b$ is "divides".
    - **$\equiv$** is congruence in number theory but logical equivalence in logic.
    - **$\log$** is $\log_2$ in algorithms, $\log_{10}$ on calculators, and $\ln$ in pure maths.

    When a page uses a symbol in an unusual way, it says so.

!!! cs "Why CS cares"
    Reading notation is the skill that unlocks papers, textbooks and documentation. Algorithm analyses are written as $\sum$, $\lfloor\cdot\rfloor$ and $O(\cdot)$, and specifications as $\forall$/$\exists$. Machine-learning papers are almost entirely $\sum$, $\prod$ and subscripts. Translating a formula into a loop, and back, is how you check you've understood it.
