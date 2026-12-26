# CodeMath restructure: decisions

Agreed 2026-12-26. Inputs: [MATH_AUDIT.md](MATH_AUDIT.md) and [GAPS.md](GAPS.md).

**Goal:** turn CodeMath into a clear, minimal four-stage path that takes someone from school maths to a full CS-degree understanding, with every page mathematically correct.

## Decisions

| # | Decision | Reason | Given up | Reversible? |
|---|---|---|---|---|
| 1 | Organise the site into **stages**, not a flat list of sections | Keeps the home page minimal as sections grow from 9 to 14 | A single flat menu | Moderately (nav and template work) |
| 2 | **4 stages.** 1 Foundations. 2 Core: Logic & proof, Complex numbers, Calculus, Linear algebra, Discrete. 3 Applied: Probability, Statistics, Number theory & crypto, Algebraic structures. 4 Advanced: Multivariable & optimisation, Numerical methods, Computation & complexity | Fixes the prerequisite order (logic and complex numbers before calculus); max 5 sections per stage | A theme-based layout | Yes (`sections.yaml`) |
| 3 | Stage 1 is **one Foundations section**: the new school-maths topics plus the current Foundations. School topics carry a "School maths" badge | One obvious starting place; graduates can see what to skip | A separate "Start here" section | Yes |
| 4 | A **path map that also shows progress**: a line of points on the home page (one per section, grouped by stage) and on each section page (one per topic). Clicking a point opens it | Shows the route and the progress in one element | A time-series progress chart | Yes |
| 5 | A topic is **done** when all its quick-checks have been answered correctly at least once. Points have 3 states: not started, visited, done. Stored in `localStorage` | Measures understanding, needs no accounts | Syncing across devices | Yes |
| 6 | The path is a **recommendation**, and every page stays open. Each topic shows "Needs: X, Y" with links | Graduates revising can jump straight to any topic | Enforced order | Yes |
| 7 | **Scope is all of it:** the 50 audit findings, the 29 notation conflicts (N1–N29), the restructure, and GAPS Phases 1–4 (G1–G61) | You want the full source | A smaller first release | Partly (new content is additive) |
| 8 | Built **phase by phase**: audit fixes, then stages/path/progress, then Phases 1, 2, 3 and 4. After each phase: pytest, vizcheck, math-verifier on the new pages, commit and push, then **stop for your review** | Keeps maths review in batches you can manage | Speed | Yes |
| 9 | Every new topic meets the **full standard**: visualiser, lesson, 1–2 worked examples, at least 4 quiz generators | Consistency, and decision 5 needs quizzes everywhere | Build speed (about 40 visualisers, about 160 generators) | Yes |

## Accounts (Phase 1b, agreed 2026-12-26)

These replace the original "no accounts" rule.

| # | Decision | Reason | Given up | Reversible? |
|---|---|---|---|---|
| 10 | Optional accounts that sync progress | Progress should follow you across devices | A purely static, storage-free site | Hard once people have accounts |
| 11 | Host on the same server as slowbrew (Apache + Passenger) | Reuse an existing setup | Full control of TLS | Moderate |
| 12 | Cloudflare in front for post-quantum TLS (hybrid X25519 + ML-KEM between browser and Cloudflare) | The shared host controls Apache's TLS | Cloudflare sees the traffic; the Cloudflare-to-host leg stays classical unless the host upgrades | Yes (a DNS change) |
| 13 | Username plus a 7-digit PIN, hardened: a secret pepper outside the database, rate limits and lockout | Simple, like slowbrew | Strength: the PIN is weak if the pepper and the database leak together | Yes |
| 14 | The site generates the PIN and shows it once when you join | No 1234567s or birthdays | Choosing your own PIN | Yes |
| 15 | Forgotten PIN: the owner resets it with an admin command; no email is stored | Progress must never be lost; nothing personal is stored | Self-service recovery | Yes |
| 16 | Guests keep using the site. On Join or Return, browser and account progress are merged (a union); after that the account is the source of truth | Nothing is lost, and every page stays open | Simpler "account replaces browser" logic | Yes |
| 17 | Progress is kept indefinitely; accounts are never deleted automatically | The owner's requirement | Storage grows slowly | Yes |
| 18 | A device stays logged in for 30 days from its last visit, or until Logout. The session is a random 256-bit token in a Secure, HttpOnly, SameSite cookie, stored hashed on the server | Low friction, and a session can be revoked | Staying logged in forever | Yes |
| 19 | Masthead, top right, next to DARK/LIGHT. Logged out: "Join the class / Return to class", each opening a small drop-down panel. Logged in: "Current user: xxx / Logout" | You keep your place on the page | Separate login pages | Yes |
| 20 | Built now as Phase 1b, with its own review, before GAPS Phase 1 | Later topics' progress syncs from day one | Content arrives a bit later | Yes |

