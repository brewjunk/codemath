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

## Out of scope

- Accounts, server-side progress, syncing between devices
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
| 1. Stages, path map, progress | done: awaiting owner review |
| 2. GAPS Phase 1 (G1–G18) | not started |
| 3. GAPS Phase 2 (G19–G38) | not started |
| 4. GAPS Phase 3 (G39–G56) | not started |
| 5. GAPS Phase 4 (G57–G61) | not started |
