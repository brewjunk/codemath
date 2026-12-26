# CodeMath

Interactive maths for computer science. Every topic page leads with a visualiser, followed by a
concise explanation, worked examples that reveal step by step, and auto-checked quick questions.

## Run it

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python run.py          # http://127.0.0.1:5000
.venv\Scripts\python -m pytest -q    # tests
node tools\vizcheck.mjs              # click through every visualiser in headless Chrome, report JS errors
```

Use `127.0.0.1` rather than `localhost` on Windows. `localhost` adds about 200 ms per request while the name resolves.

In debug mode, content edits show up on the next page refresh, and Python edits restart the server automatically.

## Layout

```
app/
  __init__.py          Flask app: pages, search index, quiz API
  accounts.py          Account store: PIN hashing, lockout, sessions, progress (SQLite)
  auth.py              Join / Return / Logout / sync routes, admin commands
  content.py           Loads content/ (Markdown + YAML front matter), protects TeX from Markdown
  quiz/                Question generators per topic + answer checking (`expression.py` parses typed expressions)
  templates/           Jinja templates
  static/css/main.css  The whole design system
  static/js/core.js    KaTeX rendering, worked examples, quick checks, search, keyboard, viz toolkit
  static/js/viz/*.js   One file per visualiser, loaded only on the page that uses it
  static/vendor/katex  Self-hosted KaTeX (no CDN)
content/
  sections.yaml        Stages, sections, topics, prerequisites. Order here is reading order.
  <section>/<topic>.md A topic goes live as soon as its file exists.
tests/
```

## The learning path

The site is organised as four **stages** (Foundations, Core, Applied, Advanced), each holding a few sections.
`content/sections.yaml` defines them:

```yaml
stages:
  - {n: 2, title: Core, blurb: "..."}
sections:
  - slug: calculus
    stage: 2                       # which stage the section belongs to; list sections in stage order
    topics:
      - {slug: limits, group: "Differential calculus", title: Limits,
         needs: [functions, predicate-logic],   # prerequisites (topic slugs), shown and linked on the page
         school: true,                          # optional: marks school-level maths with a badge
         summary: "..."}
```

The home page draws a path of points, one per section, and each section page draws one point per topic.
`core.js` fills the points in from `localStorage` (`codemath_progress`). A topic counts as done when each of its
quick checks has been answered correctly once. Progress is keyed by topic slug, so slugs must be unique
across the site. The footer has a reset link.

Accounts are optional. **Join the class** gives a username and a generated 7-digit PIN. **Return to class** signs in on
another device, and progress is merged (a union) and synced from then on. The code is in `app/accounts.py` (store
and cryptography) and `app/auth.py` (routes). It uses only quantum-safe primitives: scrypt and HMAC-SHA256 for PINs,
random 256-bit tokens stored as SHA-256 for sessions. Hosting, the pepper and Cloudflare's post-quantum TLS are
covered in [docs/DEPLOY.md](docs/DEPLOY.md). To reset a forgotten PIN locally, run
`.venv\Scripts\flask --app run accounts reset-pin <username>`.

The recommended path is reading order. Every page stays open, so people revising can jump straight to a topic.
Decisions behind this are in [DECISIONS.md](DECISIONS.md).

## Writing a topic

Create `content/<section>/<topic>.md` with a slug that matches `sections.yaml`:

```markdown
---
title: Eigenvalues & eigenvectors
summary: The directions a matrix only stretches.
visualiser: matrix        # optional: loads static/js/viz/matrix.js
quiz: true                # optional: needs generators in app/quiz/
---

## A heading (appears in "On this page")

Inline maths $ax + by$, display maths:

$$\det(A - \lambda I) = 0$$

!!! idea "Key idea"
    Callout boxes: `idea` (blue), `warning` (amber), `cs` (purple, "Why CS cares").

<div class="example" markdown="1">
#### Title of the worked example

1. Each list item is one step. Readers reveal them one at a time.
2. Maths works inside steps: $\lambda = 2$.
</div>
```

## Adding quick-check questions

Add a generator in `app/quiz/<area>.py`. A generator takes a seeded `random.Random` and returns a `Question`, and it must be deterministic for a given seed. The server regenerates the question from its seed to check an answer, so it stores nothing.

```python
@quiz("eigenvalues")
def trace_question(rng):
    a, d = rng.randint(1, 5), rng.randint(1, 5)
    return Question(prompt=f"...", kind="number", answer=a + d, solution="...")
```

Answer kinds: `number` (fractions allowed; for non-integer answers, decimals to 3 significant figures are accepted), `vector` (`(1, -2)`), `choice` (index),
`expr` (in `x`, `y` and `t`, compared with the answer at fixed sample points: `2x(3x^4 - 4)` matches `6x^5 - 8x`, and `2xy` means `2*x*y`), and
`antideriv` (`answer` is the integrand and `accept` is one antiderivative, defined on 0 < x < 1; any other that differs by a constant is accepted).
The tests automatically check that every generator accepts its own answer for 25 seeds.

## Adding a visualiser

Create `app/static/js/viz/<name>.js`:

```js
CM.register("<name>", root => {
  const { h, stage, draggable, tween, fmt, colors, tex, plot, ui } = CM;
  // stage(el, draw): HiDPI canvas that redraws on resize and theme change
  // plot(ctx, w, h, {xr, yr}): coordinate maps + grid/curve/line/dot/text helpers
  // ui.slider / ui.chips / ui.toggle: panel widgets; colors(): live theme palette
});
```

and set `visualiser: <name>` in the topic's front matter. Several topics can share one visualiser
with different starting states: anything under `options:` in the front matter is passed as the
second argument, `(root, opts) => {...}`. For example, `determinants.md` and `eigenvalues.md` both use `matrix`:

```yaml
visualiser: matrix
options:
  m: [2, 1, 1, 2]     # initial matrix [a, b, c, d]
  showEig: true
```

Visualisers, by section:

- **Foundations:** fractions, powers, tiles, balance, lines, notation, bases, poly (with long division), sequences, functions, explog, unitcircle (with inverse trig)
- **Calculus:** limit, derivative (with a mean-value-theorem mode), optimise, riemann, between, paramcurve, parts, improper, series (with a Taylor error band), slopefield, oscillator
- **Multivariable calculus:** gradient, backprop, taylor2d, lagrange, multint
- **Linear algebra:** vectors, matrix, matmul, linsys (with LU), span, basis, rank, leastsq, markov, symmetric, svdpca
- **Complex numbers:** complex (modes arith/polar/roots), fft
- **Logic & proof:** truthtable, kmap, quantifier, venn, conjecture, induction, structind
- **Discrete:** relations, diagonal, hasse, counting, genfunc, growth, rectree, sumint, graph, digraph, wgraph, flows, planar
- **Probability:** samplespace, bayes, expectation, distributions, density, joint, lln, hashing, entropy
- **Statistics:** likelihood, intervals, nulltest, betabinom, regress
- **Numerical methods:** floatbits, rootfind, quadrature
- **Computation & complexity:** automaton, regex, grammar, turing, reduction
- **Number theory & cryptography:** euclid, modclock, crt, sieve, cipher, dh, rsa, hamming (with a matrix view)
- **Algebra:** cayley, homom, fields

## Formula sheets

`content/<section>/formulas.md` (optional) becomes `/<section>/formulas`: a printable one-page summary,
linked from the section's sidebar and indexed by search. Use one `## Topic name` per topic, a
`[Lesson →](/section/topic)` link under it, and a two-column table. Front matter is optional.
