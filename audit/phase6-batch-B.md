# Phase 6 re-audit — batch B (Calculus, Multivariable, Numerical)

Coverage: all 19 lessons and 3 formula sheets; 104 quiz generators × 300 seeds, 98 of them recomputed independently; captions of 19 visualisers.
About 210 claims verified by code and 330 by reasoning. Totals: 0 WRONG, 3 MISLEADING, 9 NIT, 1 UNSURE.

## Findings

| id | severity | where | issue | fix |
|---|---|---|---|---|
| B1 | MISLEADING | limits.md:87 | sin x/x loses no precision near 0 (only x = 0 is a problem); there is no libm sinc; "Big-O is about limits" | reword: expm1 only; O is boundedness |
| B2 | MISLEADING | numerical-integration.md:64 | "MC needs only n for the same error as an n^d grid" | compare errors O(N^{-2/d}) and O(N^{-1/2}) |
| B3 | MISLEADING | integrals.md:33,47, calculus formulas | FTC stated without f continuous | add the hypothesis |
| B4 | NIT | integration-techniques.md:117 | CAS "decide integrability with Risch" | heuristics plus partial Risch |
| B5 | NIT | calculus formulas:78 | ∫e^{-cx} needs c > 0 | add it |
| B6 | NIT | improper-integrals.md:42 | x^n e^{-x} = n! "for n ≥ 0" | converges for n > −1; n! for whole n, Γ(n+1) in general |
| B7 | NIT | derivatives.md:127, partial-derivatives.md:55 | f′ = 0 at max/min without "interior, differentiable" | add the conditions |
| B8 | NIT | matrix-calculus.md:77, backprop.js | backward pass ≈ 1× the forward cost | a small constant multiple |
| B9 | NIT | floating-point-error.md:40, numerical formulas:9 | fl bound ignores overflow and subnormals | add the proviso |
| B10 | NIT | floating-point-error.md:22,42 | normal range only; "above 2^53 the gap is 2" | mention subnormals; say "between 2^53 and 2^54" |
| B11 | UNSURE | root-finding.md:55 | "Babylonian, around 4000 years old" | Babylonian/Heron, tablets about 1800 BC |
| B12 | NIT | multivariable formulas:47 | "unit circle" for general n | unit sphere |
| B13 | NIT | quiz calculus.py (several) | 1 and 0 coefficients shown; ode2_ivp can be trivial | tidy; resample |

## Notation conflicts

- First-order ODE: p, q and x in the lesson; P, Q and t on the sheet; the quizzes are split.
- H is entropy (Lagrange) and also the Hessian on neighbouring pages.
- c is damping and also the constant term in second-order-odes.
- Machine epsilon: the site uses 2^{-52} with u = ε/2 (stated; Higham uses 2^{-53}).

## Teaching gaps (backlog candidates)

- limits: the squeeze theorem and (1 + 1/n)^n → e are on the sheet only; the standard limits are unjustified.
- derivatives: (tan x)′ = sec²x is on the sheet only, but integration-techniques uses it.
- integration-techniques: the general a in ∫dx/(a²+x²) is quizzed but not taught.
- series: "radius of convergence" is used before it is defined; the root test has no example but is quizzed.
- differential-equations: the logistic solution is never derived.
- floating-point-error:74: the κ(A) pointer is wrong (it should point to svd-pca, 2-norm).
- Plain-text cross-references should be links (numerical-integration ×2, applications-derivatives, improper-integrals).
- taylor-convexity:47: quadratic convergence of Newton needs H invertible.
