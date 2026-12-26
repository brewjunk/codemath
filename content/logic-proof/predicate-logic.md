---
title: Predicate logic
summary: Quantifiers, nested quantifiers, negation and translating English.
visualiser: quantifier
quiz: true
---

## Predicates and quantifiers

A **predicate** is a statement with variables, such as $P(x)$: "$x$ is prime". It becomes true or false once you plug in a value. **Quantifiers** turn a predicate into a statement about a whole **domain**:

| Symbol | Read as | True when |
|---|---|---|
| $\forall x\; P(x)$ | "for all $x$" | $P$ holds for **every** $x$ in the domain |
| $\exists x\; P(x)$ | "there exists $x$" | $P$ holds for **at least one** $x$ |

To prove $\exists$, show one **witness**. To disprove $\forall$, show one **counterexample**. Edit the objects in the interactive and watch witnesses (green) and counterexamples (red) appear.

!!! idea "Key idea"
    "All $P$ are $Q$" is $\forall x\,(P(x) \to Q(x))$, with **implication**. "Some $P$ is $Q$" is $\exists x\,(P(x) \land Q(x))$, with **and**. Mixing them up is the most common translation error.

Watch for vacuous truth: if there are no circles at all, then "every circle is red" is **true**.

## Negating quantifiers

De Morgan's laws for quantifiers:

$$\lnot\forall x\; P(x) \equiv \exists x\; \lnot P(x), \qquad \lnot\exists x\; P(x) \equiv \forall x\; \lnot P(x).$$

Push the negation inwards, flipping each quantifier as it passes.

<div class="example" markdown="1">
#### Negate "every circle is red"

1. $\lnot\,\forall x\,(\text{Circle}(x) \to \text{Red}(x))$
2. $\equiv \exists x\; \lnot(\text{Circle}(x) \to \text{Red}(x))$
3. $\equiv \exists x\,(\text{Circle}(x) \land \lnot\text{Red}(x))$, using $\lnot(p \to q) \equiv p \land \lnot q$.
4. "Some circle is not red." That is exactly what a counterexample looks like.
</div>

## Nested quantifiers

With two variables, **order matters**:

- $\forall x\,\exists y\; L(x, y)$: "everyone likes someone". Each $x$ may pick a *different* $y$.
- $\exists y\,\forall x\; L(x, y)$: "someone is liked by everyone". A *single* $y$ works for all $x$.

The second implies the first, but not the other way round. In the *Nested quantifiers* grid, $\forall x\,\exists y$ means every row has a ♥, while $\exists y\,\forall x$ means some whole column is ♥.

<div class="example" markdown="1">
#### The definition of a limit, negated ([Limits](/calculus/limits) explains the definition itself)

1. $\lim_{x\to a} f(x) = L$ means $\forall\varepsilon > 0\;\exists\delta > 0\;\forall x\;(0 < \lvert x - a\rvert < \delta \to \lvert f(x) - L\rvert < \varepsilon)$.
2. Negate it, flipping each quantifier: $\exists\varepsilon > 0\;\forall\delta > 0\;\exists x\;(0 < \lvert x - a\rvert < \delta \land \lvert f(x) - L\rvert \ge \varepsilon)$.
3. In words: some tolerance $\varepsilon$ defeats every $\delta$.
</div>

## Rules of inference

Valid argument forms let you derive new statements:

| Rule | From | Conclude |
|---|---|---|
| Modus ponens | $p \to q$, $p$ | $q$ |
| Modus tollens | $p \to q$, $\lnot q$ | $\lnot p$ |
| Hypothetical syllogism | $p \to q$, $q \to r$ | $p \to r$ |
| Universal instantiation | $\forall x\,P(x)$ | $P(c)$ for any $c$ |
| Universal generalisation | $P(c)$ for an *arbitrary* $c$ | $\forall x\,P(x)$ |
| Existential instantiation | $\exists x\,P(x)$ | $P(c)$ for some new name $c$ |

!!! warning "Common trap"
    Two fallacies: **affirming the consequent** (from $p \to q$ and $q$, concluding $p$) and **denying the antecedent** (from $p \to q$ and $\lnot p$, concluding $\lnot q$). "If it rains the grass is wet; the grass is wet; so it rained" is invalid, because a sprinkler would do it.

!!! cs "Why CS cares"
    Database queries are predicate logic: SQL's `WHERE`, `EXISTS` and `NOT EXISTS` are quantifiers over rows. Formal specifications and verification (Hoare logic, loop invariants, TLA+), type systems, Prolog and Datalog are all built on it. Big-O itself is a quantified statement: $\exists c > 0\;\exists n_0\;\forall n \ge n_0\; f(n) \le c\,g(n)$.
