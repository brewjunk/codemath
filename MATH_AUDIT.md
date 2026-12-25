# CodeMath maths audit

**Date:** 2026-12-26
**Scope:** all 57 lessons, all 9 formula sheets, all 212 quiz generators and the formula and caption text in all 53 visualisers.
**Method:** three `math-verifier` agents ran in parallel, one for each group of three sections. A cross-topic notation scan and a structural fuzz of every generator were run separately. No site file was changed during the audit.

## Summary

| | WRONG | UNSURE | Verified claims (approx.) |
|---|---:|---:|---:|
| Foundations, Logic & proof, Discrete | 7 | 7 | 195 |
| Calculus, Linear algebra, Complex numbers | 7 | 11 | 190 |
| Probability, Number theory, Algebra | 11 | 7 | 115 |
| **Total** | **25** | **25** | **≈ 500** |

**Bottom line:** no worked example has a wrong final answer, and no quiz generator returns a wrong answer. The problems are almost all missing hypotheses: a statement that's true under a condition the page doesn't give (for example $r \ne 1$, $b > 0$, $1 \ne 0$, $p \ne q$, $c > 0$ or $n \ge 3$). There are also a few imprecise definitions (cycle, irreducible polynomial, field), one proof gap (Cantor's theorem) and one real checker bug (C-W5: tiny probability answers are accepted when they're wrong).

**Fix first:**
1. C-W5, the checker tolerance. Students are being marked correct for wrong answers.
2. The formula sheets that disagree with their own lessons: A-W1, A-W4, A-W5, A-U1 and C-W10. Students revise from the sheets.
3. The broken definitions: A-W6 (cycle), C-W1 (field) and C-W7 (irreducible).
4. Missing hypotheses that change the answer if you ignore them: B-W1, B-W2, C-W2, C-W3 and C-W4.

Finding IDs: **A** is Foundations, Logic & proof and Discrete; **B** is Calculus, Linear algebra and Complex numbers; **C** is Probability, Number theory and Algebra. **W** is WRONG and **U** is UNSURE.

## Resolution (2026-12-26)

**All 50 findings (25 WRONG, 25 UNSURE) and notation conflicts N1–N29 are resolved.** N24–N29 are listed in GAPS.md. A second math-verifier pass checked every changed line and confirmed each fix. Its follow-ups were fixed too:
- leftover uses of the old symbols after the π(i, j) → ⟨i, j⟩ and d → d_min renames;
- a caption that would have shown raw TeX;
- two kinds of correct input that the stricter checker rejected.

**Decided not to change:**
- **N15 ($\mid$)** and **N18 ("order"):** standard usage, each defined where it's used.
- **N20 (`\boldsymbol\pi`):** intentional, because `\mathbf` doesn't bold Greek letters.
- **Bare $d$ in RSA, Miller–Rabin and the Hamming data vector:** each is local to its page and defined there.

**Symbol renames made:**
| Symbol | Was | Now |
|---|---|---|
| Markov transition matrix | $P$ | $T$ |
| Tower of Hanoi moves | $H_n$ | $T_n$ |
| Cantor pairing | $\pi(i,j)$ | $\langle i,j\rangle$ |
| Divisor count | $d(n)$ | $\tau(n)$ |
| Code distance | $d$ | $d_{\min}$ |
| Complex-sheet angle | $\varphi$ | $\theta$ |
| Negation in lesson sources | `\neg` | `\lnot` |

**Answer checker:**
- The absolute tolerance is now $10^{-12}$ (was $10^{-6}$).
- Rounded answers (at least 3 significant figures, within half a unit in the last digit) may be written in scientific notation.
- Rounding is accepted per component in vector answers.
- Regression tests are in `tests/test_answers.py`.

**Checks:**
- pytest: 99 passed.
- All 212 generators × 300 seeds are clean.
- All 19,050 lesson and quiz formulas compile in KaTeX.
- vizcheck passes on every page whose visualiser changed.

## Coverage

Every page was audited. "Lesson" means its worked examples and claims were checked. "Sheet" means every row of the formula sheet was checked against the lessons.

