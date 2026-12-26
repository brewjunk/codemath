# CodeMath maths audit 2 (Phase 6)

**Date:** 2026-12-26
**Scope:**
- all 98 lessons and all 13 formula sheets;
- all 479 quiz generators;
- the displayed text of every visualiser, in a separate pass.

**Method:**
- **Maths.** Four `math-verifier` agents ran in parallel and covered all 13 sections between them. Each recomputed the worked examples and numeric claims with SymPy, mpmath or plain Python. Each ran every generator for its sections over 300–400 seeds (no exceptions, a valid answer index, no duplicate choices, and the generator's own answer accepted by `check_answer`). They also recomputed about 300 generators independently from the prompt text.
- **Coverage.** A `gap-finder` agent compared the site with 15 university syllabi in 6 countries and with ACM/IEEE CS2023. Its report is in `audit/phase6-gaps.md` and its backlog is in GAPS.md (G62–G78).

The full per-batch reports, with every finding, are in `audit/`:

| Batch | Sections | File |
|---|---|---|
| A | Foundations, Logic & proof, Complex numbers | `audit/phase6-batch-A.md` |
| B | Calculus, Multivariable, Numerical methods | `audit/phase6-batch-B.md` |
| C | Linear algebra, Discrete | `audit/phase6-batch-C.md` |
| D | Probability, Statistics, Number theory, Algebra, Computation | `audit/phase6-batch-D.md` |

## Summary

| Batch | Lessons | Sheets | Generators | WRONG | MISLEADING | NIT | UNSURE | Verified (approx.) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 23 | 3 | 108 | 0 | 2 | 13 | 0 | 545 |
| B | 19 | 3 | 104 | 0 | 3 | 9 | 1 | 540 |
| C | 26 | 2 | 112 | 1 | 2 | 9 | 0 | 530 |
| D | 34 | 5 | 171 | 1 | 2 | 11 | 0 | 670 |
| **Total** | **98** | **13** | **479** (+16 shared) | **2** | **9** | **42** | **1** | **≈ 2,300** |

The generator counts add up to more than 479 because some generators were checked in two batches (for example the countability generators, which live in `logic.py`).

**Every page was covered.** Each batch confirmed that it covered every lesson and formula sheet in its folders, and the four batches together cover all 13 section folders.

**Bottom line:** no worked example in any lesson has a wrong answer, and no quiz generator returns a wrong value. The two WRONG findings were:
- **C2:** a formula-sheet row, planar edge bounds without $V \ge 3$.
- **D1:** a quiz that wanted a whole number but stored a fraction, so it marked the correct answer, $63$, wrong.

The misleading findings were mostly missing hypotheses:
- FTC with no continuity condition (B3);
- dominant eigenvalues with no strictness condition (C3);
- De Moivre's theorem with no integer $n$ (A2);
- ⌈log₂ n!⌉ presented as the optimum rather than a lower bound (C1);
- a Monte Carlo comparison that mixed up $n$ and $N$ (B2);
- a precision claim about $\sin x/x$ (B1).

## Resolution (2026-12-26)

**All 54 findings are resolved:** the 2 WRONG, 9 MISLEADING, 42 NIT and 1 UNSURE. Each batch file gives the fix applied. Quiz text also got one site-wide change. `app/quiz/__init__.py` now tidies every generated prompt, solution and choice with value-preserving rewrites only:
- "$+ -3$" becomes "$- 3$", and "$- -3$" becomes "$+ 3$";
- "$\cdot -1$" becomes "$\cdot(-1)$";
- unit coefficients ("$1\lambda$", "$1x$", "$1e^{x}$", "$A + 1I$") lose the $1$.

The generators that printed $0$ or $1$ coefficients in a *question* were also fixed at the source:
- `limit_at_infinity`, `exponential_ivp`, `continuity_k`, `linear_steady_state`;
- `eigenvalues_2x2`, `characteristic_roots`;
- `composition`, `sigma_eval`, `linear_transform`.

A zero term in a worked sum, such as $9 + 25 + 4 + 0$, is deliberate and was left alone.

## Notation conflicts

| # | Conflict | Status |
|---|---|---|
| N30 | $\Rightarrow$ (Notation) and $\to$ (Logic) were never said to be the same | fixed: "also written $p \to q$" |
| N31 | `//` was called both integer division and floor division | fixed: floor division everywhere |
| N32 | Stars and bars: $n$ and $k$ swap roles between the lesson and the sheet | fixed: the sheet now matches the lesson, $\binom{n+k-1}{k-1}$ |
| N33 | Markov matrix: $T$ in the lesson, $P$ in a readout | fixed: $T$ |
| N34 | First-order ODE: $P, Q, t$ on the sheet; $p, q, x$ in the lesson | fixed: $p, q, x$ |
| N35 | $\kappa(A)$ pointed to Matrix algebra, which doesn't define it | fixed: points to SVD & PCA, as $\sigma_1/\sigma_n$ |
| N36 | Rational-root letters ($p/q$ clashing with $p(x)$); $r, \theta$ against $R, \phi$ for general roots | fixed |
| N37 | $\varphi$ is both Euler's totient and a homomorphism (both on the Algebra sheet) | fixed: homomorphisms are now $\psi$; $\varphi$ is only the totient |
| N38 | $\sigma$ is both a standard deviation and the sigmoid (Statistics) | fixed: the logistic function is $\operatorname{sig}$, an activation is $g$ |
| N39 | $H$ is both entropy (Lagrange) and the Hessian, on neighbouring pages | fixed: the Lagrange page says its $H$ is entropy |
| N40 | $c$ is both damping and the constant term in second-order ODEs | fixed: damping is $\gamma$ |
| N41 | $\mathcal N(\mu, \sigma^2)$ in Probability and $N(\mu, \sigma^2)$ in Statistics | fixed: $\mathcal N$ everywhere |
| N42 | Birthday problem: $k$ keys in the lesson, $n$ on the sheet | fixed: $k$ keys everywhere |
| N43 | Codes: $(7,4)$ mixed with $[n, k]$; $\mathbb F_2$ against $\mathbb Z_2$/GF(2); $\mathbb Z_n^\times$ in one visualiser | kept: Hamming(7,4) and $[n, k]$ are both standard names; $\mathbb Z_n^*$ is used |
| N44 | Machine epsilon is $2^{-52}$ here and $2^{-53}$ in Higham/LAPACK | accepted: the site's convention is stated, with $u = \varepsilon/2$ |

## Teaching gaps

The verifiers listed about 35 places where a beginner would get stuck:
- a symbol used before it is defined;
- a formula that only the sheet or a quiz has;
- a main result with no worked example.

They are merged with the gap-finder's findings into GAPS.md, items G62–G78.
