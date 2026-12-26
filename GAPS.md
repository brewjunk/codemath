# CodeMath gap audit (gap-finder), 2026-12-26

I changed no repo files. All content citations are `file:line` relative to `C:/Users/tombr/CodeMath/content/` unless I give another path. I read every lesson (57) and every formula sheet (9). I used `C:/Users/tombr/CodeMath/MATH_AUDIT.md` only to avoid repeating N1–N23. New notation conflicts start at N24.

**Headline findings**
- **The on-ramp is missing.** The site starts at about the level of someone who has finished school maths. It uses fractions, expanding and factorising, straight lines, absolute value, intervals, n!, floor and ceiling, ∈ and ℝ, and ∀/∃ without ever teaching them.
- **Some sections come too late.** Logic & proof (sets and quantifiers) and Complex numbers sit after Calculus and Linear algebra, but both of those use their notation.
- **Five areas of CS-degree maths are absent:**
  - automata, computability and complexity (P/NP is used but never defined);
  - continuous, joint and limit-theorem probability, plus probability as used in algorithms;
  - statistics;
  - numerical methods and floating-point error;
  - matrix algebra as a lesson.
- **ML maths is mostly missing:** matrix calculus, Lagrange multipliers, SVD/PCA and positive-definite matrices.
- **About 70 formulas have no worked example.** Roughly a dozen lessons have no worked example of their main result.

---

## 1. Sources

All pages loaded unless marked otherwise.

1. MIT, 6.042J Mathematics for Computer Science (OCW, Spring 2015). https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/pages/syllabus/ (US)
2. Stanford, CS103 Mathematical Foundations of Computing. https://web.stanford.edu/class/cs103/ (US)
3. Stanford, CS109 Probability for Computer Scientists. https://web.stanford.edu/class/cs109/ (US)
4. Carnegie Mellon, 15-151 Mathematical Foundations for Computer Science (S25). https://csd.cmu.edu/course/15151/s25 (US)
5. Carnegie Mellon, 15-251 Great Ideas in Theoretical Computer Science. Topics came from the schedule at https://www.cs.cmu.edu/~15251/schedule.html, because the course-info page https://www.cs.cmu.edu/~15251/course-info.html has no topic list. (US)
6. University of Cambridge, Computer Science Tripos Discrete Mathematics (2024–25). https://www.cl.cam.ac.uk/teaching/2425/DiscMath/ (UK)
7. University of Cambridge, Introduction to Probability (2024–25). https://www.cl.cam.ac.uk/teaching/2425/IntroProb/ (UK)
8. University of Cambridge, Information Theory (2024–25). https://www.cl.cam.ac.uk/teaching/2425/InfoTheory/ (UK)
9. University of Oxford, Discrete Mathematics (2025–26). https://www.cs.ox.ac.uk/teaching/courses/2025-2026/discretemaths (UK)
10. University of Oxford, Continuous Mathematics (2023–24). https://www.cs.ox.ac.uk/teaching/courses/2023-2024/ContMath/ (UK)
11. University of Edinburgh, INFR08031 Discrete Mathematics and Probability (2025–26). https://www.drps.ed.ac.uk/25-26/dpt/cxinfr08031.htm (UK)
12. Australian National University, MATH1005 Discrete Mathematical Models (2026). https://programsandcourses.anu.edu.au/2026/course/MATH1005/First%20Semester/3412 (Australia). Its stated prerequisite is senior-school maths, which confirms that universities assume a pre-foundations layer.
13. University of Toronto, CSC165H1 Mathematical Expression and Reasoning for CS. https://artsci.calendar.utoronto.ca/node/75416 (Canada)
14. MIT, 18.01SC Single Variable Calculus. https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/ (US)
15. MIT, 18.02SC Multivariable Calculus. https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/ (US)
16. MIT, 18.06 Linear Algebra. https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/pages/syllabus/ (US)
17. MIT, 18.05 Introduction to Probability and Statistics. https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/syllabus/ (US)
18. MIT, 18.065 Matrix Methods in Data Analysis, Signal Processing and ML. https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/pages/syllabus/ (US). The page has a description only, with no topic list.
19. University of Waterloo, MATH 135 Algebra for Honours Mathematics, from an instructor's page for Fall 2021: https://markwgirard.github.io/academic/teaching/math135_2021 (Canada). This is a secondary source, not the official calendar.
20. *Mathematics for Machine Learning* by Deisenroth, Faisal and Ong. https://mml-book.github.io/. This is a textbook, not a syllabus. A search snippet named it as core reading for Imperial's module 70015, but that page itself would not load (see below).

**Pages that would not load, so I did not use them:**
- Imperial 70015 and 60037 course pages: HTTP 403.
- Auckland COMPSCI 225 outline: redirects to SSO login.
- Cambridge `teaching/2425/MathMforCS/`: 404.
- Oxford ContMath 2024–25 (the URL I tried): 404.
- A Waterloo "scholar" node: redirected to the university homepage.

That leaves 9 institutions (MIT, Stanford, CMU, Cambridge, Oxford, Edinburgh, ANU, Toronto, Waterloo) in 4 countries (US, UK, Australia, Canada).

---

## 2. Coverage matrix

Each row lists a topic, the sources that teach it (by number from section 1), where CodeMath covers it, and a priority. Topics with only one source are included where CodeMath already covers them, or where CodeMath uses the idea without teaching it.

