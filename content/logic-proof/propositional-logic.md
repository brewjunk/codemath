---
title: Propositional logic
summary: Connectives, truth tables, and when two formulas mean the same thing.
visualiser: truthtable
quiz: true
---

## Propositions and connectives

A **proposition** is a statement that is either true or false: "7 is prime", or "the file exists". Variables $p, q, r$ stand for propositions, and **connectives** build bigger ones:

| Symbol | Name | Read as | True when… |
|---|---|---|---|
| $\lnot p$ | negation | not $p$ | $p$ is false |
| $p \land q$ | conjunction | $p$ and $q$ | both are true |
| $p \lor q$ | disjunction | $p$ or $q$ | at least one is true |
| $p \oplus q$ | exclusive or | $p$ xor $q$ | exactly one is true |
| $p \to q$ | implication | if $p$ then $q$ | *not* ($p$ true and $q$ false) |
| $p \leftrightarrow q$ | biconditional | $p$ iff $q$ | they have the same value |

## Truth tables

A **truth table** lists every combination of truth values, $2^n$ rows for $n$ variables, and evaluates the formula in each row. Type any formula into the interactive. You can use the buttons, or type `!`, `&`, `|`, `->` and `<->`.

## Implication is the tricky one

$p \to q$ is a *promise*: "if $p$ happens, $q$ will too". It is only broken when $p$ happens and $q$ doesn't. If $p$ is false the promise isn't tested, so the implication counts as **true**. This is called *vacuous truth*.

| $p$ | $q$ | $p \to q$ |
|---|---|---|
| T | T | T |
| T | F | **F** |
| F | T | T |
| F | F | T |

So $p \to q \equiv \lnot p \lor q$. Try entering both in the interactive.

From $p \to q$ you can form three related statements:

- its **converse** $q \to p$, which is *not* equivalent;
- its **inverse** $\lnot p \to \lnot q$, which is *not* equivalent (nothing to do with an inverse function);
- its **contrapositive** $\lnot q \to \lnot p$, which **is** equivalent.

## Equivalence, tautology, contradiction

Two formulas are **logically equivalent** ($A \equiv B$) if they have the same truth value in every row. A **tautology** is true in every row (like $p \lor \lnot p$), and a **contradiction** is false in every row. Anything in between is *contingent*.

!!! idea "Key idea"
    Use **De Morgan's laws** to push negation inward, swapping $\land$ and $\lor$:
    $$\lnot(p \land q) \equiv \lnot p \lor \lnot q, \qquad \lnot(p \lor q) \equiv \lnot p \land \lnot q.$$

<div class="example" markdown="1">
#### Negate an implication

1. Simplify $\lnot(p \to q)$.
2. Rewrite the implication: $\lnot(\lnot p \lor q)$.
3. Apply De Morgan: $\lnot\lnot p \land \lnot q$.
4. Double negation gives $p \land \lnot q$. "It's false that rain means wet" says "it rained and it isn't wet".
</div>

<div class="example" markdown="1">
#### Is this argument valid?

1. "If it's a weekday, I work. I'm working. So it's a weekday." That is, $\big((p \to q) \land q\big) \to p$.
2. Look for a row where the premises hold but the conclusion fails: $p = \mathrm F$ and $q = \mathrm T$.
3. In that row both premises are true and the conclusion is false.
4. So the formula isn't a tautology and the argument is **invalid**. This mistake is called *affirming the consequent*.
</div>

!!! warning "Common trap"
    In everyday English, "or" often means *exclusive* or ("tea or coffee?"). In logic, $\lor$ is **inclusive**: $p \lor q$ is true when both are.

!!! cs "Why CS cares"
    Every `if` condition is a propositional formula, and De Morgan's laws let you simplify `!(a && b)` to `!a || !b`. Digital circuits are built from AND, OR and NOT gates, so a truth table is a circuit's specification. SAT solvers, which decide whether a formula can be made true, power hardware verification, scheduling and package-dependency resolution.
