# Phase 6 re-audit — coverage (gap-finder)

Sources: 15 institutions in 6 countries plus ACM/IEEE CS2023:
- MIT 6.1200J, 18.01SC, 18.05, 18.06
- Stanford CS103, CS109
- CMU 15-151, 10-606
- Cambridge Discrete Maths and Intro to Probability
- Oxford Linear Algebra
- Edinburgh INFR08031
- Melbourne COMP30026
- ANU MATH1005
- TU Dresden INF-25-Ba-Ma2
- NUS CS1231S, ST2334, MA1521, MA1522
- Toronto CSC240
- CS2023 MSF (Gamma)

The previous URLs are in GAPS.md §1; the new ones are listed in the gap-finder report summary.

Verdict: the site covers almost everything that two or more syllabi agree on. What remains is a handful of real gaps, about ten reading-order defects, and sheet- or quiz-only formulas that no lesson teaches.

## Ranked gaps

1. **Conditional expectation and the law of total expectation.** Nowhere on the site; needed for expected running times. Extend joint-distributions.
2. **Descriptive statistics.** Median, quantiles, IQR, box plot, histogram are missing. New topic statistics/descriptive-statistics, first in Statistics.
3. **CNF/DNF, clauses and literals.** complexity.md:49 uses "3-CNF" and "clauses" but they are never defined. Extend propositional-logic.
4. **Rooted and binary trees, and traversals.** None on the site; "a tree has n−1 edges" has no proof. Extend graph-theory.
5. **Stable matching.** Promised in the matchings-flows summary but absent. Extend matchings-flows.
6. **Orthogonal complements, the projection matrix and QR.** Gram–Schmidt is never normalised and QR never given. Extend orthogonality.
7. **Cauchy–Schwarz, the triangle inequality, ℓ1/ℓ2/ℓ∞ norms.** These would justify \|ρ\| ≤ 1. Extend vectors.
8. **t-test.** The t interval exists but there is no t test. Extend hypothesis-testing.
9. **Overfitting, cross-validation, MAP = ridge.** Extend regression.
10. **Inhomogeneous recurrences and substitution proofs.** Towers of Hanoi, T(n) ≤ cn log n. Extend recurrences.
11. **PageRank and power iteration.** Extend diagonalisation.
12. Optional:
    - systems of ODEs and vector Euler;
    - double counting and derangements;
    - images, preimages, composition and indicator functions.

## On-ramp defects (reading order)

- O/Θ are used in Stages 1–2 (exponentials-logs, sequences-sums, roots-of-unity, fft, limits, series) but only taught in Discrete. Add a notation.md row.
- determinants uses row operations and triangular matrices before linear-systems (sections.yaml:93-94).
- change-of-basis.md:50-64 uses trace, the characteristic polynomial and eigenvectors before eigenvalues; rank-inverses.md:70 says "eigenvalue".
- regression (Stage 3) uses partial derivatives, gradient and convexity from Stage 4.
- polynomials.md:26,53 uses complex roots before Complex numbers.
- Missing `needs`:
  - complexity → propositional-logic, graph-theory
  - error-correcting-codes → span-independence, modular-arithmetic
  - multiple-integrals → determinants, joint-distributions
  - numerical-integration → limit-theorems
  - root-finding → series
  - taylor-convexity.md:47 forward-links to numerical/root-finding
- Undefined in place:
  - gcd in structural-induction and roots-of-unity
  - independence in random-variables:51
  - ‖A‖ and κ(A) in floating-point-error:74 (the pointer is wrong)
  - P, Q against p, q in the linear-ODE sheet row
  - the stars-and-bars convention differs between counting.md:50 and discrete/formulas.md:49
  - ⇒ and ⟺ in equations-inequalities

## Sheet- or quiz-only formulas (no lesson teaches them)

- Calculus: the squeeze theorem.
- Linear algebra: the triangle inequality.
- Discrete: the binary counter takes fewer than 2n flips.
- Number theory:
  - τ(n): **quizzed but not taught**
  - ax ≡ b solvable iff gcd(a,n) \| b
  - RSA signatures
- Algebra:
  - φ(n) generators
  - gcd(n,m) homomorphisms ℤₙ → ℤₘ
- Numerical:
  - the central difference with h ≈ ε^{1/3}
  - 2²⁴ exact integers in single precision

## Proposed backlog (G62–G77)

**Phase A: fixes and essential gaps**

| id | item |
|---|---|
| G62 | stable matching (Gale–Shapley) in matchings-flows |
| G63 | CNF/DNF in propositional-logic |
| G64 | new topic: descriptive statistics |
| G65 | conditional expectation in joint-distributions |
| G66 | rooted trees and traversals in graph-theory |
| G67 | reading-order and `needs` fixes |

**Phase B: recommended depth**

| id | item |
|---|---|
| G68 | orthogonal complements, projection matrix, QR |
| G69 | inner products, norms, Cauchy–Schwarz |
| G70 | t-test |
| G71 | overfitting, cross-validation, MAP = ridge |
| G72 | inhomogeneous recurrences and substitution |
| G73 | PageRank |

**Phase C: small and optional**

| id | item |
|---|---|
| G74 | systems of ODEs |
| G75 | derangements and double counting |
| G76 | images, preimages, composition |
| G77 | teach the sheet-only formulas listed above |