| Syllabus topic | Sources | CodeMath | Priority |
|---|---|---|---|
| Propositional logic, equivalence | 6 (2,6,11,12,13) | logic-proof/propositional-logic | essential |
| Predicate logic, quantifiers | 5 (2,6,11,12,13) | logic-proof/predicate-logic | essential |
| Proof techniques | 8 (1,2,4,6,11,12,13,19) | logic-proof/proof-techniques | essential |
| Induction (weak, strong) | 8 (1,2,4,6,9,11,12,19) | logic-proof/induction | essential |
| Structural/rule induction, invariants, well-ordering | 2 (1,6) | **MISSING** | recommended |
| Sets, power sets, products | 7 (1,2,4,6,9,11,12) | logic-proof/sets | essential |
| Russell's paradox | 2 (6,12) | **MISSING** | optional |
| Functions: injective/surjective/bijective, composition, inverse, image/preimage | 6 (1,2,4,6,9,11) | foundations/functions, discrete/relations-functions (image/preimage missing) | essential |
| Countability, diagonalisation | 4 (2,6,9,13) | logic-proof/countability | essential |
| Relations, equivalence, partial orders, partitions | 5 (1,6,9,11,12) | discrete/relations-functions, partial-orders | essential |
| Counting: rules, permutations, combinations, stars and bars, inclusion–exclusion | 8 (1,3,4,7,9,11,12,17) | discrete/counting, logic-proof/sets | essential |
| Binomial theorem, Pascal | 2 (6,9) | discrete/counting (no worked example) | essential |
| Pigeonhole | 3 (2,9,12) | discrete/counting | essential |
| Floor, ceiling, factorial as defined functions | 1 (9) | used but **never defined** | essential (toolkit) |
| Recurrences | 3 (1,9,12) | discrete/recurrences | essential |
| Generating functions | 1 (9) | discrete/generating-functions | recommended |
| Big-O, asymptotics | 3 (1,9,13) | discrete/asymptotics | essential |
| Stirling, estimating sums and binomials | 2 (1,9) | **MISSING** | recommended |
| Running-time analysis of loops | 2 (1,13) | foundations/sequences-sums, discrete/asymptotics | essential |
| Graphs: paths, trees, connectivity | 6 (1,2,5,9,11,12) | discrete/graph-theory | essential |
| Directed graphs (digraphs), state machines | 2 (1,12) | **MISSING** (only implicit in partial-orders) | essential |
| Colouring, bipartite graphs | 2 (5,9) | discrete/graph-theory | essential |
| Planarity, Euler's formula, Kuratowski | 1 (9) | discrete/planar-graphs | recommended |
| Shortest paths, MST | 2 (5,12) | discrete/graph-algorithms | essential |
| Matchings, stable matching, max flow | 2 (5,12) | **MISSING** | recommended |
| Markov chains, random walks, PageRank | 2 (12,16) | linear-algebra/diagonalisation | recommended |
| Division algorithm, gcd, Euclid, Bézout | 5 (1,6,9,11,19) | number-theory/divisibility-gcd | essential |
| Modular arithmetic, inverses | 6 (1,5,6,9,11,12) | number-theory/modular-arithmetic | essential |
| Fundamental theorem of arithmetic, infinitude of primes | 2 (6,9) | divisibility-gcd, primality | essential |
| Fermat, Euler, totient | 2 (6,9) | modular-arithmetic | essential |
| CRT | 1 (9) | chinese-remainder | recommended |
| Primality testing | 1 (9) | primality | recommended |
| Public-key crypto (DH, RSA) | 3 (5,6,19) | diffie-hellman, rsa | essential |
| Groups | 1 (5) | algebra/groups | recommended |
| Fields and polynomials | 2 (5,19) | algebra/rings-fields, foundations/polynomials | recommended |
| Complex numbers | 1 (19) | complex-numbers/* | recommended |
| Coding theory (channel codes) | 1 (8) | number-theory/error-correcting-codes | recommended |
| Finite automata (DFA/NFA) | 3 (2,5,6) | **MISSING** | essential |
| Regular expressions, Kleene, pumping lemma | 2 (2,6) | **MISSING** | essential |
| Context-free grammars | 1 (2) | **MISSING** | recommended |
| Turing machines, decidability, halting problem | 3 (2,5,13) | **MISSING** (mentioned only, countability.md:50) | essential |
| Complexity: P, NP, reductions, NP-completeness | 3 (2,5,13) | **MISSING** (used at graph-theory.md:65,69; planar-graphs.md:45; primality.md:66) | essential |
| Boolean circuits | 1 (5) | logic-proof/boolean-algebra | covered |
| Limits, continuity | 1 (14) | calculus/limits | essential |
| Differentiation rules | 2 (10,14) | calculus/derivatives | essential |
| Implicit differentiation, derivatives of inverse functions | 1 (14) | **MISSING** (sheet-only row, calculus/formulas.md:24) | recommended |
| Linear approximation, curve sketching, optimisation, Newton's method | 2 (10,14) | applications-derivatives (linear approximation appears on the sheet only) | essential |
| Mean value theorem | 1 (14) | **MISSING** | recommended |
| Related rates | 1 (14) | **MISSING** | optional |
| Definite integral, FTC | 1 (14) | calculus/integrals | essential |
| Areas, volumes, average value | 1 (14) | **MISSING** | optional |
| Numerical integration (midpoint, trapezoid, Simpson) | 2 (10,14) | mentioned only (integrals.md:49,68) | essential |
| Monte Carlo integration | 1 (10) | mentioned only | recommended |
| Integration techniques | 1 (14) | calculus/integration-techniques | essential |
| Improper integrals | 1 (14) | **MISSING**, yet used at series.md:44 and needed by distributions.md:35-39 | essential |
| Parametric and polar curves | 2 (14,15) | **MISSING** | optional |
| Taylor series, Taylor's theorem with remainder | 2 (10,14) | calculus/series (no remainder, no worked Taylor polynomial) | essential |
| Partial derivatives, gradient, chain rule, directional derivative | 2 (10,15) | calculus/partial-derivatives | essential |
| Jacobian, Hessian, differentiation with respect to a vector | 2 (10,20) | **MISSING** | recommended (essential for ML) |
| Taylor in n dimensions, classifying stationary points | 1 (10) | partial (2-D test only) | recommended |
| Convexity | 2 (10,20) | **MISSING** | recommended |
| Lagrange multipliers | 3 (10,15,20) | **MISSING** | recommended |
| Gradient descent | 2 (10,20) | partial-derivatives | covered |
| Multiple integrals | 2 (10,15) | **MISSING** | optional (recommended for joint densities) |
| Line and surface integrals, Green, Stokes | 1 (15) | **MISSING** | optional (not needed for CS) |
| Root finding: bisection, secant, convergence order | 1 (10) | Newton only | recommended |
| Floating point and rounding error | 3 (10,12,13) | foundations/number-systems (representation only, no error analysis) | essential |
| Elimination, LU | 1 (16) | linear-systems (no LU) | recommended |
| Matrix arithmetic (product, transpose, identity) | 3 (12,15,16) | **MISSING as a lesson** (sheet rows linear-algebra/formulas.md:21,24) | essential |
| Column space, rank, null space | 1 (16) | rank-inverses | essential |
| Basis, dimension | 1 (16) | span-independence | essential |
| Least squares, projections, regression | 3 (16,17,20) | orthogonality | essential |
| Gram–Schmidt, QR | 1 (16) | orthogonality | recommended |
| Determinants | 2 (15,16) | determinants | essential |
| Eigenvalues, diagonalisation, matrix powers | 1 (16) | eigenvalues, diagonalisation | essential |
| Symmetric and positive-definite matrices | 2 (16,20) | **MISSING** (one line at diagonalisation.md:24) | recommended |
| Linear transformations, change of basis | 1 (16) | partial | recommended |
| SVD | 3 (16,18,20) | **MISSING** | recommended (essential for ML) |
| PCA | 1 (20) | **MISSING** | recommended |
| Fourier matrix, FFT | 1 (16) | mentioned only (roots-of-unity.md:64) | optional |
| Linear programming, matrix exponential | 1 (16) | **MISSING** | optional |
| Probability axioms, sample spaces | 4 (3,7,11,17) | probability-basics | essential |
| Conditional probability, independence, Bayes, total probability | 4 (3,7,11,17) | conditional-bayes | essential |
| Discrete random variables, pmf, CDF | 3 (7,11,17) | random-variables (CDF missing) | essential |
| Expectation, variance | 4 (3,7,11,17) | random-variables | essential |
| Bernoulli, binomial, geometric, Poisson | 4 (3,7,11,17) | distributions | essential |
| Continuous random variables: uniform, exponential, normal | 4 (3,7,11,17) | distributions (exponential and continuous uniform missing; no continuous expectation) | essential |
| Joint and marginal distributions, independence of random variables, covariance, correlation | 3 (7,11,17) | **MISSING** (Cov used undefined at random-variables.md:52) | essential |
| Markov and Chebyshev inequalities, law of large numbers | 2 (7,17) | **MISSING** | essential |
| CLT | 4 (3,7,11,17) | distributions | covered |
| Moment generating functions | 1 (7) | **MISSING** | optional |
| Estimation: sample mean and variance, bias, MLE | 3 (3,7,17) | **MISSING** | essential |
| Bayesian inference, priors and posteriors | 2 (3,17) | partial (Bayes' theorem only) | recommended |
| Hypothesis testing, p-values, z/t/χ² tests | 1 (17) | **MISSING** (χ² appears only in classical-ciphers.md:43) | recommended |
| Confidence intervals, bootstrap | 2 (3,17) | partial (standard error, distributions.md:52-59) | recommended |
| Logistic regression | 1 (3) | **MISSING** | recommended |
| Information theory, entropy, KL, source coding | 2 (3,8) | **MISSING** (mentioned only, exponentials-logs.md:71) | recommended |
| Randomised algorithms, hashing, probabilistic analysis | 3 (1,3,5) | **MISSING** (mentions only) | essential |
| Pre-foundations school maths (arithmetic, algebra, lines) | assumed as a prerequisite (12) | **MISSING** | essential for this site's audience |

---

## 3. Missing topics

### 3a. The on-ramp verdict

A near-beginner can't start at `foundations/number-systems`. Foundations quietly assumes school algebra:

- **Fractions:** sequences-sums.md:42 ($\frac{36}{99}=\frac4{11}$).
- **Order of operations with negatives:** polynomials.md:62.
- **Expanding brackets:** derivatives.md:29, $(x+h)^2$.
- **Factorising quadratics:** polynomials.md:54, limits.md:37.
- **Solving and rearranging linear equations:** functions.md:55-57, exponentials-logs.md:44.
- **Straight lines and slope:** derivatives.md:10-14, linear-systems.md:10, orthogonality.md:46 ($y=mx+c$).
- **Pythagoras and distance:** vectors.md:31, trigonometry.md:48.
- **Absolute value:** sequences-sums.md:30, never defined.
- **Interval notation:** functions.md:16, never defined.
- **Scientific notation:** number-systems.md:53.
- **Completing the square:** integration-techniques.md:109, never taught.
- **Polynomial long division:** integration-techniques.md:114. Only synthetic division is taught.

A "Start here / Toolkit" section is needed (G1–G7 in the backlog). It should hold:

1. **Arithmetic:** integers and negatives, order of operations, fractions, decimals, percentages, ratio, scientific notation.
2. **Powers, roots and absolute value:** integer, negative and fractional exponents (a preview of the exponent laws), square and n-th roots, surds, $|x|$.
3. **Algebraic manipulation:** expanding, factorising (common factor, difference of squares, quadratics), completing the square, algebraic fractions.
4. **Equations and inequalities:** linear equations, rearranging formulas, 2×2 simultaneous equations, linear inequalities and the sign flip, $|x-a|<r$, interval notation.
5. **Coordinates and straight lines:** the plane, gradient, $y=mx+c$, point–slope form, parallel and perpendicular lines, distance and midpoint, Pythagoras.
6. **Reading mathematical notation:** a glossary topic covering Σ and Π, subscripts, ∈, ℕℤℚℝ, intervals, $|x|$, ⌊⌋ and ⌈⌉, $n!$, ⇒ and ⟺, a preview of ∀/∃, ≈, ∼ (see N11), ≪, ∣ and mod.

### 3b. Ranked missing topics

**Essential**

1. **Toolkit section.** Pre-foundations arithmetic, algebra, lines and notation, as in 3a. Belongs in a new section, `toolkit`.
2. **Matrix algebra.** Matrix product (row times column), identity, transpose, symmetric matrices, powers, non-commutativity, $(AB)^{\mathsf T}$, and inverse basics. Belongs in `linear-algebra`.
3. **Inverse and reciprocal trig.** arcsin, arccos, arctan with their ranges, sec/csc/cot, and atan2. Belongs in `foundations/trigonometry` (extend).
4. **Improper integrals.** $\int_a^\infty$, $\int_{-\infty}^\infty$, the p-integral test and the Gaussian integral value. Belongs in `calculus`.
5. **Continuous random variables.** pdf, CDF, $E$ and Var as integrals, uniform, exponential, standard-normal tables. Belongs in `probability`.
6. **Joint distributions and covariance.** Joint and marginal pmfs, independence of random variables, Cov, correlation, $E[XY]$. Belongs in `probability`.
7. **Concentration and limit theorems.** Markov, Chebyshev, the weak law of large numbers, and a light Chernoff bound. Belongs in `probability`.
8. **Probability in algorithms.** Hashing and collisions, the birthday bound, balls into bins, coupon collector, randomised quicksort, Monte Carlo versus Las Vegas, amplification. Belongs in `probability`.
9. **Finite automata and regular languages.** DFA, NFA, subset construction, regular expressions, Kleene's theorem, pumping lemma. Belongs in a new section, `computation`.
10. **Computability and complexity.** Turing machines, the Church–Turing thesis, the halting problem, reductions, P, NP, NP-completeness, SAT. Belongs in `computation`.
11. **Directed graphs and graph representations.** Digraphs, in- and out-degree, adjacency matrix and list, DAGs, strong connectivity, $A^k$ counting walks. Belongs in `discrete`.
12. **Floating-point error.** Machine epsilon, relative error, rounding, catastrophic cancellation, conditioning. Belongs in a new section, `numerical`.
13. **Statistics: estimation.** Sample mean and variance, bias, MLE. Belongs in a new section, `statistics`.

**Recommended**

14. **Matrix calculus.** Jacobian, Hessian, $\nabla_{\mathbf x}$ of $\mathbf x^{\mathsf T}A\mathbf x$ and $\lVert A\mathbf x-\mathbf b\rVert^2$, the vector chain rule and backprop. Belongs in a new section, `multivariable`.
15. **Lagrange multipliers and convexity.** Belongs in `multivariable`.
16. **Symmetric and positive-definite matrices, spectral theorem.** Belongs in `linear-algebra`.
17. **SVD and PCA.** Belongs in `linear-algebra`.
18. **Confidence intervals and hypothesis testing.** Belongs in `statistics`.
19. **Entropy and information.** Entropy, cross-entropy, KL, prefix codes, Huffman. Belongs in `probability` (an "Information" group).
20. **Root finding and numerical integration.** Bisection, secant, convergence order; trapezoid, Simpson, Monte Carlo. Belongs in `numerical`.
21. **Asymptotic estimation.** Stirling, bounding sums by integrals, amortised analysis. Belongs in `discrete`.
22. **Structural induction and invariants.** Recursive definitions, structural induction on lists and trees, loop invariants, well-ordering. Belongs in `logic-proof`.
23. **Matchings and flows.** Hall's theorem, stable matching, max-flow min-cut. Belongs in `discrete`.
24. **Taylor's theorem with remainder.** Belongs in `calculus/series` (extend).
25. **More differentiation.** Implicit differentiation, derivatives of inverse functions, $a^x$ and $\log_b$, the MVT. Belongs in `calculus/derivatives` or `applications-derivatives` (extend).
26. **LU factorisation; change of basis.** Belongs in `linear-algebra`.
27. **Regression and logistic regression; Bayesian inference.** Belongs in `statistics`.
28. **Linear codes.** Generator and parity-check matrices. Belongs in `number-theory/error-correcting-codes` (extend).

**Optional**

29. DFT/FFT (`complex-numbers`).
30. Applications of integrals (`calculus`).
31. Multiple integrals (`multivariable`).
32. Homomorphisms and formal isomorphism (`algebra`).
33. Russell's paradox and Cantor–Schröder–Bernstein (`logic-proof`).
34. Parametric and polar curves (`calculus`).
35. Moment generating functions; linear programming.

---

## 4. Undefined symbols and terms

These are not repeats of N1–N23. Where N11 (∼) or N19 (transpose notation) is relevant, I reference it instead.

| Term | First use | Where it should be defined |
|---|---|---|
| $n!$ (and $0!=1$) | calculus/series.md:83 (also :53, counting.md:21); never defined anywhere | toolkit/notation, plus a definition line in discrete/counting |
| $\lfloor x\rfloor$ | calculus/limits.md:23 (also error-correcting-codes.md:21); never defined | toolkit/notation |
| $\lceil x\rceil$ | foundations/exponentials-logs.md:71 (also counting.md:68); never defined | toolkit/notation |
| $\lvert x\rvert$ (absolute value) | foundations/sequences-sums.md:30; never defined | toolkit/powers-roots |
| Interval notation $[0,\infty)$, $(0,1)$ | foundations/functions.md:16; never defined | toolkit/equations-inequalities |
| $\iff$ / "iff" | foundations/exponentials-logs.md:26 (the connective is taught later, at propositional-logic.md:19) | toolkit/notation |
| $\forall$, $\exists$, $\implies$ | calculus/limits.md:59, calculus/formulas.md:7; taught later at predicate-logic.md:14 | toolkit/notation (preview), plus the reorder in G8 |
| $\in$, $\mathbb R$, $\mathbb R^n$, $\mathbb Z$, $\mathbb N$ | linear-algebra/vectors.md:76; taught later at logic-proof/sets.md:10,19 | toolkit/notation, plus G8 |
| $\mid$ (divides) as a symbol | foundations/formulas.md:20, discrete/relations-functions.md:44; symbol defined later at divisibility-gcd.md:10 | logic-proof/proof-techniques.md:25, which defines "divides" in words without the symbol |
| mod / $\bmod$ | foundations/number-systems.md:49, complex-numbers/complex-arithmetic.md:68; defined later at modular-arithmetic.md:12 | an inline gloss at both uses, plus toolkit/notation |
| $\equiv \pmod n$ | number-theory/divisibility-gcd.md:65, one page before modular-arithmetic.md:12 | a gloss at divisibility-gcd.md:65 (complements N12) |
| $\ll$ | calculus/applications-derivatives.md:57, discrete/asymptotics.md:34; never defined | discrete/asymptotics ("$f\ll g$ means $f=o(g)$") |
| $f''$, $f^{(n)}$ (higher derivatives) | applications-derivatives.md:17, series.md:83; derivatives.md never defines them | calculus/derivatives |
| Tangent-line equation | implied at derivatives.md:21 and used on the sheet (formulas.md:37), never given | calculus/derivatives |
| $\sec\theta$ | calculus/integration-techniques.md:80; never defined | foundations/trigonometry |
| arcsin, arctan (inverse trig) | integration-techniques.md:57,89,96; polar-form.md:23; calculus/formulas.md:24; never taught | foundations/trigonometry |
| Transpose $A^{\mathsf T}$ (the operation itself) | linear-algebra/determinants.md:49 (also orthogonality.md:42, relations-functions.md:25); never defined | new linear-algebra/matrix-algebra (N19 covers only the notation) |
| Identity matrix $I$ | span-independence.md:23, eigenvalues.md:25; used before rank-inverses.md:41 and never defined | linear-algebra/matrix-algebra |
| Matrix product rule | used at matrix-transformations.md:65; the rule exists only at linear-algebra/formulas.md:21 | linear-algebra/matrix-algebra |
| "Symmetric matrix" | diagonalisation.md:24 | linear-algebra/matrix-algebra |
| "Orthogonal matrix", $Q$ | orthogonality.md:29,60 (definition only on the sheet, :80) | linear-algebra/orthogonality |
| "Eigenbasis" | diagonalisation.md:14 (implied by :10, never stated) | diagonalisation.md:10 ("a basis made of eigenvectors") |
| $\operatorname{Cov}(X,Y)$ | probability/random-variables.md:52; never defined | a formula at random-variables.md:52 now, and in full in G21 |
| $\mathbb Z_p^*$, $\mathbb Z_n^*$ | number-theory/diffie-hellman.md:56, algebra/groups.md:58; $\mathbb Z_n^*$ never defined ($\mathbb Z_p^*$ only at groups.md:21) | groups.md:21 ("units mod $n$"), with a gloss in diffie-hellman |
| "Generator" | diffie-hellman.md:14; defined 28 lines later at :42 | move the definition up to :14 |
| $[G:H]$ (index) | algebra/formulas.md:12; not in the lesson | groups.md:50 |
| $A_4$ (alternating group) | algebra/groups.md:62 | a gloss: "the 12 even permutations of 4 items" |
| $F[x]$, $\mathbb R[x]$, $\mathbb Z_p[x]/(m(x))$ | rings-fields.md:16,29,36-38 | rings-fields.md:29 and :36 |
| "Characteristic 2" | rings-fields.md:67, algebra/formulas.md:30 | rings-fields.md:31 |
| $K_n$, $C_n$, $K_{m,n}$ | discrete/graph-theory.md:50,62-63, planar-graphs.md:28; never defined in a lesson | graph-theory.md:12 |
| "Walk" | graph-theory.md:24 (a heading only) | graph-theory.md:26 |
| "Simple graph" | planar-graphs.md:23 | graph-theory.md:10 |
| P, NP, NP-hard, NP-complete | graph-theory.md:65,69; planar-graphs.md:45; primality.md:66 | computation/complexity (G30); add a one-line interim gloss now |
| "Bijection", "onto" | logic-proof/countability.md:10,38; defined formally later at relations-functions.md:56-57 | G9 (move, or recap) |
| $\vdash$ | logic-proof/formulas.md:38; not in any lesson | predicate-logic.md:60, or replace with "therefore" |
| "Index of coincidence" | classical-ciphers.md:58; no definition or formula | classical-ciphers.md:58 |
| "Partition" | conditional-bayes.md:34 | a gloss, with a link to relations-functions.md:33 |

**New notation conflicts (not in N1–N23)**

| # | Symbol | Meanings and where | Suggested fix |
|---|---|---|---|
| N24 | $\pi$ | prime-counting $\pi(n)$ (primality.md:27); Cantor pairing $\pi(i,j)$ (countability.md:20); stationary distribution (diagonalisation.md:42); the constant | Rename the pairing function to $\langle i,j\rangle$ or $p(i,j)$; add a note at primality.md:27 |
| N25 | $\Omega$ | sample space (probability-basics.md:10) vs Big-Ω (asymptotics.md:17) | A one-line note in probability-basics |
| N26 | $e$ | Euler's number; group identity (groups.md:16); RSA public exponent (rsa.md:23); IEEE exponent field (number-systems.md:55) | A note in groups.md:16 and rsa.md:23 |
| N27 | $d$ | Hamming/minimum distance (error-correcting-codes.md:18,21); RSA private key (rsa.md:24); Miller–Rabin odd part (primality.md:48); divisor count $d(n)$ (number-theory/formulas.md:11); master-theorem exponent (recurrences.md:51). Four of these share the NT sheet. | Use $d_{\min}$ for codes and $\tau(n)$ for the divisor count |
| N28 | $P$ | probability; $P(n,r)$ (counting.md:21); the eigenvector matrix (diagonalisation.md:10) **and** the transition matrix (diagonalisation.md:38), both on one page | Use $T$ (or $M$) for the transition matrix |
| N29 | $H_n$ | harmonic numbers (sequences-sums.md:54) vs Tower of Hanoi moves (recurrences.md:21) | Use $T_n$ for Hanoi |

---

## 5. Missing prerequisites and forward references

Site order today: Foundations, Calculus, Linear algebra, Complex, Logic & proof, Discrete, Probability, Number theory, Algebra.

| Topic (`file:line`) | Needs | Taught | Fix |
|---|---|---|---|
| number-theory/diffie-hellman.md:42,49 | Lagrange's theorem ("order divides $p-1$") | algebra/groups.md:47, later | **Inline recap with an elementary proof**: by Fermat $g^{p-1}\equiv1$; write $p-1=qk+r$ with $0\le r<k$; then $g^r\equiv1$, so minimality forces $r=0$. Add "this is a case of Lagrange's theorem (Groups)" as a link. No reorder, because Groups needs number theory too. |
| calculus/limits.md:16,59; calculus/formulas.md:7 | ⟺, ∀, ∃, ⇒ | logic-proof/predicate-logic, section 5 | **Reorder** (Logic before Calculus), plus toolkit/notation |
| linear-algebra/vectors.md:76; span-independence.md:23,38 | ∈, ℝⁿ, set-builder notation, "subset" | logic-proof/sets, section 5 | **Reorder** (as above) |
| calculus/second-order-odes.md:28-30 | complex roots $\alpha\pm\beta i$, Euler's formula | complex-numbers/polar-form.md:27, section 4 | **Reorder**: Complex before Calculus. polar-form.md:29 keeps a forward link to Series for the proof. |
| foundations/polynomials.md:26,40; linear-algebra/eigenvalues.md:49 | complex numbers, FTA | complex-numbers | Fixed by the same reorder |
| calculus/partial-derivatives.md:26-35 | vectors, dot product, unit vectors, $\mathbf r'(t)$ | linear-algebra/vectors, later | **Reorder**: move the topic into the new `multivariable` section after Linear algebra (G39). Until then, add an inline recap. |
| calculus/series.md:44; probability/distributions.md:35-39 | improper integrals | never | **New topic** G19 |
| calculus/integration-techniques.md:57,80,89,96; complex-numbers/polar-form.md:23 | inverse trig, sec | never | **Extend** trigonometry (G12) |
| calculus/integration-techniques.md:109,114 | completing the square, polynomial long division | never (only synthetic division, polynomials.md:46) | Toolkit G4 plus polynomials G13 |
| calculus/applications-derivatives.md:17; series.md:83 | higher derivatives; factorial | never | Define in derivatives (G15); toolkit G7 |
| linear-algebra/matrix-transformations.md:65; determinants.md:49,54; orthogonality.md:42 | matrix product, transpose, $A^{-1}$ | product never taught; $A^{-1}$ at rank-inverses.md:41, later | **New topic** matrix-algebra (G14), placed before determinants |
| linear-algebra/diagonalisation.md:38 | conditional probability ("Pr(next \| current)") | probability, section 7 | **Inline recap** plus link |
| logic-proof/countability.md:10,38 | bijection, surjection | discrete/relations-functions.md:55-57, next section | **Move** countability to just after relations-functions (G9), or inline recap |
| discrete/partial-orders.md:39,46 | gcd, lcm | number-theory/divisibility-gcd, later | **Inline gloss** |
| discrete/relations-functions.md:44 | the ∣ symbol | number-theory, later | Define in proof-techniques.md:25 |
| number-theory/divisibility-gcd.md:65 | ≡ mod $n$ | modular-arithmetic.md:12, next page | **Inline gloss** |
| foundations/number-systems.md:49; complex-arithmetic.md:68 | mod | number-theory | **Inline gloss** ("remainder on division by …") |
| foundations/polynomials.md:24-32 | graphs of functions, turning points | foundations/functions, two topics later | **Reorder within Foundations**: functions before polynomials |
| foundations/sequences-sums.md:54 | ln | foundations/exponentials-logs, later | **Reorder within Foundations**: sequences after exponentials-logs |
| logic-proof/induction.md:50 | prime | number-theory | **Inline gloss** |
| probability/random-variables.md:52 | covariance, joint distributions | never | **New topic** G21 |
| graph-theory.md:65,69; planar-graphs.md:45; primality.md:66 | P/NP | never | **New topic** G30 (interim gloss in G15) |
| algebra/groups.md:65; linear-algebra/rank-inverses.md:65 | linear codes, parity-check matrix | not in the ECC lesson | **Extend** ECC (G54) |
| logic-proof/predicate-logic.md:50-55 (after the reorder) | limit definition | calculus/limits | Keep it as an example and add a link (acceptable) |

These are fine as they are: exponentials-logs.md:52-54 (a calculus preview), limits.md:77 and differential-equations.md:66 (CS asides), and span-independence.md:55 (𝔽₂ aside).

---

## 6. Formulas with no example

"Not in lesson" means the formula appears only on the sheet.

**Foundations**
- foundations/formulas.md:12, number-systems.md:55: the IEEE 754 formula; no encode or decode example.
- foundations/formulas.md:22-23, polynomials.md:38-40: the quadratic formula and discriminant; no example on the page.
- foundations/formulas.md:24, polynomials.md:42: Vieta.
- foundations/formulas.md:25: the non-monic rational root theorem ($q\mid a_n$).
- foundations/formulas.md:26, polynomials.md:70: Horner.
- foundations/formulas.md:35, sequences-sums.md:22: arithmetic $S_n$ with $a,d$.
- foundations/formulas.md:37, sequences-sums.md:30: finite geometric $S_n$ (only $S_\infty$ is worked).
- foundations/formulas.md:39, sequences-sums.md:51-52: $\sum k^2$ and $\sum k^3$.
- foundations/formulas.md:48, functions.md:25: $y=af(b(x-h))+k$.
- foundations/formulas.md:60: log laws (expand or condense).
- foundations/formulas.md:73-74, trigonometry.md:55-56: addition and double-angle formulas.

**Calculus**
- calculus/formulas.md:7, limits.md:59: no ε–δ proof.
- calculus/formulas.md:9, limits.md:53: the standard limits.
- calculus/formulas.md:10: squeeze theorem (not in lesson).
- calculus/formulas.md:20-21, derivatives.md:42-43: product and quotient rules.
- calculus/formulas.md:23-24: $(\tan x)'$ and the inverse-trig derivatives (not in lesson).
- calculus/formulas.md:36, applications-derivatives.md:64: Newton's method iterations.
- calculus/formulas.md:37: linear approximation (not in lesson).
- calculus/formulas.md:46, integrals.md:35: FTC part 1.
- integrals.md:27: the linearity and additivity properties.
- calculus/formulas.md:62: $\frac1a\arctan\frac xa$ with general $a$.
- series.md:40,42,43,44: comparison, alternating, root and integral tests.
- calculus/formulas.md:75, series.md:83: building a Taylor polynomial.
- calculus/formulas.md:87, differential-equations.md:58: an Euler's method step.
- second-order-odes.md:59-68: undetermined coefficients.
- calculus/formulas.md:97, second-order-odes.md:27: the repeated-root case.
- partial-derivatives.md:33,35,65: directional derivative, chain rule, and a numeric gradient-descent step.

**Linear algebra**
- linear-algebra/formulas.md:12: triangle inequality (not in lesson).
- formulas.md:21: $(AB)_{ij}$.
- formulas.md:24: $(AB)^{\mathsf T}$ (not in lesson).
- determinants.md:48,54: $\det(kA)$, $\det(AB)$, $\det A^{-1}$.
- linear-systems.md:70-74: Cramer's rule.
- rank-inverses.md:43,47,62: $[A\mid I]$, the 2×2 inverse, $(AB)^{-1}$.
- vectors.md:80: cross-product magnitude as area.
- orthogonality.md:10: $c_i=\mathbf x\cdot\mathbf q_i$.
- formulas.md:80: orthogonal matrix.
- diagonalisation.md:12,33: $A^k$ is never actually computed.
- diagonalisation.md:40: $\mathbf x_n=\mathbf x_0P^n$ is never computed numerically.

**Complex numbers**
- complex-numbers/formulas.md:11,13,27: reciprocal, conjugate rules, $\cos$/$\sin$ via exponentials (not in lessons).
- polar-form.md:37: division in polar form.

**Logic & proof**
- logic-proof/formulas.md:9,11: biconditional and distributive laws (not in lesson).
- formulas.md:47, sets.md:48: three-set inclusion–exclusion.
- formulas.md:63, countability.md:20: Cantor pairing evaluated.
- formulas.md:87: induction proof of $2^n>n^2$ and $\sum 2^i$.
- formulas.md:86, induction.md:50: strong induction, which is only sketched.

**Discrete**
- discrete/formulas.md:11-12: $\lvert B\rvert^{\lvert A\rvert}$ and $2^{n^2}$ (not in lesson).
- counting.md:48-52: stars and bars.
- counting.md:62: binomial theorem.
- generating-functions.md:27,43: convolution and dice sums.
- discrete/formulas.md:48: the derivative trick.
- asymptotics.md:37, formulas.md:62: limit test.
- recurrences.md:36: repeated root.
- recurrences.md:51-57: master theorem, with no step-by-step application.
- graph-theory.md:20: handshake lemma.
- graph-theory.md:26: tree edges.
- discrete/formulas.md:87: $\binom n2$ edges of $K_n$ (not in lesson).
- graph-algorithms.md:38-42: a Prim trace.
- planar-graphs.md:53: Ore.

**Probability**
- probability-basics.md:33: union bound.
- random-variables.md:50,52: $\operatorname{Var}(aX+b)$ and Cov.
- distributions.md:16-18: geometric, Poisson and uniform.
- distributions.md:29: Poisson as a limit of binomials.
- distributions.md:31: memorylessness.
- distributions.md:39-41: a z-score calculation.

**Number theory**
- number-theory/formulas.md:11: $d(n)$ (not in lesson).
- formulas.md:23: $\varphi(p^k)$ (not in lesson); also no worked $\varphi$ of a composite.
- formulas.md:24: linear congruence solvability (not in lesson).
- modular-arithmetic.md:30: repeated squaring.
- modular-arithmetic.md:55: Euler's theorem with a composite modulus.
- formulas.md:77: RSA signatures (not in lesson).
- classical-ciphers.md:43,51: χ² computed; a Vigenère encryption.

**Algebra**
- algebra/formulas.md:11: "$\varphi(n)$ generators".
- algebra/formulas.md:12: index.
- groups.md:50: cosets listed.
- rings-fields.md:29: polynomial Euclid and inverses in GF(2ⁿ).

### 6b. Thin topics (the worked examples don't cover the main result)

- calculus/series: no Taylor polynomial is built, and there is no error bound.
- calculus/second-order-odes: non-homogeneous equations have no example.
- calculus/limits: no ε–δ or continuity example.
- calculus/derivatives: no product or quotient rule example.
- calculus/partial-derivatives: gradient descent and directional derivatives have no examples.
- linear-algebra/matrix-transformations: composition and multiplication have no example.
- linear-algebra/rank-inverses: no inverse is computed.
- linear-algebra/diagonalisation: the example stops before $A^k$.
- linear-algebra/linear-systems: the displayed 3×3 system (:22) is never solved.
- probability/distributions: only the binomial is worked.
- discrete/recurrences: the master theorem is never applied step by step.
- discrete/counting: stars and bars and the binomial theorem are unworked.
- number-theory/modular-arithmetic: repeated squaring is unworked.
- foundations/number-systems: floating point is unworked.
- foundations/polynomials: the quadratic formula is unworked.
- logic-proof/induction: strong induction and inequalities are unworked.
- algebra/groups: Lagrange and cosets are unworked.

---

## 7. Top 10 actions

1. **Add the Toolkit section** (G1–G7) so a beginner can actually start, and make it first in `sections.yaml`.
2. **Reorder the sections** (G8): Toolkit, Foundations (functions before polynomials, sequences after logs), Logic & proof, Complex numbers, Calculus, Linear algebra, Multivariable, Numerical, Discrete, Computation, Probability, Statistics, Number theory, Algebra. Also move countability after relations-functions (G9) and fix the Lagrange reference in DH (G10).
3. **Define the undefined symbols** (G7, G15) and resolve N24–N29 (G16).
4. **Add a matrix algebra lesson** (G14) and extend trigonometry with inverse and reciprocal functions (G12).
5. **Run a worked-example sweep** of the thin topics and formulas listed in section 6 (G17, G18).
6. **Expand probability**: improper integrals, continuous random variables, joint distributions and covariance, inequalities and the law of large numbers, and probability in algorithms (G19–G23).
7. **Add a Computation section**: automata, regular languages, computability, P/NP (G25–G30). This is the largest CS-degree gap.
8. **Add a Numerical methods section**: floating-point error, root finding, numerical integration (G31–G34).
9. **Add a Statistics section**: estimation, confidence intervals, hypothesis testing (G35–G38).
10. **Add the ML maths**: matrix calculus, Lagrange multipliers and convexity, symmetric and positive-definite matrices, SVD/PCA, entropy (G39–G48).

---

## Builder backlog

Quick-check types: number, choice, expr, vector. "Deps" lists G items or existing topics as `section/topic`.

### Phase 1: on-ramp and prerequisite fixes (highest value)

**G1. New section: Toolkit.**
- Type: new section.
- Location: slug `toolkit`, title "Toolkit" (short "Start here"), first entry in `content/sections.yaml`, with an icon such as "+−".
- Scope: the school maths the rest of the site assumes, with a "skip if you can do these" quiz at the top of each page.
- Key ideas: groups "Numbers", "Algebra", "Graphs" and "Reading maths".
- Visualiser: section landing page (none).
- Quick check: none.
- Deps: none.

**G2. New topic: Arithmetic and fractions.**
- Type: new topic.
- Location: `toolkit/arithmetic`, group "Numbers".
- Scope: negatives, order of operations, fractions (add, multiply, divide, simplify), decimals, percentages, ratio, scientific notation.
- Key formulas: $\frac ab+\frac cd=\frac{ad+bc}{bd}$; $\frac ab\div\frac cd=\frac ab\cdot\frac dc$; BIDMAS/PEMDAS; $a\times10^k$.
- Visualiser: a fraction bar or area model where you split, merge and compare fractions, plus an expression tree showing evaluation order.
- Quick check: number, expr.
- Deps: G1.

**G3. New topic: Powers, roots and absolute value.**
- Type: new topic.
- Location: `toolkit/powers-roots`, group "Numbers".
- Scope: integer, negative and fractional exponents; square and n-th roots; surds and rationalising; $|x|$ as distance from 0.
- Key formulas: $a^ma^n=a^{m+n}$, $a^{-n}=1/a^n$, $a^{1/n}=\sqrt[n]a$, $\sqrt{ab}=\sqrt a\sqrt b$ (for $a,b\ge0$), $|x|=\max(x,-x)$.
- Visualiser: a number line with an exponent slider showing $2^n$ for negative and fractional $n$, and an $|x|$ distance arrow.
- Quick check: number, expr.
- Deps: G2.

**G4. New topic: Algebraic manipulation.**
- Type: new topic.
- Location: `toolkit/algebraic-manipulation`, group "Algebra".
- Scope: expanding, factorising (common factor, difference of squares, trinomials), completing the square, and simplifying algebraic fractions.
- Key formulas: $(a+b)^2=a^2+2ab+b^2$; $a^2-b^2=(a-b)(a+b)$; $x^2+bx+c=(x+\tfrac b2)^2+c-\tfrac{b^2}4$.
- Visualiser: an algebra-tiles area model where $(x+a)(x+b)$ is a rectangle, and dragging tiles completes the square.
- Quick check: expr.
- Deps: G3.

**G5. New topic: Equations, inequalities and rearranging.**
- Type: new topic.
- Location: `toolkit/equations-inequalities`, group "Algebra".
- Scope: linear equations, rearranging formulas for a named variable, 2×2 simultaneous equations by substitution and elimination, linear inequalities (flip the sign when multiplying by a negative), $|x-a|<r$, interval notation.
- Key formulas: balance rules; $|x-a|<r\iff a-r<x<a+r$; $[a,b)$, $(a,\infty)$.
- Visualiser: a balance scale that applies the same operation to both sides, and a number line shading solution sets.
- Quick check: number, expr.
- Deps: G4.

**G6. New topic: Coordinates and straight lines.**
- Type: new topic.
- Location: `toolkit/coordinates-lines`, group "Graphs".
- Scope: the Cartesian plane, gradient as rise over run, $y=mx+c$, point–slope form, parallel and perpendicular lines, distance and midpoint, Pythagoras, and the intersection of two lines.
- Key formulas: $m=\frac{y_2-y_1}{x_2-x_1}$; $y-y_1=m(x-x_1)$; $m_1m_2=-1$; $d=\sqrt{\Delta x^2+\Delta y^2}$.
- Visualiser: drag two points; the line, gradient triangle, equation and distance update live.
- Quick check: number, expr.
- Deps: G5.

**G7. New topic: Reading maths notation.**
- Type: new topic, also a define-term hub.
- Location: `toolkit/notation`, group "Reading maths".
- Scope: a glossary-style lesson on how to read the symbols the site uses, each with a code analogy.
- Key ideas: Σ and Π (as loops); subscripts; ∈ and ∉; ℕ, ℤ, ℚ, ℝ (state N1); intervals; $|x|$; ⌊x⌋, ⌈x⌉ (`floor`, `ceil`); $n!$ with $0!=1$; ⇒ and ⟺; a preview of ∀/∃; ≈, ∼ (link to N11), ≪; $a\mid b$; $a\bmod n$ (`%`); $f:A\to B$.
- Visualiser: a "notation translator" where you hover a symbol in a formula to see its English reading and the equivalent Python.
- Quick check: choice, number (for example $\lfloor -2.5\rfloor$, $5!$, $\sum_{k=1}^4 k^2$).
- Deps: G2–G6.

**G8. Reorder sections and topics.**
- Type: fix prerequisite.
- Location: `content/sections.yaml`.
- Scope, section order: toolkit, foundations, logic-proof, complex-numbers, calculus, linear-algebra, multivariable (G39), numerical (G31), discrete, computation (G25), probability, statistics (G35), number-theory, algebra.
- Scope, Foundations order: number-systems; then group "Functions" with functions, polynomials, exponentials-logs, trigonometry; then group "Sequences" with sequences-sums.
- Key idea: this removes the forward references at limits.md:16,59, vectors.md:76, second-order-odes.md:28-30, polynomials.md:24-32,26 and sequences-sums.md:54.
- Visualiser: none.
- Quick check: none.
- Deps: G1. Check that the nav and section-page templates handle 14 sections.

**G9. Move countability after relations-functions.**
- Type: fix prerequisite.
- Location: move `logic-proof/countability.md` to `discrete/countability.md`, group "Relations", immediately after relations-functions.
- Scope: countability.md:10,38 uses bijection and onto before they are defined. Moving the file changes its URL and means moving its quiz generators (the audit cites `app/quiz/logic.py:394,483-484`) and any links.
- Cheaper alternative: keep the file where it is and add a three-row injective/surjective/bijective recap box at countability.md:10, linking to relations-functions.
- Visualiser: unchanged.
- Quick check: unchanged.
- Deps: `discrete/relations-functions`.

**G10. Fix the Lagrange reference in Diffie–Hellman.**
- Type: fix prerequisite.
- Location: `number-theory/diffie-hellman.md:42,49,56` and `:14`.
- Scope: replace "by Lagrange's theorem" with a three-line elementary proof that the order divides $p-1$ (Fermat plus the division algorithm), and link to Groups as the general result. Define "generator" at :14. Gloss $\mathbb Z_p^*$ at :56.
- Key formula: $p-1=qk+r\Rightarrow g^r\equiv1\Rightarrow r=0$.
- Visualiser: unchanged.
- Quick check: number (order of $g$ mod $p$).
- Deps: `number-theory/modular-arithmetic`.

**G11. Inline recaps for the remaining forward references.**
- Type: fix prerequisite.
- Location and scope, one line each:
  - number-systems.md:49 and complex-arithmetic.md:68: gloss "mod".
  - divisibility-gcd.md:65: gloss ≡.
  - partial-orders.md:39: gloss gcd and lcm.
  - relations-functions.md:44: gloss ∣.
  - induction.md:50: gloss "prime".
  - diagonalisation.md:38: gloss conditional probability and link to Probability.
  - partial-derivatives.md:26-35: vector recap, until G39 moves the topic.
  - predicate-logic.md:50: add a link to limits.
- Visualiser: none.
- Quick check: none.
- Deps: G8.

**G12. Extend Trigonometry.**
- Type: extend topic.
- Location: `foundations/trigonometry`, new sections "Inverse trig" and "Reciprocal functions".
- Scope: arcsin, arccos, arctan with restricted domains and principal ranges; sec, csc, cot; atan2 and quadrants (feeds polar-form.md:23).
- Key formulas: $\arcsin:[-1,1]\to[-\frac\pi2,\frac\pi2]$; $\arctan:\mathbb R\to(-\frac\pi2,\frac\pi2)$; $\sec=1/\cos$; $1+\tan^2=\sec^2$.
- Visualiser: a unit-circle mode where you enter a value and it shows both angles with that sine, and highlights the principal one.
- Quick check: number, choice.
- Deps: `foundations/trigonometry`, `foundations/functions` (inverses).

**G13. Extend Polynomials.**
- Type: extend topic.
- Location: `foundations/polynomials`.
- Scope:
  - polynomial long division, which is needed at integration-techniques.md:114;
  - worked examples of the quadratic formula and discriminant, Vieta, Horner, and the non-monic rational root theorem;
  - a link to completing the square (G4).
- Key formulas: $p=qd+r$ with $\deg r<\deg d$.
- Visualiser: add a long-division table mode to the existing `poly` visualiser.
- Quick check: expr, number.
- Deps: G4.

**G14. New topic: Matrix algebra.**
- Type: new topic.
- Location: `linear-algebra/matrix-algebra`, group "Vectors & matrices", after matrix-transformations and before determinants.
- Scope: m×n matrices, the entry-wise rule for $AB$, conformability, the identity $I$, transpose and symmetric matrices, powers, $AB\ne BA$, $(AB)^{\mathsf T}=B^{\mathsf T}A^{\mathsf T}$, the definition of inverse and the 2×2 formula, and a worked 2×2 composition.
- Key formulas: $(AB)_{ij}=\sum_kA_{ik}B_{kj}$; $AI=IA=A$; $(A^{\mathsf T})_{ij}=A_{ji}$.
- Visualiser: a row-times-column animator; hover an output cell to highlight its row and column, with a toggle showing $AB$ vs $BA$ as transforms.
- Quick check: vector (matrix entries), number.
- Deps: `linear-algebra/matrix-transformations`.

**G15. Define-terms batch.**
- Type: define term.
- Location and scope (each item has its `file:line` in section 4):
  - calculus/derivatives: $f''$, $f^{(n)}$, tangent-line equation, linear approximation.
  - discrete/graph-theory: $K_n$, $C_n$, $K_{m,n}$, walk, simple graph, plus an interim one-line NP gloss at :65.
  - discrete/asymptotics: ≪.
  - linear-algebra/orthogonality: orthogonal matrix.
  - linear-algebra/diagonalisation: eigenbasis.
  - probability/random-variables.md:52: the Cov formula.
  - algebra/groups: $\mathbb Z_n^*$, $[G:H]$, $A_4$.
  - algebra/rings-fields: $F[x]$, quotient notation, characteristic.
  - logic-proof/formulas.md:38: ⊢.
  - classical-ciphers.md:58: index of coincidence, with its formula.
  - proof-techniques.md:25: the ∣ symbol.
- Visualiser: none.
- Quick check: none.
- Deps: none.

**G16. Resolve notation conflicts N24–N29.**
- Type: define term.
- Location: the files listed in section 4.
- Scope: rename the Cantor pairing function, the Markov transition matrix (to $T$), Hanoi's $H_n$ (to $T_n$), the divisor count (to $\tau(n)$) and code distance (to $d_{\min}$). Add one-line notes for Ω and $e$.
- Visualiser: none.
- Quick check: none.
- Deps: none. Check the quiz prompts that use these symbols.

**G17. Worked-example sweep A: Foundations and Calculus.**
- Type: extend topic.
- Location: the pages listed in section 6 under Foundations and Calculus.
- Scope: add one worked example each for:
  - a float encode or decode (0.1 or −6.25 as a 32-bit float);
  - arithmetic and finite geometric sums;
  - a graph transformation;
  - log laws;
  - $\sin75^\circ$;
  - an ε–δ proof for $3x+1$;
  - product and quotient rules;
  - two Newton iterations for $\sqrt2$;
  - FTC part 1 with a chain;
  - a degree-3 Taylor polynomial of $\cos$ about 0;
  - the comparison, alternating and integral tests;
  - an Euler's method step;
  - undetermined coefficients ($y''+y=t$);
  - a repeated root;
  - a directional derivative;
  - one numeric gradient-descent step.
- Visualiser: existing.
- Quick check: number, expr.
- Deps: G12.

**G18. Worked-example sweep B: the other sections.**
- Type: extend topic.
- Location: the pages listed in section 6 for the remaining sections.
- Scope: add worked examples for:
  - solving the 3×3 system at linear-systems.md:22;
  - Cramer's rule;
  - $[A\mid I]$ inversion;
  - finishing $A^{10}$ at diagonalisation.md:33;
  - a numeric Markov step;
  - $\det(AB)$;
  - stars and bars;
  - the binomial theorem;
  - a master-theorem walk-through;
  - the handshake lemma;
  - a Prim trace;
  - an induction proof of $2^n>n^2$;
  - a strong-induction proof;
  - three-set inclusion–exclusion;
  - the union bound;
  - geometric, Poisson and z-score examples;
  - $\operatorname{Var}(aX+b)$;
  - repeated squaring ($3^{45}\bmod 7$);
  - Euler with $n=10$;
  - $\varphi(72)$;
  - a χ² score;
  - a Vigenère encryption;
  - listing cosets in $\mathbb Z_{12}$;
  - an inverse in GF(8) by polynomial Euclid;
  - division in polar form.
- Visualiser: existing.
- Quick check: number, vector, expr.
- Deps: G14.

### Phase 2: core gaps every CS degree assumes

**G19. New topic: Improper integrals.**
- Type: new topic.
- Location: `calculus/improper-integrals`, group "Integral calculus", after integration-techniques.
- Scope: integrals over infinite intervals and of unbounded integrands, defined as limits; comparison; the p-integral. States $\int_{-\infty}^\infty e^{-x^2}dx=\sqrt\pi$ (proof deferred to G43).
- Key formulas: $\int_1^\infty x^{-p}dx$ converges iff $p>1$; $\int_0^\infty e^{-ax}dx=\frac1a$.
- Visualiser: a Riemann-area plot with a draggable upper limit $b\to\infty$ and a running value that either levels off or diverges.
- Quick check: number, choice (converges or diverges).
- Deps: `calculus/integrals`, `calculus/limits`.

**G20. New topic: Continuous random variables.**
- Type: new topic.
- Location: `probability/continuous-random-variables`, group "Random variables", after random-variables.
- Scope: pdf and CDF, $P(a\le X\le b)$, $E$ and Var as integrals, continuous uniform, exponential (and its memorylessness), and normal tables and z-scores. The CLT stays in distributions.
- Key formulas: $F(x)=\int_{-\infty}^xf$; $E[X]=\int xf(x)\,dx$; Exp(λ): $f=\lambda e^{-\lambda x}$, mean $1/\lambda$.
- Visualiser: a density curve with draggable $a,b$ that shades the probability, plus a linked CDF panel.
- Quick check: number.
- Deps: G19, `probability/random-variables`.

**G21. New topic: Joint distributions and covariance.**
- Type: new topic.
- Location: `probability/joint-distributions`, group "Random variables".
- Scope: joint pmf tables, marginals, conditional distributions, independence of random variables, covariance, correlation, $E[XY]$, and the variance of a sum (this grounds random-variables.md:52).
- Key formulas: $\operatorname{Cov}(X,Y)=E[XY]-E[X]E[Y]$; $\rho=\frac{\operatorname{Cov}}{\sigma_X\sigma_Y}\in[-1,1]$.
- Visualiser: an editable joint-probability grid showing marginals and ρ live, with a scatter-cloud view.
- Quick check: number.
- Deps: `probability/random-variables`.

**G22. New topic: Inequalities and the law of large numbers.**
- Type: new topic.
- Location: `probability/limit-theorems`, a new group "Limit theorems". Move the CLT discussion here, or link to it.
- Scope: Markov, Chebyshev, the weak law of large numbers (with a Chebyshev proof), and a light Chernoff/Hoeffding statement for sums of independent indicators.
- Key formulas: $P(X\ge a)\le E[X]/a$; $P(|X-\mu|\ge k\sigma)\le1/k^2$; $P(|\bar X_n-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}$.
- Visualiser: simulate coin flips, plot the running mean converging, and overlay the Chebyshev bound against the actual tail.
- Quick check: number.
- Deps: G20, G21.

**G23. New topic: Probability in algorithms.**
- Type: new topic.
- Location: `probability/randomised-algorithms`, a new group "Probability in computing".
- Scope: indicator analysis of hashing (expected chain length $n/m$), the birthday bound, balls into bins, coupon collector ($nH_n$), randomised quicksort's $2n\ln n$, Monte Carlo versus Las Vegas, amplification by repetition (link to Miller–Rabin).
- Key formulas: $P(\text{no collision})\approx e^{-k^2/2m}$; $E[\text{comparisons}]=\sum_{i<j}\frac2{j-i+1}$.
- Visualiser: drop balls into $m$ hash buckets; a live histogram, first-collision marker and max load against the theoretical value.
- Quick check: number.
- Deps: G22, `discrete/counting`, `foundations/sequences-sums`.

**G24. New topic: Directed graphs and representations.**
- Type: new topic.
- Location: `discrete/directed-graphs`, group "Graphs", after graph-theory.
- Scope: digraphs, in- and out-degree, adjacency matrix and adjacency list (with their space and time trade-offs), DAGs and their link to topological sort, strongly connected components, $(A^k)_{ij}$ counting walks.
- Key formulas: $\sum\deg^+=\sum\deg^-=|E|$; $(A^k)_{ij}$ = the number of length-$k$ walks.
- Visualiser: build a digraph; it shows the adjacency matrix and list side by side, and a $k$ slider highlights $A^k$.
- Quick check: number, vector.
- Deps: `discrete/graph-theory`, G14.

**G25. New section: Computation.**
- Type: new section.
- Location: slug `computation`, title "Computation & complexity", after discrete.
- Scope: the maths of what computers can and can't do. Groups "Automata", "Computability" and "Complexity".
- Visualiser: none.
- Quick check: none.
- Deps: G8, G9, `logic-proof/*`, `discrete/graph-theory`, `discrete/asymptotics`.

**G26. New topic: Finite automata.**
- Type: new topic.
- Location: `computation/finite-automata`, group "Automata".
- Scope: alphabets, strings, languages; DFAs; NFAs; the subset construction (NFA to DFA); closure under union, intersection and complement.
- Key ideas: $M=(Q,\Sigma,\delta,q_0,F)$; $\delta^*$; a DFA from subsets of an NFA has at most $2^{|Q|}$ states.
- Visualiser: a state-diagram editor; type a string and step through it with the current state highlighted, accept or reject.
- Quick check: choice (accepted?), number (states after subset construction).
- Deps: G25, `logic-proof/sets`, `logic-proof/induction`.

**G27. New topic: Regular expressions and the pumping lemma.**
- Type: new topic.
- Location: `computation/regular-languages`, group "Automata".
- Scope: regex syntax and semantics, Kleene's theorem (regex ⇔ NFA, as a sketch), and the pumping lemma for proving a language is non-regular ($0^n1^n$).
- Key ideas: union, concatenation, star; $|xy|\le p$, $|y|\ge1$, $xy^iz\in L$.
- Visualiser: type a regex and see the NFA built by Thompson's construction; a pumping game where you choose a split and the adversary pumps.
- Quick check: choice, expr (write a regex).
- Deps: G26.

**G28. New topic: Context-free grammars.**
- Type: new topic.
- Location: `computation/context-free-grammars`, group "Automata".
- Scope: CFGs, derivations, parse trees, ambiguity, balanced parentheses, a one-line link to parsers, and the Chomsky hierarchy at overview level.
- Key ideas: $S\to aSb\mid\varepsilon$; leftmost derivation.
- Visualiser: enter a grammar and a string; an animated parse tree, flagging ambiguity when two trees exist.
- Quick check: choice, number (number of derivations).
- Deps: G27.

**G29. New topic: Turing machines and decidability.**
- Type: new topic.
- Location: `computation/computability`, group "Computability".
- Scope: the TM model, the Church–Turing thesis, decidable versus recognisable languages, the halting problem by diagonalisation (link to countability), and many-one reductions to undecidability.
- Key ideas: $\mathrm{HALT}=\{\langle M,w\rangle : M \text{ halts on } w\}$ is undecidable; if $A\le_m B$ and $A$ is undecidable then $B$ is undecidable.
- Visualiser: a TM tape simulator stepping through transitions, and a "diagonal" table of programs against inputs reused from the `diagonal` visualiser.
- Quick check: choice.
- Deps: G26, G9.

**G30. New topic: P, NP and NP-completeness.**
- Type: new topic.
- Location: `computation/complexity`, group "Complexity".
- Scope: time complexity classes, P, NP via certificates, polynomial-time reductions, NP-completeness, SAT and Cook–Levin (statement), classic reductions (3-SAT to Independent Set, Hamilton cycle), and what P = NP would mean. This defines the terms used at graph-theory.md:65,69, planar-graphs.md:45 and primality.md:66.
- Key ideas: $L\in\mathrm{NP}\iff$ a poly-size certificate can be checked in polynomial time; $A\le_pB$.
- Visualiser: a gadget-by-gadget reduction animation (3-SAT clause to triangle), and a certificate checker that is fast to verify but slow to search.
- Quick check: choice.
- Deps: G29, `discrete/asymptotics`, `logic-proof/propositional-logic`.

**G31. New section: Numerical methods.**
- Type: new section.
- Location: slug `numerical`, title "Numerical methods", after multivariable (G39). Place it after linear-algebra if G39 isn't built yet.
- Scope: computing with real numbers on real machines.
- Visualiser: none.
- Quick check: none.
- Deps: `foundations/number-systems`, `calculus/*`.

**G32. New topic: Floating-point error.**
- Type: new topic.
- Location: `numerical/floating-point-error`, group "Error".
- Scope: machine epsilon, rounding to nearest, absolute versus relative error, catastrophic cancellation (with expm1 and log1p, linking limits.md:77), non-associativity, summation error and Kahan summation, condition number of a function.
- Key formulas: $\mathrm{fl}(x)=x(1+\delta)$ with $|\delta|\le\varepsilon_{\text{mach}}=2^{-53}$; $\kappa=\left|\frac{xf'(x)}{f(x)}\right|$.
- Visualiser: a bit-level float explorer with the nearest representable neighbours, and a subtract-two-close-numbers demo that counts the digits lost.
- Quick check: number.
- Deps: G31, `foundations/number-systems`, `calculus/derivatives`.

**G33. New topic: Root finding.**
- Type: new topic.
- Location: `numerical/root-finding`, group "Methods".
- Scope: bisection and its guaranteed halving; Newton (link to applications-derivatives) with an error recurrence; secant; order of convergence (linear, superlinear, quadratic); stopping criteria.
- Key formulas: bisection error $\le(b-a)/2^n$; $e_{n+1}\approx Ce_n^p$, with $p=1$, $1.618$ and $2$ for bisection, secant and Newton.
- Visualiser: race the three methods on the same $f$, with a per-iteration log-error plot.
- Quick check: number.
- Deps: G32, `calculus/applications-derivatives`.

**G34. New topic: Numerical integration.**
- Type: new topic.
- Location: `numerical/numerical-integration`, group "Methods".
- Scope: trapezoid, Simpson, their error orders, Monte Carlo integration with $1/\sqrt n$ error (link to the CLT), and when each method suits.
- Key formulas: $T_n$ error $O(h^2)$; Simpson error $O(h^4)$; Monte Carlo SE $=\sigma/\sqrt n$.
- Visualiser: extend `riemann` with trapezoid and Simpson modes and a log–log error-versus-$n$ plot.
- Quick check: number.
- Deps: G31, `calculus/integrals`, `probability/distributions`.

**G35. New section: Statistics.**
- Type: new section.
- Location: slug `statistics`, title "Statistics", after probability.
- Scope: from data to conclusions.
- Visualiser: none.
- Quick check: none.
- Deps: `probability/*`.

**G36. New topic: Estimation.**
- Type: new topic.
- Location: `statistics/estimation`, group "Estimation".
- Scope: sample mean and sample variance (why $n-1$), bias and consistency, likelihood, MLE for Bernoulli, Poisson and normal, and MLE as least squares under Gaussian noise (link to orthogonality).
- Key formulas: $s^2=\frac1{n-1}\sum(x_i-\bar x)^2$; $\hat p=\bar x$; $\hat\theta=\arg\max\prod f(x_i;\theta)$.
- Visualiser: a likelihood curve over θ for the sample you click to generate, with the maximum marked.
- Quick check: number.
- Deps: G35, G20, `calculus/applications-derivatives`.

**G37. New topic: Confidence intervals.**
- Type: new topic.
- Location: `statistics/confidence-intervals`, group "Inference".
- Scope: z-intervals via the CLT, t-intervals (introduced, with a table), interpretation, the bootstrap, and benchmarking examples (link to distributions.md:52-59).
- Key formulas: $\bar x\pm z^*\sigma/\sqrt n$; $\bar x\pm t^*_{n-1}s/\sqrt n$.
- Visualiser: draw 100 samples and plot 100 intervals; count how many cover μ.
- Quick check: number.
- Deps: G36.

**G38. New topic: Hypothesis testing.**
- Type: new topic.
- Location: `statistics/hypothesis-testing`, group "Inference".
- Scope: null and alternative hypotheses, p-values, significance level, Type I and II errors, power; z and t tests; χ² goodness-of-fit (link to classical-ciphers.md:43); A/B testing; multiple-comparison caution.
- Key formulas: $z=\frac{\bar x-\mu_0}{\sigma/\sqrt n}$; $\chi^2=\sum\frac{(O-E)^2}{E}$.
- Visualiser: a null distribution with a draggable observed statistic; the shaded p-value and α region.
- Quick check: number, choice (reject or not).
- Deps: G37.

### Phase 3: ML maths and later-degree topics

**G39. New section: Multivariable calculus and optimisation.**
- Type: new section, plus a move.
- Location: slug `multivariable`, after linear-algebra. Move `calculus/partial-derivatives` here as group "Several variables".
- Scope: calculus for functions $\mathbb R^n\to\mathbb R^m$, plus optimisation.
- Visualiser: existing `gradient`.
- Quick check: existing.
- Deps: G8, `linear-algebra/vectors`, G14. Moving the topic moves its URL and quiz generators.

**G40. New topic: Matrix calculus.**
- Type: new topic.
- Location: `multivariable/matrix-calculus`, group "Derivatives".
- Scope: the Jacobian, the vector chain rule, and the gradients of $\mathbf a^{\mathsf T}\mathbf x$, $\mathbf x^{\mathsf T}A\mathbf x$ and $\lVert A\mathbf x-\mathbf b\rVert^2$ (re-deriving the normal equations), backprop on a two-layer network, and the Hessian.
- Key formulas: $J_{ij}=\partial f_i/\partial x_j$; $\nabla(\mathbf x^{\mathsf T}A\mathbf x)=(A+A^{\mathsf T})\mathbf x$; $\nabla\lVert A\mathbf x-\mathbf b\rVert^2=2A^{\mathsf T}(A\mathbf x-\mathbf b)$.
- Visualiser: a computational graph of a tiny network; step the forward pass, then backprop, with gradients shown on each edge.
- Quick check: vector, expr.
- Deps: G39, G14.

**G41. New topic: Taylor in n dimensions and convexity.**
- Type: new topic.
- Location: `multivariable/taylor-convexity`, group "Optimisation".
- Scope: the second-order Taylor expansion, classifying stationary points by Hessian eigenvalues (generalising $D=f_{xx}f_{yy}-f_{xy}^2$), convex sets and functions, and why a local minimum of a convex function is global.
- Key formulas: $f(\mathbf x+\mathbf h)\approx f+\nabla f^{\mathsf T}\mathbf h+\tfrac12\mathbf h^{\mathsf T}H\mathbf h$; convex iff $H\succeq0$.
- Visualiser: a surface or contour plot with a quadratic-approximation overlay at the dragged point, and a convexity chord test.
- Quick check: choice, number.
- Deps: G40, G44.

**G42. New topic: Lagrange multipliers.**
- Type: new topic.
- Location: `multivariable/lagrange-multipliers`, group "Optimisation".
- Scope: constrained optimisation with one equality constraint, the geometric meaning (gradients parallel), and examples such as maximum entropy and the largest box on a budget. Optionally a glimpse of KKT.
- Key formulas: $\nabla f=\lambda\nabla g$, $g=0$.
- Visualiser: contours of $f$ with a constraint curve; drag a point along the constraint and watch the gradient arrows align at the optimum.
- Quick check: number.
- Deps: G39.

**G43. New topic: Multiple integrals.**
- Type: new topic, optional to recommended.
- Location: `multivariable/multiple-integrals`, group "Integration".
- Scope: double integrals over rectangles and simple regions, Fubini, polar change of variables with the Jacobian factor $r$, joint densities, and a proof of the Gaussian integral.
- Key formulas: $\iint f\,dA=\int\!\int f\,dy\,dx$; $dA=r\,dr\,d\theta$; $\left(\int e^{-x^2}\right)^2=\pi$.
- Visualiser: a 3-D bar Riemann sum over a grid that refines, plus a polar-grid mode.
- Quick check: number.
- Deps: G39, G19.

**G44. New topic: Symmetric and positive-definite matrices.**
- Type: new topic.
- Location: `linear-algebra/symmetric-matrices`, a new group "Decompositions".
- Scope: the spectral theorem $A=Q\Lambda Q^{\mathsf T}$, quadratic forms, positive (semi)definite tests (eigenvalues, pivots), and covariance matrices.
- Key formulas: $\mathbf x^{\mathsf T}A\mathbf x>0\ \forall\mathbf x\ne0$; $A=\sum\lambda_i\mathbf q_i\mathbf q_i^{\mathsf T}$.
- Visualiser: the unit circle mapped by a symmetric matrix to an ellipse whose axes are the eigenvectors, with a level-set view of the quadratic form.
- Quick check: choice, number.
- Deps: `linear-algebra/diagonalisation`, `linear-algebra/orthogonality`, G14.

**G45. New topic: SVD and PCA.**
- Type: new topic.
- Location: `linear-algebra/svd-pca`, group "Decompositions".
- Scope: $A=U\Sigma V^{\mathsf T}$, singular values, low-rank approximation (Eckart–Young, stated), PCA as the eigenvectors of the covariance (equivalently the SVD of centred data), explained variance, and image compression.
- Key formulas: $A=\sum\sigma_i\mathbf u_i\mathbf v_i^{\mathsf T}$; $\lVert A-A_k\rVert_2=\sigma_{k+1}$.
- Visualiser: a 2-D point cloud with the principal axes drawn and a "project to $k$ components" slider; an image rebuilt from the top $k$ singular values.
- Quick check: number, vector.
- Deps: G44, G21.

**G46. Extend Systems of equations with LU.**
- Type: extend topic.
- Location: `linear-algebra/linear-systems`, new "LU factorisation" section.
- Scope: elimination recorded as $A=LU$, forward and back substitution, cost $\frac23n^3$ versus $n^2$ per solve, and pivoting.
- Key formula: $A=LU$, $L\mathbf y=\mathbf b$, $U\mathbf x=\mathbf y$.
- Visualiser: add an "L collects the multipliers" panel to `linsys` row reduction.
- Quick check: vector.
- Deps: G14.

**G47. New topic: Linear transformations and change of basis.**
- Type: new topic.
- Location: `linear-algebra/change-of-basis`, group "Systems & spaces", after span-independence.
- Scope: linear maps in general, the matrix of a map relative to a basis, $P^{-1}AP$, similarity, and why diagonalisation is a change of basis.
- Key formula: $[T]_{\mathcal B}=P^{-1}[T]_{\mathcal E}P$.
- Visualiser: the same transformation drawn on the standard grid and on a draggable custom-basis grid.
- Quick check: vector.
- Deps: `linear-algebra/span-independence`, G14.

**G48. New topic: Entropy and information.**
- Type: new topic.
- Location: `probability/entropy`, a new group "Information".
- Scope: self-information, entropy, joint and conditional entropy, mutual information (light), cross-entropy and KL divergence (the ML loss), prefix codes, Kraft inequality, Huffman coding, and a statement of the source coding theorem.
- Key formulas: $H(X)=-\sum p\log_2p$; $D_{KL}(p\Vert q)=\sum p\log\frac pq$; $\sum2^{-\ell_i}\le1$.
- Visualiser: probability sliders driving an entropy bar, plus a Huffman tree built step by step with the average code length compared to $H$.
- Quick check: number.
- Deps: `probability/random-variables`, `foundations/exponentials-logs`.

**G49. New topic: Asymptotic estimation.**
- Type: new topic.
- Location: `discrete/asymptotic-estimation`, group "Analysis of algorithms".
- Scope: Stirling, bounding sums by integrals ($H_n$, $\sum\log k=\Theta(n\log n)$), the $\log n!$ sorting lower bound, and amortised analysis (aggregate and potential methods; the dynamic array at sequences-sums.md:69). Also defines ∼ (N11).
- Key formulas: $n!\sim\sqrt{2\pi n}(n/e)^n$; $\int_1^{n+1}\frac{dx}x\le H_n\le1+\int_1^n\frac{dx}x$.
- Visualiser: staircase-versus-curve area plots for sums against integrals, and a dynamic-array cost bar chart with the running average.
- Quick check: number, choice.
- Deps: `discrete/asymptotics`, `calculus/integrals`.

**G50. New topic: Structural induction and invariants.**
- Type: new topic.
- Location: `logic-proof/structural-induction`, group "Proof".
- Scope: recursive definitions of lists, trees and expressions; structural induction; loop invariants for correctness; termination by well-ordering and decreasing measures.
- Key ideas: base constructors and recursive constructors; invariant plus termination gives correctness.
- Visualiser: build a binary tree and the proof steps highlight the base case and the inductive case per node; a loop-invariant stepper over binary search.
- Quick check: choice, number.
- Deps: `logic-proof/induction`.

**G51. New topic: Matchings and flows.**
- Type: new topic.
- Location: `discrete/matchings-flows`, group "Graphs".
- Scope: bipartite matching, Hall's theorem, stable matching (Gale–Shapley), max-flow min-cut, and Ford–Fulkerson.
- Key formulas: $|N(S)|\ge|S|$ for all $S$; max flow = min cut.
- Visualiser: a flow network where you step augmenting paths; the cut is highlighted at termination.
- Quick check: number.
- Deps: `discrete/graph-algorithms`, G24.

**G52. Extend Series with Taylor's theorem.**
- Type: extend topic.
- Location: `calculus/series`, new "Taylor's theorem with remainder" section.
- Scope: Taylor about $a$, the Lagrange remainder, error bounds (how many terms of $e^x$ give 6 digits), and links to how library functions compute and to G33.
- Key formula: $R_n=\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}$.
- Visualiser: add an error-band shading mode to the existing `series` visualiser.
- Quick check: number.
- Deps: G17.

**G53. Extend Derivatives and Applications.**
- Type: extend topic.
- Location: `calculus/derivatives` and `calculus/applications-derivatives`.
- Scope: implicit differentiation, derivatives of inverse functions ($\arctan$, $\ln$), $a^x$ and $\log_bx$, the MVT, and linear approximation.
- Key formulas: $(f^{-1})'(y)=1/f'(x)$; $(a^x)'=a^x\ln a$; $f(b)-f(a)=f'(c)(b-a)$.
- Visualiser: add a secant-parallel-tangent MVT mode to `derivative`.
- Quick check: expr.
- Deps: G12, G15.

**G54. Extend Error-correcting codes with linear codes.**
- Type: extend topic.
- Location: `number-theory/error-correcting-codes`. Alternatively a new topic `number-theory/linear-codes` in group "Coding theory".
- Scope: codes as subspaces of $\mathbb F_2^n$, generator matrix $G$, parity-check matrix $H$, syndrome $H\mathbf r^{\mathsf T}$, Hamming(7,4) in matrix form, and the Hamming bound. A one-paragraph Reed–Solomon teaser.
- Key formulas: $\mathbf c=\mathbf mG$; $H\mathbf c^{\mathsf T}=\mathbf 0$; $\sum_{i\le t}\binom ni\le2^{n-k}$.
- Visualiser: matrix-form encode and decode alongside the existing circles view.
- Quick check: vector.
- Deps: G14, `algebra/rings-fields`.

**G55. New topic: Regression and classification.**
- Type: new topic.
- Location: `statistics/regression`, group "Models".
- Scope: correlation and $R^2$, residual analysis, a statistical view of least squares, logistic regression (sigmoid, link to differential-equations.md:37), cross-entropy loss (link to G48), and gradient-descent fitting.
- Key formulas: $\sigma(z)=1/(1+e^{-z})$; $L=-\sum[y\log p+(1-y)\log(1-p)]$.
- Visualiser: click to add labelled points; the decision boundary trains live by gradient descent.
- Quick check: number.
- Deps: G36, G40, G48.

**G56. New topic: Bayesian inference.**
- Type: new topic.
- Location: `statistics/bayesian-inference`, group "Inference".
- Scope: priors and posteriors over a parameter, the Beta–Binomial conjugate pair, credible intervals, and posterior predictive (light).
- Key formula: Beta(α, β) prior with $k$ successes in $n$ gives Beta(α+k, β+n−k).
- Visualiser: prior and posterior curves updating with each coin flip you add.
- Quick check: number.
- Deps: `probability/conditional-bayes`, G20.

### Phase 4: optional

**G57. New topic: DFT and FFT.**
- Type: new topic.
- Location: `complex-numbers/fft`.
- Scope: the DFT as evaluation at roots of unity, the divide-and-conquer FFT and its $O(n\log n)$ cost (link to recurrences), and polynomial multiplication.
- Key formulas: $\hat a_k=\sum a_j\omega^{jk}$; $T(n)=2T(n/2)+O(n)$.
- Visualiser: a butterfly diagram stepping through an 8-point FFT.
- Quick check: vector.
- Deps: `complex-numbers/roots-of-unity`, `discrete/recurrences`.

**G58. New topic: Applications of integrals.**
- Type: new topic.
- Location: `calculus/applications-integrals`.
- Scope: area between curves, average value, volumes of revolution (brief).
- Key formulas: $\int(f-g)$; $\bar f=\frac1{b-a}\int f$.
- Visualiser: two draggable curves with the region between them shaded.
- Quick check: number.
- Deps: `calculus/integrals`.

**G59. New topic: Homomorphisms.**
- Type: new topic.
- Location: `algebra/homomorphisms`.
- Scope: homomorphisms, kernels, a formal definition of isomorphism, a light first isomorphism theorem, and examples ($\det$, $\bmod n$, $\exp$).
- Key formula: $\phi(ab)=\phi(a)\phi(b)$.
- Visualiser: two Cayley tables with a map; mismatched cells are highlighted.
- Quick check: choice.
- Deps: `algebra/groups`.

**G60. Extend Sets and Countability.**
- Type: extend topic.
- Location: `logic-proof/sets` and the countability page.
- Scope: Russell's paradox (one paragraph) and a statement of Cantor–Schröder–Bernstein.
- Visualiser: none.
- Quick check: choice.
- Deps: G9.

**G61. New topic: Parametric and polar curves.**
- Type: new topic.
- Location: `calculus/parametric-polar`.
- Scope: parametric curves, $dy/dx$, arc length, polar graphs (also used in graphics and Bézier curves).
- Key formulas: $\frac{dy}{dx}=\frac{\dot y}{\dot x}$; $L=\int\sqrt{\dot x^2+\dot y^2}\,dt$.
- Visualiser: a point traced along a curve with a time slider and its velocity vector.
- Quick check: number.
- Deps: G12, `calculus/integrals`.

---

## Phase 6 re-audit backlog (G62–G78)

Added on 2026-12-26 from the Phase 6 re-audit. The gap-finder's report is `audit/phase6-gaps.md`, and the math-verifier teaching gaps are listed in `audit/phase6-batch-*.md` and MATH_AUDIT_2.md. G1–G61 are all built. These items favour depth and clarity over breadth: one new topic, and the rest are extensions and fixes to existing pages.

### Phase 7: fixes and essential gaps

**G62. Extend Matchings & flows: stable matching.**
- Type: extend topic.
- Location: `discrete/matchings-flows`.
- Why: the summary in sections.yaml promises "stable marriage", but the page doesn't have it.
- Scope:
  - preference lists and blocking pairs;
  - Gale–Shapley, and why it stops within $n^2$ proposals;
  - the proposing side gets its best stable partner.
- Visualiser: step through the proposals on a 4×4 instance, with blocking pairs in red.
- Quick check: choice (final partner), number (proposals).

**G63. Extend Propositional logic: normal forms.**
- Type: extend topic.
- Location: `logic-proof/propositional-logic`.
- Why: Complexity uses "3-CNF" and "clauses" without defining them.
- Scope:
  - literals and clauses;
  - DNF from the true rows and CNF from the false rows;
  - rewriting with De Morgan and distributivity;
  - one resolution step.
- Visualiser: click truth-table rows to build the DNF terms or CNF clauses live.
- Quick check: choice, expr.

**G64. New topic: Descriptive statistics.**
- Type: new topic.
- Location: `statistics/descriptive-statistics`, first in Statistics; needs `random-variables`.
- Scope:
  - mean against median, and robustness;
  - quantiles and percentiles (p95 latency), IQR, box plot;
  - histograms and bin width;
  - sample standard deviation, as a preview of Estimation.
- Visualiser: a draggable dot plot with a live box plot and histogram, and a bin-width slider. An outlier moves the mean but not the median.
- Quick check: number (median, IQR).

**G65. Extend Joint distributions: conditional expectation.**
- Type: extend topic.
- Location: `probability/joint-distributions`.
- Scope:
  - $E[Y \mid X = x]$ from a table;
  - the law of total expectation;
  - first-step analysis, e.g. expected flips until HH.
  - Also fix while here: define $\sigma_X$ before using it.
- Visualiser: a joint table with each row's conditional mean, and their weighted average tracking $E[Y]$.
- Quick check: number.

**G66. Extend Graph theory: rooted trees and traversals.**
- Type: extend topic.
- Location: `discrete/graph-theory`.
- Scope:
  - root, depth, height, binary trees;
  - pre-, in- and post-order traversal, and expression trees with prefix and postfix notation;
  - a proof that a tree has $n - 1$ edges, by leaf removal.
- Visualiser: a traversal animator.
- Quick check: choice (visit order), number.

**G67. Fix the reading order and prerequisites.**
- Type: fix.
- Changes:
  - add an $O/\Theta$ row to Notation, with a link to Asymptotics, because Stages 1–2 use Big-O;
  - gloss $i$ in Polynomials;
  - put Linear systems before Determinants;
  - remove the eigenvalue forward references from Change of basis (or gloss them);
  - gloss independence in Random variables;
  - gloss the gradient in Regression;
  - add the missing `needs`: complexity → propositional-logic and graph-theory; error-correcting-codes → span-independence and modular-arithmetic; multiple-integrals → determinants and joint-distributions; numerical-integration → limit-theorems; root-finding → series;
  - point Taylor & convexity's Newton link at Applications of derivatives;
  - turn the plain-text cross-references (Numerical integration ×2, Applications of derivatives, Improper integrals, Confidence intervals) into links.
- Visualiser: none.

### Phase 8: recommended depth

**G68. Extend Orthogonality: complements, projection matrix, QR.**
- Location: `linear-algebra/orthogonality`.
- Scope:
  - the row space is the orthogonal complement of the null space;
  - $P = A(A^{\mathsf T}A)^{-1}A^{\mathsf T}$, with $P^2 = P = P^{\mathsf T}$;
  - normalise Gram–Schmidt to get $QR$.
- Visualiser: a 2-D subspace and its complement, with $\mathbf b$ split into its two parts.
- Quick check: vector.

**G69. Extend Vectors: inner products and norms.**
- Location: `linear-algebra/vectors`.
- Scope:
  - Cauchy–Schwarz and the triangle inequality, both on the sheet but never taught;
  - the $\ell_1$, $\ell_2$ and $\ell_\infty$ norms and their unit balls;
  - the link to $\lvert\rho\rvert \le 1$.
- Visualiser: overlaid unit balls with a draggable vector.
- Quick check: number.

**G70. Extend Hypothesis testing: the t-test.**
- Location: `statistics/hypothesis-testing`.
- Scope:
  - the one-sample $t$ statistic and its degrees of freedom;
  - a note on the paired case;
  - duality with the $t$ interval;
  - a numerical power example (the page has none).
- Visualiser: the $t$ density against the normal, with a df slider.
- Quick check: number, choice.

**G71. Extend Regression: overfitting and validation.**
- Location: `statistics/regression`.
- Scope:
  - train against test error as model complexity grows;
  - $k$-fold cross-validation;
  - MAP with a Gaussian prior is ridge regression.
- Visualiser: a polynomial-degree slider with train and test error curves.
- Quick check: choice, number.

**G72. Extend Recurrences: inhomogeneous recurrences and substitution.**
- Location: `discrete/recurrences`.
- Scope:
  - particular solutions, e.g. Towers of Hanoi, $a_n = 2a_{n-1} + 1$;
  - guess and prove by induction, e.g. $T(n) \le cn\log n$.
- Visualiser: the guessed closed form overlaid on the existing plot.
- Quick check: expr.

**G73. Extend Diagonalisation: PageRank.**
- Location: `linear-algebra/diagonalisation`.
- Scope:
  - the damping factor and the Google matrix;
  - power iteration;
  - why the second eigenvalue sets the speed.
- Visualiser: a 4-page link graph with an iterate button.
- Quick check: vector.

### Phase 9: small and optional

**G74. Extend First-order ODEs: systems.**
- Location: `calculus/differential-equations`.
- Scope:
  - $\mathbf x' = A\mathbf x$, e.g. predator–prey;
  - a second-order equation rewritten as a system;
  - vector Euler steps;
  - also derive the logistic solution, which the page never derives.
- Visualiser: a phase-plane trail.
- Quick check: vector.

**G75. Extend Counting: double counting and derangements.**
- Location: `discrete/counting`.
- Scope: combinatorial proof, derangements, and $!n \approx n!/e$.
- Visualiser: a hat-check shuffler.
- Quick check: number.

**G76. Extend Relations & functions: more on functions.**
- Location: `discrete/relations-functions`.
- Scope: composition, inverse functions, images and preimages, indicator functions.
- Visualiser: arrow diagrams with the preimage highlighted.
- Quick check: choice, vector.

**G77. Fix: teach what only the sheets and quizzes have.**
- Type: fix.
- Calculus:
  - the squeeze theorem, with the $\sin x/x$ proof, and $(1 + \frac1n)^n \to e$ in Limits;
  - $(\tan x)' = \sec^2 x$ in Derivatives;
  - the general-$a$ case of $\int\frac{dx}{a^2 + x^2}$;
  - define the radius of convergence earlier, and give a root-test example in Series.
- Number theory:
  - $\tau(n) = \prod(e_i + 1)$ in Divisibility & GCD; it is already quizzed;
  - $ax \equiv b$ solvable iff $\gcd(a, n) \mid b$, with an example such as $6x \equiv 4 \pmod{10}$;
  - why $\pm1$ are the only square roots of $1$ mod $p$;
  - an RSA signature example.
- Algebra: define quotient groups and normal subgroups in Homomorphisms.
- Computation: the formal NFA tuple and $2^Q$ in Finite automata.
- Statistics: the $(n - 1)$ derivation in Estimation.
- Probability:
  - $H(X,Y)$, $H(Y \mid X)$ and $I(X;Y)$ with a 2×2 example in Entropy;
  - the one-line derivation of Bayes' theorem.
- Discrete:
  - $\prec$ and subdivision defined where they are first used;
  - an Ore's-theorem application;
  - a worked L'Hôpital limit in Asymptotics.
- Linear algebra:
  - name the minor and cofactor in Determinants;
  - define algebraic and geometric multiplicity;
  - a warning that leading minors don't settle semidefiniteness;
  - build $U$ in the SVD example;
  - a numeric check of $P^{-1}AP$ in Change of basis.
- Foundations and complex numbers:
  - define a primitive root of unity;
  - the general transformation rule in Functions;
  - a synthetic-division table;
  - formula-sheet sections for the 6 Foundations lessons that have none;
  - say where Quine–McCluskey comes from in Boolean algebra.
- Multivariable: Newton's quadratic convergence needs an invertible Hessian.
- Quick check: reuse the existing generators where possible.

**G78. Fix the remaining notation clashes (N37–N43 in MATH_AUDIT_2.md).** *Done in Phase 6 (owner chose φ = totient, σ = standard deviation, 𝒩).*
- Type: fix.
- Changes:
  - totient against homomorphism $\varphi$;
  - standard deviation against sigmoid $\sigma$;
  - entropy against Hessian $H$;
  - damping $c$;
  - $\mathcal N$ against $N$;
  - birthday-problem letters;
  - code notation and $\mathbb Z_n^\times$.
- Each needs a deliberate choice, then a site-wide rename.
