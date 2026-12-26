## Finite automata

[Lesson →](/computation/finite-automata)

| | |
|---|---|
| DFA | $M = (Q, \Sigma, \delta, q_0, F)$, $\;\delta : Q \times \Sigma \to Q$ |
| Accepts $w$ | $\delta^*(q_0, w) \in F$, where $\delta^*(q, wa) = \delta(\delta^*(q, w), a)$ |
| NFA | $\delta : Q \times \Sigma \to 2^Q$; accepts if **some** run ends in $F$ |
| Subset construction | NFA with $n$ states $\Rightarrow$ DFA with at most $2^n$ states |
| Product construction | $L_1 \cap L_2$, $L_1 \cup L_2$: states $Q_1 \times Q_2$ |
| Complement | swap accepting and non-accepting states (complete DFA only) |

## Regular expressions & the pumping lemma

[Lesson →](/computation/regular-languages)

| | |
|---|---|
| Building blocks | $\varnothing$, $\varepsilon$, $a$, $R \mid S$, $RS$, $R^*$; $\;R^+ = RR^*$, $R? = R \mid \varepsilon$ |
| Precedence | $*$ before concatenation before $\mid$ |
| Kleene's theorem | regular $\iff$ some DFA $\iff$ some NFA $\iff$ some regex |
| Thompson NFA | $O(\lvert R\rvert)$ states; matching in $O(\lvert R\rvert \cdot \lvert w\rvert)$ time |
| Pumping lemma | $L$ regular $\Rightarrow \exists p$: every $s \in L$, $\lvert s\rvert \ge p$, splits as $xyz$ with $\lvert xy\rvert \le p$, $\lvert y\rvert \ge 1$, $xy^iz \in L$ for all $i \ge 0$ |
| Not regular | $a^nb^n$, $ww$ ($w \in \{a, b\}^*$), $a^{n^2}$, balanced brackets |

## Context-free grammars

[Lesson →](/computation/context-free-grammars)

| | |
|---|---|
| CFG | $G = (V, \Sigma, R, S)$, rules $A \to \alpha$ |
| Ambiguous | some string has two or more parse trees (leftmost derivations) |
| Precedence grammar | $E \to E + T \mid T$, $\;T \to T * F \mid F$, $\;F \to (E) \mid a$ |
| Trees for $a + \dots + a$ ($k$ terms) | Catalan $C_{k-1} = \frac1k\binom{2k-2}{k-1}$ |
| Chomsky normal form | $A \to BC$ or $A \to a$; a string of length $n \ge 1$ takes $2n - 1$ steps |
| CYK parsing | $O(n^3)$ for any CFG |
| Closure | union, concatenation, star; **not** intersection or complement |

## Turing machines & decidability

[Lesson →](/computation/computability)

| | |
|---|---|
| Transition | $\delta(q, a) = (b, D, q')$, $D \in \{L, R\}$ |
| Decidable | some TM always halts and answers correctly |
| Recognisable | some TM accepts exactly $L$ (may loop on other strings) |
| Decidable $\iff$ | $L$ and $\overline{L}$ both recognisable |
| Halting problem | $\mathrm{HALT} = \{\langle M, w\rangle : M \text{ halts on } w\}$: recognisable, not decidable |
| Reduction | $A \le B$ and $A$ undecidable $\Rightarrow B$ undecidable |
| Rice's theorem | every non-trivial property of $L(M)$ is undecidable |

## P, NP & NP-completeness

[Lesson →](/computation/complexity)

| | |
|---|---|
| P | decision problems solvable in polynomial time |
| NP | yes-answers checkable in polynomial time from a polynomial-length certificate |
| Inclusion | $\mathrm{P} \subseteq \mathrm{NP}$; $\;\mathrm{P} = \mathrm{NP}$? open |
| Reduction | $A \le_p B$: poly-time $f$ with $x \in A \iff f(x) \in B$ |
| NP-complete | in NP and every NP problem $\le_p$ it |
| Cook–Levin | SAT is NP-complete |
| 3-SAT $\le_p$ Independent Set | one triangle per clause, edges between $x$ and $\neg x$, $k = m$ |
| Complements | independent set of size $k$ $\iff$ vertex cover of size $n - k$ $\iff$ clique of size $k$ in $\overline{G}$ |
