# Phase 6 re-audit — batch A (Foundations, Logic & proof, Complex numbers)

Coverage: all 23 lessons and 3 formula sheets; 108 quiz generators × 400 seeds, 62 of them recomputed independently; captions of 21 visualisers.
About 150 claims verified by code and 395 by reasoning. Totals: 0 WRONG, 2 MISLEADING, 13 NIT, 0 UNSURE.

## Findings

| id | severity | where | issue | fix |
|---|---|---|---|---|
| A1 | MISLEADING | powers-roots.md:51 | surd defined as "not a whole number" | an irrational root |
| A2 | MISLEADING | polar-form.md:52, complex formulas:26 | De Moivre stated without integer n | "for every integer n" |
| A3 | NIT | predicate-logic.md:75 | Big-O quantifier lacks c > 0 | add c > 0 |
| A4 | NIT | logic-proof/formulas.md:73-74 | induction base 1 but "∀n" (0 ∈ ℕ) | for all n ≥ 1 |
| A5 | NIT | complex-arithmetic.md:53, sheet | division with no w ≠ 0 | add w ≠ 0 and z ≠ 0 |
| A6 | NIT | polar-form.md:20 | arg 0 undefined | note it |
| A7 | NIT | coordinates-lines.md:52 | perpendicular rule with m = 0 | state the horizontal/vertical case |
| A8 | NIT | foundations/formulas.md:25 | p/q clashes with p(x) | use r/s |
| A9 | NIT | exponentials-logs.md:34, sheet | log laws with no domain | x, y > 0 |
| A10 | NIT | arithmetic.md:86 | // is floor division, not integer division | fix, with the −7 // 2 example |
| A11 | NIT | notation.md:44 | b % a == 0 fails for a = 0 | add a ≠ 0 |
| A12 | NIT | complex formulas:38-39 | reuses r, θ; needs R > 0 | use R, φ |
| A13 | NIT | quiz foundations.py `composition` | "-1x", "1x", "+ 0" | tidy the display |
| A14 | NIT | quiz foundations.py `geometric_sum` | "3 + -6" | tidy the display |
| A15 | NIT | exponentials-logs.md:82 | binary search takes exactly log₂ n steps | about log₂ n |

## Notation conflicts

- ⇒ in notation.md and → in propositional-logic, never said to be the same.
- // is called integer division in one place and floor division in another.
- The rational-root letters, and R/φ against r/θ, differ between the lessons and the sheet.

## Teaching gaps (backlog candidates)

- roots-of-unity: "primitive" is not defined.
- functions: the general transformation rule (x/b + h, ay + k) is missing.
- foundations/formulas.md: no sections for 6 of the 12 lessons (arithmetic, algebraic manipulation, coordinates, equations, powers, notation).
- complex-arithmetic:33: "lengths and angles" used before modulus and argument are defined.
- polynomials:79: synthetic division has no coefficient table.
- O(·) is used before the asymptotics page; add a link.
- boolean-algebra:71: Quine–McCluskey is mentioned without explanation.