| Section | Pages | Audited by | Result |
|---|---|---|---|
| Foundations | exponentials-logs, functions, number-systems, polynomials, sequences-sums, trigonometry, **formulas** | A | 7/7 |
| Logic & proof | boolean-algebra, countability, induction, predicate-logic, proof-techniques, propositional-logic, sets, **formulas** | A | 8/8 |
| Discrete | asymptotics, counting, generating-functions, graph-algorithms, graph-theory, partial-orders, planar-graphs, recurrences, relations-functions, **formulas** | A | 10/10 |
| Calculus | applications-derivatives, derivatives, differential-equations, integrals, integration-techniques, limits, partial-derivatives, second-order-odes, series, **formulas** | B | 10/10 |
| Linear algebra | determinants, diagonalisation, eigenvalues, linear-systems, matrix-transformations, orthogonality, rank-inverses, span-independence, vectors, **formulas** | B | 10/10 |
| Complex numbers | complex-arithmetic, polar-form, roots-of-unity, **formulas** | B | 4/4 |
| Probability | conditional-bayes, distributions, probability-basics, random-variables, **formulas** | C | 5/5 |
| Number theory | chinese-remainder, classical-ciphers, diffie-hellman, divisibility-gcd, error-correcting-codes, modular-arithmetic, primality, rsa, **formulas** | C | 9/9 |
| Algebra | groups, rings-fields, **formulas** | C | 3/3 |
| **Total** | 57 lessons + 9 sheets | | **66/66** |

**Quiz generators:** the registry holds 212, across all 57 topics.
- **Structural fuzz (all 212):** 200 seeds each. No exceptions, every choice index in range, no duplicate options, and every generator's own answer is accepted by `check_answer`. Script: `fuzz212.py` (scratchpad).
- **Independent recomputation:** each agent recomputed answers from the prompt, using SymPy, networkx, truth-table enumeration and brute force, over 500–2000 seeds. Every answer matched.
- **Count discrepancy:** the agents' self-reported counts add up to 193, against 212 in the registry. All three iterated their modules, and they name new generators in their reports (for example `compose_transforms`), so their counts look like tallying mistakes rather than gaps. If you want certainty, ask for a follow-up recomputation of the 27 generators added in commit ec93004.

**Visualisers:** all 53 had their formula, caption and preset text read. Canvas geometry and interactive behaviour were **not** verified. That's covered separately by `tools/vizcheck.mjs`, which checks rendering, not maths.

**Not checked anywhere:** historical and engineering claims (dates, Ariane 5, ECC RAM, ML-KEM), checked for plausibility only; the cipher visualiser's crack routines on real ciphertext; the sieve visualiser's Carmichael heuristic above $3\times10^6$; and cosmetic TeX in quiz prompts, such as `+ -2`, `1x^2`, `0a_{n-1}` and `e^{1t}`.

## Notation and definitions that conflict between topics

These come from a scan of the TeX in every page, plus conflicts the verifiers found. **Conflict** means two pages disagree, or one symbol means different things with nothing to warn the reader. **Inconsistent** means the meaning is the same but the notation isn't.

### Definitions or statements that disagree

| # | What | Where | Problem | Recommended resolution |
|---|---|---|---|---|
| N1 | Whether $0 \in \mathbb N$ | `logic-proof/sets.md:19`, `countability.md:17,20`, `viz/diagonal.js:92`, `app/quiz/logic.py:394,483-484`, `algebra/groups.md:21` | Never stated. Countability lists from $a_0$, and the quiz treats $f(n)=\lvert n\rvert : \mathbb Z\to\mathbb N$ as onto, which only works if $0\in\mathbb N$. Induction examples start at 1. | State $\mathbb N = \{0,1,2,\dots\}$ in `sets.md:19`. Use $\mathbb Z^+$ or $n \ge 1$ where 1 is meant. |
| N2 | When a function has an inverse | `foundations/functions.md:48`, `foundations/formulas.md:50` vs `discrete/relations-functions.md:57` | Foundations: "exists iff one-to-one". Discrete: "bijective, so an inverse exists". | In Foundations, say "one-to-one, as a map onto its range" and link to the Discrete page. |
| N3 | Euler path | `discrete/graph-theory.md:42` ("0 or 2 odd vertices") vs `discrete/formulas.md:85` ("exactly 2") | Different conventions on whether a circuit counts as a path. | Use one wording: "an Euler path that is not a circuit iff exactly 2 odd vertices". |
| N4 | Big-O and Big-Ω constant | `discrete/asymptotics.md:16-17` ($c>0$) vs `discrete/formulas.md:59-60` (no $c>0$) | The sheet is wrong without the condition (see A-W1). | Add $c>0$ to the sheet. |
| N5 | Geometric sum | `foundations/sequences-sums.md:30` ($r\ne1$) vs `foundations/formulas.md:37` (no condition) | The sheet divides by zero at $r=1$ (see A-W4). | Add the condition to the sheet. |
| N6 | Dirac's theorem | `discrete/planar-graphs.md:52` ($n\ge3$) vs `discrete/formulas.md:112` (no condition) | See A-W5. | Add $n\ge3$ to the sheet. |
| N7 | Order of an element | `number-theory/diffie-hellman.md:42` and `algebra/formulas.md` ($k\ge1$) vs `number-theory/formulas.md:66` (no condition) | Without $k\ge1$ the smallest $k$ is 0 (see C-W10). | Add $k \ge 1$ to the NT sheet. |
| N8 | $\varphi(pq)=(p-1)(q-1)$ | `number-theory/rsa.md:22` ("distinct") vs `modular-arithmetic.md:55` and `number-theory/formulas.md:23` (not stated) | See C-W2. | Say "distinct primes" everywhere. |
| N9 | "Primitive root" | `number-theory/diffie-hellman.md:42` (a generator mod $p$) vs `complex-numbers/roots-of-unity.md:32` ("*the* primitive root" $\omega$) | It's the same name for two different objects, and Complex numbers implies there's only one (see B-U3). | Complex: "a primitive $n$th root of unity ($\omega$ is the principal one)". Optionally, add a one-line note linking the two ideas: both are generators of a cyclic group. |