**Cryptography:** only hash-based and symmetric primitives, all quantum-safe.
- PIN hashing: HMAC-SHA256 with the pepper, then scrypt.
- Session tokens: random 256-bit tokens, stored as SHA-256 hashes.
- No RSA, ECDSA or JWT signatures.

Grover's algorithm only halves symmetric strength, which leaves 128 bits or more. The PIN's low entropy is a separate limit; the pepper and lockouts protect it.

**Defaults:**
- Usernames: 3–20 characters (`a–z 0–9 - _`), case-insensitive and unique.
- Lockout: 5 wrong PINs locks the account for 15 minutes; about 30 attempts per IP per hour; joins are limited per IP.
- Storage: SQLite. The pepper lives in an environment variable or a file outside the web root.
- POST requests: SameSite cookies plus an Origin check, with JSON bodies only.

**Open:**
- The host's Python version and Passenger support.
- Whether the host's own TLS supports ML-KEM.
- Whether to add a "delete my account" button.

## Phase 2 defaults (chosen by the builder, reversible; for owner review)

- **School-maths skip check.** Each school page opens with one line: "School maths. Already know it? Try the N quick checks." It links to the quick checks. Getting each one right once marks the topic done, exactly as on any other page. There is no separate placement test.
- **Moved topics redirect.** Topic slugs are unique site-wide, so an old URL such as `/logic-proof/countability` answers with a 301 to the topic's new home. Phase 3's move of partial derivatives gets this for free.
- **Matrix algebra** is its own topic, between Matrix transformations and Determinants, rather than a section inside Matrix transformations.
- **Inverse trig** goes in Trigonometry, with an *Inverse trig* mode in the unit-circle interactive. **Long division** goes in Polynomials, with a *Divide by* choice in the polynomial interactive.

## Phase 3 defaults (chosen by the builder, reversible; for owner review)

- **Placement.** Continuous random variables, Joint distributions, Inequalities & the law of large numbers, and Probability in algorithms follow Distributions, in that order. Improper integrals follows Integration techniques. Directed graphs follows Graph theory.
- **Numerical integration has its own interactive** (`quadrature`: trapezoid, Simpson, Monte Carlo and a log-log error plot) instead of extra modes in `riemann`, so the Integrals page stays simple.
- **The regex tester is a real Thompson-NFA engine**, not the browser's `RegExp`. It runs in linear time, so no pattern can hang the page, and it shows the NFA's size.
- **Statistics uses fixed tables in quick checks** (Φ at 1, 1.5, 2, 2.5, 3; t* for 4, 9 and 29 df; z* for 80/90/95/99%) and gives them in the question, so no lookup is needed.
- **Bayesian inference and Regression** stay "coming soon": they are G39+ in the gap list, so they belong to Phase 4.
- **vizcheck now always moves every slider** (min, max, middle) and clicks every checkbox, even on interactives with no chips. Before, sliders were only exercised inside chip loops.

## Phase 4 defaults (chosen by the builder, reversible; for owner review)

