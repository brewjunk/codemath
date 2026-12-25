---
title: Proof techniques
summary: Direct proof, contrapositive, contradiction and counterexample, and why examples are not proof.
visualiser: conjecture
quiz: true
---

## Evidence is not proof

Pick *Conjecture 1* in the interactive and let it hunt. $n^2 + n + 41$ is prime for $n = 0, 1, 2, \dots, 39$: forty cases in a row. Then $n = 40$ gives $1681 = 41^2$.

!!! idea "Key idea"
    No number of examples proves a claim about *all* $n$. But **one counterexample disproves it**. A proof has to cover every case at once, usually by reasoning about a general $n$.

## Quantifiers

Most claims have the form "for all $x$, $P(x)$", written $\forall x\, P(x)$, or "there exists an $x$ with $P(x)$", written $\exists x\, P(x)$. To negate one, swap the quantifier and negate the inside:

$$\lnot\,\forall x\, P(x) \equiv \exists x\, \lnot P(x), \qquad \lnot\,\exists x\, P(x) \equiv \forall x\, \lnot P(x).$$

That's why a single counterexample, an $x$ with $\lnot P(x)$, disproves a "for all".

## Direct proof

To prove $p \to q$, assume $p$ and reason step by step to $q$. Start from the **definitions**: *even* means $n = 2k$, *odd* means $n = 2k + 1$, and *$a$ divides $b$*, written $a \mid b$, means $b = ak$, in each case for some integer $k$. Note that $a \mid b$ is a statement (true or false), while $a/b$ is a number.

<div class="example" markdown="1">
#### The sum of two odd numbers is even

1. Let $m$ and $n$ be odd, so $m = 2a + 1$ and $n = 2b + 1$ for some integers $a$ and $b$.
2. Then $m + n = 2a + 2b + 2 = 2(a + b + 1)$.
3. Since $a + b + 1$ is an integer, $m + n$ is even. $\blacksquare$
</div>

## Contrapositive

$p \to q$ is equivalent to $\lnot q \to \lnot p$. Sometimes the second is much easier to prove. Look for this when the conclusion is a *negative* or awkward statement.

<div class="example" markdown="1">
#### If $n^2$ is even, then $n$ is even

1. A direct proof is awkward, because going from $n^2 = 2k$ to $n$ involves a square root.
2. Contrapositive: *if $n$ is odd, then $n^2$ is odd.*
3. Let $n = 2k + 1$. Then $n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$, which is odd. $\blacksquare$
</div>

## Contradiction

To prove $p$, assume $\lnot p$ and derive something impossible. Then $\lnot p$ can't hold.

<div class="example" markdown="1">
#### $\sqrt2$ is irrational

1. Suppose not: $\sqrt2 = a/b$ with integers $a$ and $b$ that have no common factor.
2. Squaring gives $a^2 = 2b^2$, so $a^2$ is even, and by the example above $a$ is even. Write $a = 2c$.
3. Then $4c^2 = 2b^2$, so $b^2 = 2c^2$, and $b$ is even too.
4. Now $a$ and $b$ share the factor $2$, which contradicts step 1. $\blacksquare$
</div>

## Counterexample and cases

- **Disproof by counterexample:** to refute $\forall n\, P(n)$, exhibit one $n$ where it fails. The interactive does exactly this.
- **Proof by cases:** split into exhaustive cases, such as $n$ even and $n$ odd, and prove each one. For example, $n^2 + n$ is even: if $n = 2k$, then $n^2 + n = 2(2k^2 + k)$; if $n = 2k + 1$, then $n^2 + n = 2(2k^2 + 3k + 1)$.

!!! warning "Common trap"
    Don't prove the converse by accident. If you're asked to show $p \to q$, assuming $q$ and deriving $p$ proves the wrong direction. And "I couldn't find a counterexample" is not a proof. Goldbach's conjecture (Conjecture 3) has been checked up to $4\times10^{18}$ and is still unproven.

!!! cs "Why CS cares"
    Proofs are how you know an algorithm is correct for *all* inputs, not just the ones you tested. Testing can show bugs exist but never that they don't. Loop invariants are induction proofs, the halting problem is a proof by contradiction, and fuzzers and property-based tests are automated counterexample hunters, just like the interactive.
