# Phase 6 re-audit — batch D (Probability, Statistics, Number theory, Algebra, Computation)

Coverage: all 34 lessons and 5 formula sheets; 171 quiz generators × 400 seeds; text of 30 visualisers.
About 200 claims verified by code and 470 by reasoning. Totals: 1 WRONG, 2 MISLEADING, 11 NIT, 0 UNSURE.

## Findings

| id | severity | where | issue | fix |
|---|---|---|---|---|
| D1 | WRONG | app/quiz/probability.py `chebyshev_sample_size` | answer can be fractional (125/2); "63" rejected | round up with ceil; explain in solution |
| D2 | MISLEADING | algebra/rings-fields.md:14 | only left distributivity stated | state both sides |
| D3 | MISLEADING | computation/finite-automata.md:60 | "contains 11 needs 4 DFA states"; minimal is 3 | the construction reaches 4 sets; minimal DFA has 3 |
| D4 | NIT | probability/joint-distributions.md:36 | garbled ρ = ±1 sentence; positive variances not required | reword |
| D5 | NIT | number-theory/formulas.md:45 | Miller–Rabin condition lacks 1 ≤ a ≤ n−1 | add base condition |
| D6 | NIT | number-theory/formulas.md:8 | gcd(a,0) = a | = \|a\| |
| D7 | NIT | computation/formulas.md:25 | ww not regular needs alphabet ≥ 2 | specify w ∈ {a,b}* |
| D8 | NIT | computation/formulas.md:37 | 2n−1 steps needs n ≥ 1 | add n ≥ 1 |
| D9 | NIT | probability/randomised-algorithms.md:77 | power of two choices: ln ln n | about log₂ ln n = Θ(log log n) |
| D10 | NIT | distributions.md:56, continuous-random-variables.md:44 | e^{-(x-μ)²/2σ²} ambiguous | bracket (2σ²) |
| D11 | NIT | continuous-random-variables.md:61 | "normal CDF has no formula" | no closed form in elementary functions |
| D12 | NIT | algebra/rings-fields.md:25 | composite n = ab zero divisors | 1 < a, b < n |
| D13 | NIT | algebra/groups.md:66 | a^{p−1} = 1 for every a | ≡ 1 (mod p) for p ∤ a |
| D14 | NIT | number-theory/formulas.md:91 | Hamming family needs r ≥ 2 | add r ≥ 2 |

## Notation conflicts

- Units group: ℤ_n^* everywhere, but modclock.js shows ℤ_n^×.
- φ is Euler's totient and also a homomorphism; both on algebra/formulas.md.
- σ is a standard deviation and also the sigmoid (statistics/regression.md, statistics/formulas.md).
- Normal: 𝒩(μ, σ²) in Probability, N(μ, σ²/n) in Statistics.
- Log base: estimation.md uses log for ln; regression and entropy use ln / log₂.
- Birthday problem: k keys in the lesson, n on the formula sheet.
- Codes: (7,4) and (15,11) mixed with [n, k]; 𝔽₂ against ℤ₂ / GF(2) in Algebra.

## Teaching gaps (backlog candidates)

- divisibility-gcd: τ(n) = ∏(eᵢ+1) is on the sheet and in the quiz but not taught.
- modular-arithmetic: ax ≡ b solvable iff gcd(a,n) | b is not taught (e.g. 6x ≡ 4 mod 10).
- homomorphisms: G/ker φ is used without defining quotient groups or normal subgroups.
- finite-automata: δ : Q×Σ → 2^Q and the formal NFA tuple are on the sheet only.
- estimation: E[Σ(Xᵢ−X̄)²] = (n−1)σ² is asserted without the derivation.
- entropy: H(X,Y), H(Y|X) and I(X;Y) are named with no formulas or example.
- primality: ±1 being the only square roots of 1 mod p needs its one-line reason.
- conditional-bayes: Bayes' theorem has no one-line derivation.
- hypothesis-testing: power has no numeric example (δ = 2.5, α = 0.05 gives ≈ 0.705).
- joint-distributions: σ_X is used before it is defined.
- confidence-intervals:43: "see Bayesian inference" should be a link.