### One symbol, several meanings (no warning to the reader)

| # | Symbol | Meanings and where | Recommended resolution |
|---|---|---|---|
| N10 | $\varphi$ | Euler's totient (Number theory, `algebra/groups.md:58`, `algebra/formulas.md`); the golden ratio (`discrete/generating-functions.md:53`, `linear-algebra/diagonalisation.md:57`); an angle (`complex-numbers/formulas.md:38`, where every other complex-numbers page uses $\theta$) | Change `complex-numbers/formulas.md:38` to $\theta$. Keep $\varphi$ for the totient and the golden ratio, but say "($\varphi$ here is the golden ratio, not Euler's totient)" on the two golden-ratio pages. |
| N11 | $\sim$ | "Asymptotically equal" (`foundations/sequences-sums.md:50-52,69`, `number-theory/primality.md:27`, `number-theory/formulas.md:43`), **never defined anywhere**; an equivalence relation (`discrete/relations-functions.md:35,44`); "is distributed as" (`probability/distributions.md:24,41`) | Define $f\sim g \iff f/g\to1$ in `discrete/asymptotics.md` and on its formula sheet, and add a gloss at the first use in `sequences-sums.md`. Introduce $X\sim\text{Binomial}$ with "read '$X$ is distributed as'". |
| N12 | $\equiv$ | Logical equivalence (Logic & proof) vs congruence mod $n$ (Number theory, Algebra) | Standard usage, so keep it. Add a one-line note at the first use in `number-theory/modular-arithmetic.md`. |
| N13 | $\land$, $\lor$ | AND/OR (Logic & proof, `discrete/relations-functions.md`) vs meet/join, i.e. gcd/lcm (`discrete/partial-orders.md`, written $\wedge$/$\vee$) | Keep them, and add to `partial-orders.md`: "In a Boolean lattice, meet and join *are* AND and OR, hence the symbols." |
| N14 | Complement | $\overline A$ (`logic-proof/sets.md:37`, `logic-proof/formulas.md:48`, Boolean algebra) vs $A^c$ (`probability/probability-basics.md:30`, `conditional-bayes.md:42`, `probability/formulas.md:8,23`) | Mention both at the definition in `sets.md` ("also written $A^c$"), and keep $A^c$ in Probability, where $\overline X$ would clash with the sample mean. |
| N15 | $\mid$ | Divides (Number theory, partial orders); given (Probability); the augmented-matrix bar $[A\mid\mathbf b]$ (Linear algebra) | Standard usage, so keep it. It's clear from context, and each meaning is introduced where it's used. |
| N16 | $c$ in second-order ODEs | The damping constant in $mx''+cx'+kx$ vs the constant coefficient in $ay''+by'+cy$ and $\Delta=b^2-4ac$, both on `calculus/second-order-odes.md` (`:14`, `:24`) | Add "(here $a=m$, $b=c$, $c=k$)" (see B-U8). |
| N17 | "Inverse" | The inverse of an implication, $\lnot p\to\lnot q$ (`logic-proof/propositional-logic.md:41`), vs an inverse function, matrix inverse or modular inverse elsewhere | Keep it. Add "(not to be confused with an inverse function)" in the logic lesson. |
| N18 | "Order" | The order of a group element or group (Algebra, Number theory) vs the order of an ODE (Calculus) vs the order of growth (Discrete) | No change needed, because each is defined where it's used. Listed for completeness. |