- **Partial derivatives moved** from Calculus to the new Multivariable section, first in its Derivatives group. The old URL `/calculus/partial-derivatives` redirects (301), and its formula block moved to the Multivariable sheet.
- **Python 3.10+ compatibility is enforced.** Before 3.12, an f-string's `{}` can't contain a backslash or reuse the outer quote. Such pieces go in module constants or local variables, and `tests/test_py_compat.py` fails the build if one slips in.
- **LU is a third mode of the linear-systems interactive**, not a new page. Unknown entries of L show as "?" until elimination fills them. The same change fixed a bug: the canvas was covering the tables in the table modes.
- **SVD runs in the browser** (one-sided Jacobi on a 64×64 drawn image), so the image-compression demo needs no server or image file.
- **Change of basis is its own page** (between Span and Rank), and Taylor's theorem, implicit and inverse differentiation, aˣ, the MVT and linear codes were added to existing pages rather than given new ones.
- **Structural induction** uses full binary trees (click to apply the constructor) and four loops with invariants and variants (sum, Euclid, binary search, fast power).
- **Quick checks accept bit strings** such as `0110011` for a 0/1 vector answer, as well as `(0, 1, 1, …)`.
- **Code blocks in quiz prompts scroll** instead of widening the page on phones.

## Phase 5 defaults (chosen by the builder, reversible; for owner review)

- **DFT sign convention: $\omega = e^{2\pi i/n}$**, the same as the roots-of-unity page, because the FFT page reads the DFT as polynomial evaluation. A warning box notes that NumPy and signal processing use $e^{-2\pi i/n}$.
- **FFT doesn't list Recurrences as a prerequisite.** Recurrences comes later in the reading order (Discrete is after Complex numbers), and the path test requires prerequisites to come first. The lesson states $T(n) = 2T(n/2) + \Theta(n) = \Theta(n\log n)$ and links to the master theorem instead.
- **Placement:** Applications of integrals and Parametric & polar curves sit in Calculus's Integral calculus group, after Improper integrals. Homomorphisms sits between Groups and Rings & finite fields.
- **Applications of integrals covers area, average value and the disc method only.** Shells and surface area are left out (the GAPS scope says "volumes of revolution (brief)").
- **Russell's paradox and Cantor–Schröder–Bernstein** were added as one note (Sets) and one short section with an example (Countability), each with a quiz generator. Neither has a new visualiser, as GAPS specifies.
- **The homomorphism interactive uses six fixed maps you can edit** (click an element of G to change its image), on small groups (ℤ₂, ℤ₃, ℤ₄, ℤ₆, ℤ₅*, V₄, D₃), so both tables fit on a phone.

## Out of scope

- Server-side anything beyond accounts and progress (decisions 10–20)
- Locking pages until earlier ones are done
- Graduate-level material beyond GAPS.md
- Mentioning any university or course code on the site

## Assumptions (accepted)

- Moving pages (countability to Discrete, partial-derivatives to Multivariable) is fine. The old URLs redirect to the new ones.
- A small "Reset progress" link goes in the footer. There is no export or import.
- The current monochrome broadsheet style stays. The path map is drawn in that style (thin line, hollow and filled points).
- On a phone, the path map turns vertical (or scrolls) rather than shrinking the points.
- Audit fixes come first, so new pages don't copy the old mistakes.

## Open

- What the "skip check" is for school-maths topics: is it just the normal quick-checks, or a short combined test that marks a whole group done? Settle it by trying the Stage 1 build, then the owner decides.

## Done when

- All 50 MATH_AUDIT findings are fixed or marked as decided-not-to-change, and N1–N29 are resolved.
- The home page shows 4 stages and a path map with all 14 sections. Progress persists across reloads.
- All 61 GAPS items are built to the full standard, and pytest, the quiz fuzz and vizcheck all pass.
- math-verifier finds no WRONG items on any new page.
- The owner has reviewed and approved each phase.

## Phase log

| Phase | Status |
|---|---|
| 0. Audit fixes | done, approved (81ab09f) |
| 1. Stages, path map, progress | done, approved (cb7903a) |
| 1b. Accounts and synced progress | done, approved (36b417d) |
| 2. GAPS Phase 1 (G1–G18) | done, approved (df10e02) |
| 3. GAPS Phase 2 (G19–G38) | done, approved (df677f9, 6181987) |
| 4. GAPS Phase 3 (G39–G56) | done, approved (8d6350c) |
| 5. GAPS Phase 4 (G57–G61) | done, approved (e9dd1a7); open points in TODO.md |
| 6. Whole-site re-audit and new backlog | done, approved; notation decided (MATH_AUDIT_2.md; backlog G62–G77 in GAPS.md, Phases 7–9) |
