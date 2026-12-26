# TODO

Items for the owner to review. Newest first.

## Phase 6 re-audit review (2026-12-26)

The whole-site audit is in MATH_AUDIT_2.md and all 54 findings are fixed.

- [ ] **Approve or trim the new backlog** (GAPS.md, G62–G78, in Phases 7–9):
  - Phase 7 is the essentials: stable matching, CNF/DNF, descriptive statistics, conditional expectation, tree traversals, and reading-order fixes.
  - Phase 8 adds depth: QR and projections, norms, the t-test, overfitting, recurrences, PageRank.
  - Phase 9 is optional.
- [ ] **Decide the notation clashes** (MATH_AUDIT_2.md N37–N43):
  - φ (totient or homomorphism);
  - σ (standard deviation or sigmoid);
  - H (entropy or Hessian);
  - 𝒩 or N for the normal distribution;
  - the others listed there.
- [ ] **Spot-check the quiz tidy-up.** Every generated question now has "+ −3" rewritten as "− 3", and "1λ" or "1x" shortened to "λ" or "x" (`app/quiz/__init__.py`, `_tidy`).
- [ ] **Two wording calls the verifiers flagged but you may want to phrase yourself:**
  - Root-finding: the history of the Babylonian/Heron method.
  - Limits CS note: sin x/x and `expm1`.

## Phase 5 maths review (2026-12-26)

The math-verifier checked the Phase 5 pages and found one real error and some small points. All of them are fixed; these are the ones worth a second look.

- [ ] **Volume of revolution: the "exact" value was wrong outside the shape** (`/calculus/applications-integrals`, the *Volume of revolution* mode).
  - **Problem:** the a and b sliders ran from −1 to 5, but the sphere only exists from 0 to 4 and the bowl (√x) only from 0. Outside those ranges the disc sum was right and the "exact" formula was wrong, so the error never went away. For example, the sphere on [−1, 4] showed 26.18 instead of 33.51.
  - **Fix:** each curve now has its own allowed interval, and the sliders stop at its edges. This also applies to √x in *Average value*.
  - **To check:** drag a and b to the ends for every shape, and confirm the error shrinks towards 0 as you add discs.
- [ ] **Homomorphisms, ℤ₄ → V₄:** the lesson said "some cells always stay red". Four maps (all of them non-bijections) do make every cell agree, so it now says "as long as the four arrows hit four different elements".
- [ ] **Sets, Russell's paradox:** the ZF sentence was oversimplified. It now says a property can only carve out a subset of an existing set, and that new sets come from specific rules such as pairing, union and power set.
- [ ] **Smaller wording fixes:**
  - the sign-of-a-permutation row now gives all four parity cases;
  - "injective iff trivial kernel" now proves both directions;
  - roses need $k$ to be a positive integer;
  - the bit-reversal example now says $n = 8$;
  - the FFT cost is now $\Theta(d_Ad_B)$;
  - the spectrum caption now covers $f_1 = f_2$;
  - the $2^x$ distractor now maps to ℚ.
- [ ] **Quiz tweaks:** bit-reversal questions skip palindromic indices, whose answer would be the index itself. Bézier questions avoid $P_2 = P_3$.