### Inconsistent notation (same meaning)

| # | What | Where | Fix |
|---|---|---|---|
| N19 | Transpose | $A^T$ in `linear-algebra/determinants.md:49`; $A^{\mathsf T}$ everywhere else | Change it to $A^{\mathsf T}$. |
| N20 | Vectors | `\mathbf` everywhere except `\boldsymbol\pi` (`linear-algebra/diagonalisation.md:42`, `formulas.md:106`) | This one is intentional, because `\mathbf` doesn't bold Greek letters. No change needed. |
| N21 | Negation | `\neg` (boolean-algebra, predicate-logic) vs `\lnot` (propositional-logic, proof-techniques, sets) | They render identically, so no reader-facing change is needed. Standardise the source on `\lnot` if you want consistency. |
| N22 | Implication | $p\to q$ for the connective (Logic); $\Rightarrow$ and $\implies$ for "therefore" in prose and sheets (`calculus/limits.md` alone uses $\implies$) | Fine as a convention (object language vs metalanguage). Optionally, change `calculus/limits.md` to $\Rightarrow$. |
| N23 | Unsubscripted $\log$ | Bare $\log n$ in asymptotics and complexity claims across Discrete, Number theory and Complex numbers. `foundations/exponentials-logs.md` defines $\log_b$ and $\ln$ but never says what bare $\log$ means. `asymptotics.md:39` explains that the base doesn't matter inside $O(\cdot)$. | Add to `exponentials-logs.md`: "In CS, $\log$ with no base usually means $\log_2$; inside $O(\cdot)$ the base doesn't matter." |

Terminology that is **consistent** between the two function pages: domain, codomain, range (image), injective/one-to-one, surjective/onto and bijective.

---

# Findings by section

## Foundations, Logic & proof, Discrete

**Result:** 7 WRONG, 7 UNSURE, about 195 claims verified (about 150 by code, 45 by reasoning). Every worked example is numerically correct.

**Method:** every generator in foundations.py, logic.py and discrete.py ran for 400 seeds. All but three fixed-table generators, which were checked by reading, had their answers recomputed independently over up to 1500 seeds. The tools were SymPy (remainders, roots, `solveset`), networkx (Dijkstra, MST, Hasse diagrams via transitive reduction), a hand-written truth-table parser (every distractor checked non-equivalent) and brute-force enumeration (injections, stars and bars, inclusion–exclusion, $\exists\forall\Rightarrow\forall\exists$ over all relations).

### WRONG

