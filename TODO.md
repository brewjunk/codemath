# TODO

Items for the owner to review. Newest first.

## Phase 6 re-audit review (2026-12-26)

The whole-site audit is in MATH_AUDIT_2.md and all 54 findings are fixed.

- [x] Notation, decided by the owner:
  - φ is Euler's totient only; a homomorphism is now ψ.
  - σ is standard deviation only; the logistic function is now sig(z), and a general activation is g.
  - The normal distribution is written 𝒩(μ, σ²) everywhere.
- [x] The remaining clashes:
  - damping is γ, so c is only the constant coefficient;
  - the birthday bound uses k keys in m buckets on the sheet too;
  - the Lagrange page says its H is entropy, not the Hessian;
  - Hamming (7,4) and linear [n, k] codes keep their standard names.
- [x] Backlog G62–G78 approved as listed (Phases 7–9). G78 is now done.
- [x] Quiz tidy-up covered by `tests/test_quiz_tidy.py`.
- [x] Kept the verifiers' wording for the Babylonian/Heron history and the sin x/x / `expm1` note.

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
