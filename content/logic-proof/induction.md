---
title: Induction
summary: Prove it for 1, prove each case gives the next, and every case falls like dominoes.
visualiser: induction
quiz: true
---

## The domino principle

To prove a statement $P(n)$ for every $n \ge 1$:

1. **Base case.** Prove $P(1)$.
2. **Inductive step.** Prove that *for every* $k \ge 1$, if $P(k)$ is true then $P(k+1)$ is true.

Then $P(1)$ holds, so $P(2)$ holds, so $P(3)$ holds, and so on. Every domino falls. Try the *Dominoes* mode and switch off either part: without a base case nothing starts, and with a broken step the chain stops.

The assumption "$P(k)$ is true" is called the **inductive hypothesis**. You aren't assuming what you want to prove. You are proving an implication, $P(k) \Rightarrow P(k+1)$.

## A picture proof

*Odd numbers* mode shows why $1 + 3 + 5 + \cdots + (2n - 1) = n^2$. Each odd number is an L-shaped layer that wraps a $k\times k$ square into a $(k+1)\times(k+1)$ square. The inductive step *is* the amber layer.

<div class="example" markdown="1">
#### Prove $1 + 2 + \cdots + n = \dfrac{n(n+1)}{2}$

1. **Base case** $n = 1$: the left side is $1$ and the right side is $\frac{1\cdot 2}{2} = 1$. ✓
2. **Inductive hypothesis:** assume $1 + 2 + \cdots + k = \frac{k(k+1)}{2}$ for some $k \ge 1$.
3. **Step:** $1 + \cdots + k + (k+1) = \frac{k(k+1)}{2} + (k + 1) = \frac{k(k+1) + 2(k+1)}{2} = \frac{(k+1)(k+2)}{2}$.
4. That's the formula with $n = k + 1$. By induction, it holds for all $n \ge 1$. $\blacksquare$
</div>

!!! idea "Key idea"
    In the inductive step, always **find $P(k)$ inside $P(k+1)$**. Write out the $(k+1)$ case, spot the piece that is the $k$ case, replace it using the hypothesis, then tidy up to the target.

## Not just sums

Induction proves inequalities, divisibility and facts about recursive structures too.

<div class="example" markdown="1">
#### $3$ divides $n^3 - n$ for all $n \ge 1$

1. **Base:** $1^3 - 1 = 0 = 3\cdot 0$. ✓
2. **Hypothesis:** $k^3 - k = 3m$ for some integer $m$.
3. **Step:** $(k+1)^3 - (k+1) = k^3 + 3k^2 + 3k + 1 - k - 1 = (k^3 - k) + 3(k^2 + k)$.
4. $= 3m + 3(k^2 + k) = 3(m + k^2 + k)$, a multiple of 3. $\blacksquare$
</div>

## Strong induction

Sometimes $P(k+1)$ needs more than $P(k)$: it needs *some* earlier case. **Strong induction** lets you assume $P(1), P(2), \dots, P(k)$ all hold when proving $P(k+1)$. The classic example: every integer $n \ge 2$ is a product of primes. (A **prime** is an integer $p \ge 2$ whose only positive divisors are $1$ and $p$.) Either $n$ is prime, or $n = ab$ with $2 \le a, b < n$, and both $a$ and $b$ already have factorisations.

<div class="example" markdown="1">
#### Strong induction: every amount $n \ge 12$ can be paid with 4c and 5c stamps

1. **Base cases:** $12 = 4 + 4 + 4$, $13 = 4 + 4 + 5$, $14 = 4 + 5 + 5$ and $15 = 5 + 5 + 5$.
2. **Step:** let $n \ge 16$, and assume every amount from $12$ to $n - 1$ can be paid.
3. Then $n - 4 \ge 12$, so $n - 4$ can be paid. Add one 4c stamp to pay $n$.
4. We needed $P(n - 4)$, not $P(n - 1)$: that's why this is *strong* induction, and why it needs four base cases.
</div>

## Inequalities

Induction proves inequalities too. The trick is to use the hypothesis once, then show that what's left is big enough.

<div class="example" markdown="1">
#### Prove $2^n > n^2$ for all $n \ge 5$

1. **Base case:** $2^5 = 32 > 25 = 5^2$. (It fails at $n = 4$, where $16 = 16$, so the start matters.)
2. **Hypothesis:** assume $2^k > k^2$ for some $k \ge 5$.
3. **Step:** $2^{k+1} = 2\cdot2^k > 2k^2$. It's enough to show $2k^2 \ge (k + 1)^2$.
4. That's $k^2 \ge 2k + 1$, or $(k - 1)^2 \ge 2$, which holds for every $k \ge 3$.
5. So $2^{k+1} > (k + 1)^2$, and by induction $2^n > n^2$ for all $n \ge 5$. ∎
</div>

!!! warning "Common trap"
    The "all horses are the same colour" fallacy hides a broken step: the argument from $k$ to $k+1$ silently needs $k \ge 2$, so the step from $1$ to $2$ fails. Always check that your inductive step works for the **smallest** $k$, starting right from the base case.

!!! cs "Why CS cares"
    Induction is how you prove recursive code correct. Assume the recursive call works on smaller inputs (the inductive hypothesis) and show the current call is then correct. Loop invariants are induction over iterations, structural induction proves facts about trees, lists and grammars, and solving recurrences like $T(n) = 2T(n/2) + n$ for running times relies on it.
