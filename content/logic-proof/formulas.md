## Propositional logic

[Lesson →](/logic-proof/propositional-logic)

| | |
|---|---|
| Implication | $p \to q \equiv \neg p \lor q$; false only when $p$ is true and $q$ is false |
| Contrapositive | $p \to q \equiv \neg q \to \neg p$ (the converse $q \to p$ is **not** equivalent) |
| Biconditional | $p \leftrightarrow q \equiv (p \to q) \land (q \to p)$ |
| De Morgan | $\neg(p \land q) \equiv \neg p \lor \neg q,\quad \neg(p \lor q) \equiv \neg p \land \neg q$ |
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
| Negation | $\neg\forall x\,P \equiv \exists x\,\neg P,\quad \neg\exists x\,P \equiv \forall x\,\neg P$ |
| "All $P$ are $Q$" | $\forall x\,(P(x) \to Q(x))$ |
| "Some $P$ is $Q$" | $\exists x\,(P(x) \land Q(x))$ |
| Order matters | $\exists y\,\forall x\,P(x, y) \Rightarrow \forall x\,\exists y\,P(x, y)$, but not conversely |
| Modus ponens / tollens | $p \to q,\ p \vdash q;\quad p \to q,\ \neg q \vdash \neg p$ |

## Sets

[Lesson →](/logic-proof/sets)

| | |
|---|---|
| Inclusion–exclusion | $\lvert A \cup B\rvert = \lvert A\rvert + \lvert B\rvert - \lvert A \cap B\rvert$ |
| Three sets | $\lvert A\cup B\cup C\rvert = \sum\lvert A\rvert - \sum\lvert A\cap B\rvert + \lvert A\cap B\cap C\rvert$ |
| De Morgan | $\overline{A \cup B} = \overline A \cap \overline B,\quad \overline{A \cap B} = \overline A \cup \overline B$ |
| Power set | $\lvert\mathcal P(A)\rvert = 2^{\lvert A\rvert}$ |
| Cartesian product | $\lvert A \times B\rvert = \lvert A\rvert\,\lvert B\rvert$ |
| Difference | $A \setminus B = A \cap \overline B$ |

## Countability & infinity

[Lesson →](/logic-proof/countability)

| | |
|---|---|
| Same size | $\lvert A\rvert = \lvert B\rvert \iff$ there is a bijection $A \to B$ |
| Countable | finite, or in bijection with $\mathbb N$ (listable) |
| Countable sets | $\mathbb N, \mathbb Z, \mathbb Q, \mathbb N\times\mathbb N$, finite strings, programs |
| Uncountable sets | $\mathbb R$, $[0, 1]$, infinite binary sequences, $\mathcal P(\mathbb N)$ |
| Cantor pairing | $\pi(i, j) = \frac{(i + j)(i + j + 1)}{2} + j$ |
| Cantor's theorem | $\lvert\mathcal P(S)\rvert > \lvert S\rvert$ for every set $S$ |

## Proof techniques

[Lesson →](/logic-proof/proof-techniques)

| | |
|---|---|
| Direct | assume $p$, derive $q$ |
| Contrapositive | assume $\neg q$, derive $\neg p$ |
| Contradiction | assume $\neg q$ (with $p$), derive something false |
| Counterexample | one case where $\forall x\,P(x)$ fails |
| Cases | split into exhaustive cases and prove each one |
| Even / odd | $n$ even $\iff n = 2k$; $n$ odd $\iff n = 2k + 1$ |

## Induction

[Lesson →](/logic-proof/induction)

| | |
|---|---|
| Weak induction | prove $P(1)$ and $P(k) \Rightarrow P(k + 1)$; then $\forall n\,P(n)$ |
| Strong induction | prove $P(1)$ and $\big(P(1) \land \cdots \land P(k)\big) \Rightarrow P(k + 1)$ |
| Classic results | $\sum_{i=1}^n i = \frac{n(n+1)}2$, $\;\sum_{i=0}^{n-1}2^i = 2^n - 1$, $\;2^n > n^2$ for $n \ge 5$ |
