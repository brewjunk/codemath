# Phase 6 re-audit — batch C (Linear algebra, Discrete)

Coverage: all 26 lessons and 2 formula sheets; 112 quiz generators × 400 seeds, about 30 of them recomputed independently; about 60 visualiser strings.
About 200 claims verified by code and 330 by reasoning. Totals: 1 WRONG, 2 MISLEADING, 9 NIT, 0 UNSURE. No worked example is wrong.

## Findings

| id | severity | where | issue | fix |
|---|---|---|---|---|
| C1 | MISLEADING | quiz discrete.py `sorting_lower_bound` | asks for the true minimum; ⌈log₂ n!⌉ is only a lower bound (n = 12, 13 differ) | ask for the decision-tree lower bound |
| C2 | WRONG | discrete/formulas.md:164 | planar edge bounds without V ≥ 3 (K₂ fails) | add "simple, V ≥ 3" |
| C3 | MISLEADING | diagonalisation.md:17, eigenvalues.md:53, markov.js | dominance needs a strictly largest \|λ\| | add the strictness condition and the ±1 oscillation case |
| C4 | NIT | planar-graphs.md:23 | "every face bounded by ≥ 3 edges" false for P₃ | boundary walk of length ≥ 3 when E ≥ 3 |
| C5 | NIT | planar-graphs.md:54 | C₃ and C₄ satisfy Dirac | say n ≥ 5 |
| C6 | NIT | linear-systems.md:16 | "never exactly two solutions" false over 𝔽₂ | "over the real numbers" |
| C7 | NIT | linear-algebra/formulas.md:45 | unique solution also needs consistency | add "consistent" |
| C8 | NIT | Euler circuit statements | isolated vertices | "ignoring isolated vertices" |
| C9 | NIT | relations-functions.md:10 | relations from A to B never defined | add the definition |
| C10 | NIT | countability.md:21 | zig-zag lists ℚ⁺ only | add 0, ±qᵢ interleaving |
| C11 | NIT | matrix.js | complex eigenvalues "a rotation" | "every direction gets turned" |
| C12 | NIT | quiz text in linear_algebra.py and discrete.py | sign artefacts ("A − −1I", "0λ", "+ −4k") | bracket negatives; drop 0 and 1 coefficients |

## Notation conflicts

- Stars and bars: n and k swap roles between counting.md:48-50 and counting.md:22 / discrete/formulas.md:49.
- Markov matrix: T in the lesson, but the markov.js readout says x₀Pⁿ.
- T means a linear map, a transition matrix and a running time on neighbouring pages (minor).
- countability.md never restates that ℕ includes 0.

## Teaching gaps (backlog candidates)

- partial-orders:27: ≺ is used before it is defined.
- planar-graphs:35: "subdivision" is not defined.
- determinants:30: the minor M_ij and cofactor sign are not named.
- eigenvalues, diagonalisation: algebraic and geometric multiplicity are not defined.
- symmetric-matrices:54: needs a warning that leading minors ≥ 0 don't imply semidefinite (diag(0, −1)).
- svd-pca: the example stops before u₁ = Av₁/σ₁.
- graph-theory:38: "a tree has n − 1 edges" has no proof.
- asymptotics:38: the L'Hôpital claim has no worked limit.
- change-of-basis:47: P⁻¹AP is asserted without a numeric check.
