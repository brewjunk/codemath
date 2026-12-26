## Propositional logic

[Lesson →](/logic-proof/propositional-logic)

| | |
|---|---|
| Implication | $p \to q \equiv \lnot p \lor q$; false only when $p$ is true and $q$ is false |
| Contrapositive | $p \to q \equiv \lnot q \to \lnot p$ (the converse $q \to p$ is **not** equivalent) |
| Biconditional | $p \leftrightarrow q \equiv (p \to q) \land (q \to p)$ |
| De Morgan | $\lnot(p \land q) \equiv \lnot p \lor \lnot q,\quad \lnot(p \lor q) \equiv \lnot p \land \lnot q$ |
| Distributive | $p \land (q \lor r) \equiv (p \land q) \lor (p \land r)$ |
| Truth table size | $n$ variables give $2^n$ rows |

## Boolean algebra & circuits

[Lesson →](/logic-proof/boolean-algebra)

| | |
|---|---|
| Absorption | $A + AB = A,\quad A(A + B) = A$ |
| Complement | $A + \overline A = 1,\quad A\overline A = 0$ |
| De Morgan | $\overline{AB} = \overline A + \overline B,\quad \overline{A + B} = \overline A\,\overline B$ |
| Useful identity | $A + \overline AB = A + B$ |
| XOR | $A \oplus B = A\overline B + \overline AB$ |
| K-map | a group of $2^k$ cells eliminates $k$ variables; edges wrap |
| Universal gates | NAND alone (or NOR alone) can build any circuit |

## Predicate logic

[Lesson →](/logic-proof/predicate-logic)

| | |
|---|---|
| Negation | $\lnot\forall x\,P \equiv \exists x\,\lnot P,\quad \lnot\exists x\,P \equiv \forall x\,\lnot P$ |
| "All $P$ are $Q$" | $\forall x\,(P(x) \to Q(x))$ |
| "Some $P$ is $Q$" | $\exists x\,(P(x) \land Q(x))$ |
| Order matters | $\exists y\,\forall x\,P(x, y) \Rightarrow \forall x\,\exists y\,P(x, y)$, but not conversely |
| Modus ponens / tollens | $p \to q,\ p \vdash q;\quad p \to q,\ \lnot q \vdash \lnot p$ $\;$ ($\vdash$ reads "therefore": from the premises on the left, conclude the right) |

## Sets

[Lesson →](/logic-proof/sets)

| | |
|---|---|
| Inclusion–exclusion | $\lvert A \cup B\rvert = \lvert A\rvert + \lvert B\rvert - \lvert A \cap B\rvert$ |
| Three sets | $\lvert A\cup B\cup C\rvert = \sum\lvert A\rvert - \sum\lvert A\cap B\rvert + \lvert A\cap B\cap C\rvert$ |
| De Morgan | $\overline{A \cup B} = \overline A \cap \overline B,\quad \overline{A \cap B} = \overline A \cup \overline B$ |
| Power set | $\lvert\mathcal P(A)\rvert = 2^{\lvert A\rvert}$ |
| Russell's paradox | $\{x : x \notin x\}$ is not a set; build subsets $\{x \in A : P(x)\}$ of a known set |
| Cartesian product | $\lvert A \times B\rvert = \lvert A\rvert\,\lvert B\rvert$ |
| Difference | $A \setminus B = A \cap \overline B$ |

## Proof techniques

[Lesson →](/logic-proof/proof-techniques)

| | |
|---|---|
| Direct | assume $p$, derive $q$ |
| Contrapositive | assume $\lnot q$, derive $\lnot p$ |
| Contradiction | assume $\lnot q$ (with $p$), derive something false |
| Counterexample | one case where $\forall x\,P(x)$ fails |
| Cases | split into exhaustive cases and prove each one |
| Even / odd | $n$ even $\iff n = 2k$; $n$ odd $\iff n = 2k + 1$ |

## Induction

[Lesson →](/logic-proof/induction)

| | |
|---|---|
| Weak induction | prove $P(1)$, and $P(k) \Rightarrow P(k + 1)$ for all $k \ge 1$; then $P(n)$ for all $n \ge 1$ |
| Strong induction | prove $P(1)$ and $\big(P(1) \land \cdots \land P(k)\big) \Rightarrow P(k + 1)$ for all $k \ge 1$ |
| Classic results | $\sum_{i=1}^n i = \frac{n(n+1)}2$, $\;\sum_{i=0}^{n-1}2^i = 2^n - 1$, $\;2^n > n^2$ for $n \ge 5$ |

## Structural induction & invariants

[Lesson →](/logic-proof/structural-induction)

| | |
|---|---|
| Structural induction | prove $P$ for each base element, and for each constructor assuming $P$ for its parts |
| Full binary trees | $L = I + 1$; $n$ leaves $\Rightarrow 2n - 1$ nodes; height $h \Rightarrow \le 2^h$ leaves |
| Loop invariant | initialisation, maintenance, and at exit invariant $\land$ $\lnot$condition $\Rightarrow$ result |
| Termination | a variant: a natural number that strictly decreases each iteration |