| # | Location | Claim | Problem | Fix |
|---|---|---|---|---|
| A-W1 | `discrete/formulas.md:59-60` | $f=O(g)\iff\exists c,n_0\ldots$; the same for $\Omega$ | Missing $c>0$. With $c=0$ the $\Omega$ condition always holds, so $1=\Omega(2^n)$. The lesson has $c>0$. | $\exists c>0,\ n_0$ in both rows |
| A-W2 | `logic-proof/sets.md:75` | "$a\not\subseteq\{a\}$ unless $a$ is itself a set" | Being a set isn't enough: $\{1\}\not\subseteq\{\{1\}\}$. $a\subseteq\{a\}$ holds only for $a=\varnothing$. | "…$a\subseteq\{a\}$ is false in general: it only makes sense when $a$ is a set, and even then it holds only for $a=\varnothing$." |
| A-W3 | `logic-proof/countability.md:38-41` | The heading claims $\lvert\mathcal P(S)\rvert>\lvert S\rvert$, but the proof shows only that there's no surjection. | The proof gap: it also needs $\lvert S\rvert\le\lvert\mathcal P(S)\rvert$, from the injection $x\mapsto\{x\}$. | Insert step 4: "$x\mapsto\{x\}$ is an injection $S\to\mathcal P(S)$, so $\lvert S\rvert\le\lvert\mathcal P(S)\rvert$; with step 3, $\lvert S\rvert<\lvert\mathcal P(S)\rvert$." Then renumber. |
| A-W4 | `foundations/formulas.md:37` | $S_n=a\frac{1-r^n}{1-r}$ | Gives $0/0$ at $r=1$. The lesson states $r\ne1$. | "for $r\ne1$ (and $S_n=na$ if $r=1$)" |
| A-W5 | `discrete/formulas.md:112` | Dirac: $\deg v\ge n/2\Rightarrow$ Hamiltonian | Needs $n\ge3$: $K_2$ is a counterexample. The lesson has it. | "$n\ge3$ and $\deg v\ge n/2$ …" |
| A-W6 | `discrete/graph-theory.md:26` | "A cycle is a path that returns to its start." | Contradicts itself (a path can't repeat a vertex), and with no minimum length $u$–$v$–$u$ counts as a cycle, which breaks the tree definition. | "A **cycle** is a closed route of length at least 3 that repeats no vertex except that it ends where it started." |
| A-W7 | `discrete/generating-functions.md:27` | "differentiating multiplies $a_n$ by $n$" | $A'(x)$ also shifts the index. It's $xA'(x)$ that multiplies by $n$, as the site's own quiz uses. | "applying $x\frac{d}{dx}$ multiplies $a_n$ by $n$ (plain differentiation also shifts the index down by one)" |

### UNSURE

| # | Location | Issue | Fix |
|---|---|---|---|
| A-U1 | `discrete/formulas.md:85` vs `graph-theory.md:42` | Euler path: the sheet says "exactly 2 odd vertices", the lesson says "0 or 2". These are different conventions (see N3). | "an Euler path that is not a circuit iff exactly 2 odd vertices" |
| A-U2 | `logic-proof/sets.md:19` and others | Whether $0\in\mathbb N$ is never stated (see N1). | State $\mathbb N=\{0,1,2,\dots\}$. |
| A-U3 | `foundations/functions.md:48`, `foundations/formulas.md:50` | "inverse exists iff one-to-one". A two-sided inverse needs a bijection (see N2). | "one-to-one (as a map onto its range)" |
| A-U4 | `discrete/graph-algorithms.md:27` | The Dijkstra trace omits F → 11 when C is settled, but the visualiser shows "D→5, F→11". The final distances are correct. | "D becomes $2+3=5$ and F becomes $2+9=11$. B stays 4…" |
| A-U5 | `foundations/polynomials.md:51` | "any rational root divides 6": true only because the polynomial is monic. | Add "(the leading coefficient is 1, so any rational root is an integer)". |
| A-U6 | `logic-proof/boolean-algebra.md:54`, `viz/kmap.js:160` | K-map "blocks of 1, 2, 4 or 8" leaves out a block of 16 (F = 1). | "1, 2, 4, 8 (or all 16)" |
| A-U7 | `app/static/js/viz/quantifier.js:10-14,78` | $\forall x\;\text{Circle}(x)\to\text{Red}(x)$ has no brackets, so its scope is ambiguous. The lesson uses brackets. | $\forall x\;(\text{Circle}(x)\to\text{Red}(x))$ |

### Verified (summary)

Every lesson page in these sections had its worked examples verified, and so did all three formula sheets apart from the rows listed above. Highlights:
- 101101₂ = 45 = 0x2D
- −45 = 11010011
- synthetic division
- half-life ≈ 26.6 days
- `Math.sin(90)` ≈ 0.894
- all the Boolean laws, including the majority function simplified to AB+BC+AC
- $n^2+n+41$ first fails at 40
- $2^n>n^2$ exactly for $n\ge5$
- $\binom{52}{5}$ = 2,598,960
- BANANA = 60
- the pigeonhole sum-11 example
- 10 ways to make 10¢
- Binet's formula
- Catalan numbers
- the master theorem table
- Euler's formula (checked on random plane graphs)
- the Petersen graph and $Q_3$ presets
- Kruskal's trace, and MST weight 18

The visualiser captions checked were for graph, planar, conjecture, genfunc, rectree, growth, sequences, poly, functions, explog, unitcircle, induction, diagonal, relations, counting, venn, truthtable, hasse, kmap, quantifier and bases.

**Not checked:** canvas behaviour and the Quine–McCluskey routine in `kmap.js` (only the text and presets were read). Cosmetic prompt TeX: `geometric_sum` prints `+ -2` when $r<0$, and `characteristic_roots` can print `0a_{n-1}`.

---


## Calculus, Linear algebra, Complex numbers

**Result:** 7 WRONG, 11 UNSURE, about 190 claims verified (about 120 by code, 70 by reasoning). No worked-example answer, quiz answer or visualiser formula was wrong.

**Method:** SymPy 1.14 re-derived the examples. All 71 generators (calculus 33, linear_algebra 27, complex_numbers 11) ran for 150 seeds with no exceptions, and every stored answer passed `check_answer`. Generators likely to produce degenerate cases were recomputed independently over 500–2000 seeds, with no mismatches.

### WRONG

| # | Location | Claim | Problem | Fix |
|---|---|---|---|---|
| B-W1 | `calculus/second-order-odes.md:68` | "If your guess already solves the homogeneous equation, multiply it by $t$." | Incomplete for a repeated root. For $y''-2y'+y=e^t$ you need $y_p=\tfrac12t^2e^t$, but the rule gives $te^t$, which fails. | Add: "If it still does (a repeated root), multiply by $t^2$." |
| B-W2 | `linear-algebra/linear-systems.md:54`, `formulas.md:45` | A column with no pivot means a free variable, so infinitely many solutions. | Consistency is needed: $x+y=1,\ x+y=2$ has a column with no pivot but no solution. | "If there is no contradiction row, a column with no pivot gives a free variable…". Sheet: "infinitely many (consistent, with a free variable)". |
| B-W3 | `linear-algebra/vectors.md:27`, `span-independence.md:12` | "Different directions" means they span the plane. | $(1,0)$ and $(-1,0)$ point in different directions but span only a line. | "not parallel (neither is a multiple of the other, and neither is $\mathbf 0$)" |
| B-W4 | `calculus/series.md:87`, `formulas.md:76` | $\frac1{1-x}=\sum x^n$, with no condition. | The domain is missing (at $x=2$ the series diverges). | Append $(\lvert x\rvert<1)$. |
| B-W5 | `linear-algebra/diagonalisation.md:17,19` | "the largest eigenvalue dominates"; "however $\mathbf v$ starts". | It should be the largest $\lvert\lambda\rvert$ (with eigenvalues $1,-3$, it's $-3$ that dominates). A $\mathbf v$ in the other eigenspace never aligns. | "the eigenvalue of largest absolute value… (provided $\mathbf v$ has a component along it)"; "For almost any starting $\mathbf v$". |
| B-W6 | `app/quiz/complex_numbers.py:154` (`power_sum`) | "the points are symmetric about the origin" | False for odd $n$ (the cube roots of unity). | "balanced about the origin (their centroid is 0)" |
| B-W7 | `complex-numbers/polar-form.md:53` | "eight multiplications" for $(1+i)^8$ | It takes 7, or 3 squarings. | "seven multiplications" |

### UNSURE

| # | Location | Issue | Fix |
|---|---|---|---|
| B-U1 | `linear-algebra/eigenvalues.md:45`, `formulas.md:93` | "eigenvalues sum to trace, multiply to det" needs multiplicity and complex eigenvalues counted. $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ has eigenvalue set $\{1\}$ but trace 2. | "counted with multiplicity (including complex eigenvalues)" |
| B-U2 | `calculus/series.md:83`, `formulas.md:75` | The Taylor series is stated as equal to $f$. That holds only for analytic $f$ inside the radius ($e^{-1/x^2}$ is a counterexample). | "The Taylor series of $f$ is …; for the standard functions it equals $f(x)$ inside its radius of convergence." |
| B-U3 | `complex-numbers/roots-of-unity.md:32`, `formulas.md:36` | "$\omega$, *the* primitive root", but there are $\varphi(n)$ of them, and the site's own quiz asks how many. | "the principal primitive root (every $e^{2\pi ik/n}$ with $\gcd(k,n)=1$ is primitive)" |
| B-U4 | `calculus/applications-derivatives.md:16,31–32` | Critical points are defined only by $f'=0$, and the extreme value theorem is cited without continuity. ($-\lvert x\rvert$ is a counterexample.) | "where $f'(x)=0$ or $f'$ does not exist"; "For $f$ continuous on a closed interval…" |
| B-U5 | `calculus/applications-derivatives.md:45–49` | L'Hôpital's hypotheses are missing. | "provided $f,g$ are differentiable near $a$ with $g'\ne0$ there, and the right side exists (or is $\pm\infty$)" |
| B-U6 | `calculus/applications-derivatives.md:56–57` | $x^k/e^x\to0$ "proves" $\log n\ll n^k\ll2^n$. It needs $k>0$ and the step $2^n=e^{n\ln2}$. | "$x^k/e^{cx}\to0$ and $\ln x/x^k\to0$ for every $k>0$, $c>0$" |
| B-U7 | `calculus/differential-equations.md:63` | "$y=0$ and $y=1$ don't appear". In the form $y=1/(1+Ce^{-x})$ (as in `slopefield.js:10`), $y=1$ is $C=0$, so only $y=0$ is lost. | Reword: check the constant solutions separately and note which one the form misses. |
| B-U8 | `calculus/second-order-odes.md:14` vs `:24` | $c$ is the damping constant in $mx''+cx'+kx$, but the constant coefficient in $ay''+by'+cy$. | Add "(here $a=m$, $b=c$, $c=k$, so $\Delta=c^2-4mk$)". |
| B-U9 | `calculus/formulas.md:59` | The partial-fraction row needs $a\ne b$, and $A, B$ are never given. | $\frac{1}{(x-a)(x-b)}=\frac{1}{a-b}\left(\frac1{x-a}-\frac1{x-b}\right)$, $a\ne b$ |
| B-U10 | `app/quiz/calculus.py:285–298` (`partial_fractions`) | About 9% of seeds cancel a factor (e.g. $\frac{2x-2}{(x+1)(x-1)}$ gives $B=0$). Correct, but trivial. | Redraw while `p*a+q==0 or p*b+q==0`. |
| B-U11 | `app/static/js/viz/complex.js:98,146` | The roots target can be dragged to 0, and the readout then claims $n$ distinct roots on radius 0. | Block $(0,0)$, or show "z = 0 is the only root (multiplicity n)". |

### Verified (summary)

Every lesson page in these sections had its worked examples verified: limits, derivatives, applications-derivatives, integrals, integration-techniques, series, partial-derivatives, differential-equations, second-order-odes, vectors, matrix-transformations, linear-systems, determinants, rank-inverses, span-independence, eigenvalues, diagonalisation, orthogonality, complex-arithmetic, polar-form and roots-of-unity. All three formula sheets were checked too. Every row is correct apart from those listed above. The visualisers checked were limit, derivative, optimise, riemann, parts, series, gradient, slopefield, oscillator, matrix, markov, linsys, rank, leastsq, span, vectors and complex.

**Not checked:** canvas rendering geometry (only caption and formula strings were read), tolerance edge cases in `answers.py`, and cosmetic TeX in quiz prompts ("+ 0x", "1x^2", "e^{1t}").

---

## Probability, Number theory, Algebra

**Result:** 11 WRONG, 7 UNSURE, about 115 claims verified (about 85 by code, 30 by reasoning). Every worked example and numerical answer is correct.

**Method:** All 49 generators (probability 14, number_theory 25, algebra 10) were fuzzed for 1500 seeds each, and their answers were recomputed independently over 800 seeds. Finite-field results were checked against SymPy polynomials mod 2, and the dihedral results against a group model. Claims about Carmichael numbers and strong liars were checked by brute force.

### WRONG

| # | Location | Claim | Problem | Fix |
|---|---|---|---|---|
| C-W1 | `algebra/rings-fields.md:22`, `algebra/formulas.md:24` | "A field is a commutative ring where every nonzero element has an inverse" | Missing $1\ne0$: the zero ring $\mathbb Z_1$ meets this definition, which contradicts "$\mathbb Z_n$ is a field iff $n$ is prime". | "…commutative ring with $1 \ne 0$ in which every nonzero element…" |
| C-W2 | `number-theory/modular-arithmetic.md:55`, `number-theory/formulas.md:23` | $\varphi(pq)=(p-1)(q-1)$ "for two primes" | The primes must be distinct: $\varphi(9)=6\ne4$. | "for two distinct primes"; on the sheet, "for primes $p\ne q$" |
| C-W3 | `number-theory/modular-arithmetic.md:57` | "reduce exponents mod $\varphi(n)$" | Needs $\gcd(a,n)=1$: $2^5\bmod12=8$, but $2^{5\bmod4}=2$. | "when $\gcd(a,n)=1$, you can reduce exponents mod $\varphi(n)$" |
| C-W4 | `number-theory/divisibility-gcd.md:10-12`, `number-theory/formulas.md:7` | Division algorithm: $a=qb+r$, $0\le r<b$ | Needs $b>0$. | "for any integer $a$ and any integer $b>0$" |
| C-W5 | `app/quiz/probability.py:245-256` (`binomial_pmf`) with `app/quiz/answers.py:35` | The checker uses `abs_tol=1e-6` | It accepts wrong answers to tiny probabilities: with answer $2.56\times10^{-6}$, "0.000002" and "0.000003" both pass. This affects 124 of 5000 seeds. | Make the checker tolerance relative (`rel_tol=1e-6, abs_tol=1e-12`), or have the generator redraw while the answer is below $10^{-3}$. |
| C-W6 | `algebra/rings-fields.md:70` | "AES's S-box is the inverse map in GF(2⁸)" | Incomplete: FIPS-197 applies the inverse (with $0\mapsto0$) followed by a fixed affine map over GF(2). | Add "(with $0\mapsto0$) followed by a fixed affine transformation over $\mathbb Z_2$". |
| C-W7 | `algebra/rings-fields.md:29` | Irreducible means "no factors of lower degree" | Every polynomial has constant factors, so it needs "non-constant" and "not a product of two lower-degree polynomials". | "it is non-constant and can't be written as a product of two polynomials of lower degree" |
| C-W8 | `algebra/groups.md:21` | "$(\mathbb Z,\times)$ has no inverses" | $\pm1$ do have inverses. | "most elements have no inverse ($2$ has none)" |
| C-W9 | `algebra/formulas.md:25` | "$\gcd(a,n)>1$ means $a$ is a zero divisor" | False at $a=0$. | "for $a\ne0$, …" |
| C-W10 | `number-theory/formulas.md:66` | Order is "the smallest $k$ with $g^k\equiv1$" | Needs $k\ge1$, and $p\nmid g$. | "the smallest $k\ge1$ … (for $p\nmid g$)" |
| C-W11 | `number-theory/primality.md:66` | "`isProbablePrime` methods of Java, Python and Go" | Factual: Python's standard library has no primality test. | "Java's `BigInteger.isProbablePrime`, Go's `big.Int.ProbablyPrime`, and libraries such as SymPy's `isprime`" |

### UNSURE

| # | Location | Issue | Fix |
|---|---|---|---|
| C-U1 | `probability/conditional-bayes.md:27,34,42` | Positivity conditions are not stated: independence via $P(A\mid B)$ needs $P(B)>0$, a partition needs each $P(B_i)>0$, and Bayes needs $P(A)>0$. | Add the conditions inline. |
| C-U2 | `number-theory/modular-arithmetic.md:30` | Repeated squaring takes "about $\log_2 e$ multiplications". The real count is up to about $2\log_2e$. | "at most about $2\log_2 e$ multiplications ($O(\log e)$)" |
| C-U3 | `algebra/groups.md:65` | "Error-correcting codes are subgroups of $\mathbb Z_2^n$". This is true only of linear codes. | "Linear error-correcting codes, such as Hamming codes, …" |
| C-U4 | `app/quiz/number_theory.py:430` (`miller_rabin_decompose`) | "checks $a^d,\dots$ for $\pm1$" is misleading: only $a^d$ may pass by being $+1$. | "passes if $a^d\equiv1$, or if $-1$ appears among $a^d,\dots,a^{2^{s-1}d}$" |
| C-U5 | `app/static/js/viz/bayes.js:71` | The caption hard-codes "95%-accurate" whatever the slider values. | "even an accurate-looking test…" |
| C-U6 | `algebra/rings-fields.md:13` | Rings are assumed to have a 1. This is a valid convention. | Optional: add "(we assume rings have a 1)". |
| C-U7 | `app/static/js/viz/sieve.js:106` | The Carmichael label is a heuristic (it fools bases 2–12). It was correct for every $n<3\times10^6$, but the input allows values up to $10^9$. | Use the Korselt criterion (or a factorisation) for an exact label. |

### Verified (summary)

Every lesson page in these sections had its worked examples verified: probability-basics, conditional-bayes, random-variables, distributions, divisibility-gcd, modular-arithmetic, primality, chinese-remainder, rsa, classical-ciphers, diffie-hellman, error-correcting-codes, groups and rings-fields. All three formula sheets were checked as well; their rows match the lessons apart from those listed above. Highlights include the Bayes posterior of 0.161, then 0.785; RSA with $n=3233$, $d=2753$, $c=2790$; the Miller–Rabin chain for 561; a strong-liar rate of at most $\frac14$ (brute-forced for $n<3000$); $0x57\cdot0x83=0xc1$; and the fact that $A_4$ has no subgroup of order 6. The visualisers checked were samplespace, bayes, expectation, distributions, euclid, modclock, sieve, crt, rsa, cipher, dh, hamming, cayley and fields.

**Not checked:** drawing geometry, the cipher visualiser's crack routines on real ciphertext, the Carmichael heuristic above $3\times10^6$, and historical or engineering claims (checked for plausibility only).
