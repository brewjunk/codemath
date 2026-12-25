/* Proof techniques: test a conjecture case by case. Many confirmations prove nothing; one counterexample disproves. */
CM.register("conjecture", root => {
  const { h, ui, tex } = CM;
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const smallestFactor = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
  const goldbach = n => { for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p)) return [p, n - p]; return null; };

  const CONJ = [
    { tex: "n^2 + n + 41 \\text{ is prime for all } n \\ge 0", start: 0, test: n => isPrime(n * n + n + 41),
      show: n => { const v = n * n + n + 41; return isPrime(v) ? `${v} is prime` : `${v} = ${smallestFactor(v)} × ${v / smallestFactor(v)}`; },
      verdict: "False. Euler's polynomial gives primes for n = 0 … 39, then n = 40 gives 41². Forty confirmations, then failure.", truth: false },
    { tex: "2^n - 1 \\text{ is prime whenever } n \\text{ is prime}", start: 2, count: 52, // n ≤ 53 keeps 2ⁿ − 1 exact
 test: n => !isPrime(n) || isPrime(2 ** n - 1), skip: n => !isPrime(n),
      show: n => { const v = 2 ** n - 1; return !isPrime(n) ? `n not prime (skip)` : isPrime(v) ? `2^${n} − 1 = ${v} is prime` : `2^${n} − 1 = ${v} = ${smallestFactor(v)} × ${v / smallestFactor(v)}`; },
      verdict: "False. 2¹¹ − 1 = 2047 = 23 × 89. (The converse is true: if 2ⁿ − 1 is prime then n is prime.)", truth: false },
    { tex: "\\text{Every even } n > 2 \\text{ is a sum of two primes}", start: 4, test: n => n % 2 === 1 || !!goldbach(n), skip: n => n % 2 === 1,
      show: n => { if (n % 2) return "odd (skip)"; const g = goldbach(n); return g ? `${n} = ${g[0]} + ${g[1]}` : "no decomposition!"; },
      verdict: "Goldbach's conjecture. It has been checked by computer up to 4 × 10¹⁸ and no counterexample is known, but it is still unproven. Evidence is not proof.", truth: null },
    { tex: "n^2 - n + 11 \\text{ is prime for all } n \\ge 1", start: 1, test: n => isPrime(n * n - n + 11),
      show: n => { const v = n * n - n + 11; return isPrime(v) ? `${v} is prime` : `${v} = ${smallestFactor(v)} × ${v / smallestFactor(v)}`; },
      verdict: "False at n = 11: 11² − 11 + 11 = 121 = 11². Plugging in the constant term is a classic way to break these.", truth: false },
    { tex: "n^2 + n \\text{ is even for all } n", start: 1, test: n => (n * n + n) % 2 === 0, show: n => `${n}² + ${n} = ${n * n + n} = ${n} × ${n + 1}`,
      verdict: "True, but the table can't prove it. Proof: n² + n = n(n + 1) is a product of consecutive integers, one of which is even. (Or split into cases: n even / n odd.)", truth: true },
    { tex: "\\text{If } n^2 \\text{ is even, then } n \\text{ is even}", start: 1, test: n => (n * n) % 2 === 1 || n % 2 === 0, skip: n => (n * n) % 2 === 1,
      show: n => (n * n) % 2 ? `${n}² = ${n * n} is odd (hypothesis false, skip)` : `${n}² = ${n * n} even, and ${n} is even`,
      verdict: "True. Direct proof is awkward; prove the contrapositive instead: if n is odd, n = 2k + 1, then n² = 2(2k² + 2k) + 1 is odd.", truth: true },
    { tex: "a \\mid bc \\implies a \\mid b \\text{ or } a \\mid c \\quad (a = 6)", start: 1, pairs: true,
      test: n => { const b = Math.ceil(n / 12), c = ((n - 1) % 12) + 1; return (b * c) % 6 !== 0 || b % 6 === 0 || c % 6 === 0; },
      skip: n => { const b = Math.ceil(n / 12), c = ((n - 1) % 12) + 1; return (b * c) % 6 !== 0; },
      show: n => { const b = Math.ceil(n / 12), c = ((n - 1) % 12) + 1; return (b * c) % 6 ? `b=${b}, c=${c}: 6 ∤ ${b * c} (skip)` : `b=${b}, c=${c}: 6 | ${b * c}; 6 | b? ${b % 6 === 0}; 6 | c? ${c % 6 === 0}`; },
      verdict: "False: 6 | 2 × 3 but 6 ∤ 2 and 6 ∤ 3. It is true when a is prime (Euclid's lemma), which is why primes are special.", truth: false },
  ];
  const S = { i: 0, upto: 0, timer: null };
  const N = 120;

  const stageEl = h("div", { class: "viz-stage", style: "overflow:auto;padding:1.1rem;display:grid;gap:.9rem;align-content:start" });
  const claim = h("div", { style: "font-size:1.1rem;text-align:center" });
  const grid = h("div", { class: "cj-grid" });
  const detail = h("div", { class: "viz-readout", style: "font-family:var(--mono);font-size:.88rem;min-height:2.2em" });
  stageEl.append(claim, grid, detail);
  const chips = ui.chips(CONJ.map((c, j) => ({ label: `Conjecture ${j + 1}` })), j => { S.i = j; reset(); });
  const stepBtn = h("button", { class: "btn small", type: "button", onclick: () => { stop(); advance(1); } }, "Test next case");
  const runBtn = h("button", { class: "btn small primary", type: "button", onclick: () => S.timer ? stop() : run() }, "▶ Hunt for a counterexample");
  const verdict = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.5" });
  const revealBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { verdict.hidden = false; } }, "Reveal the verdict");
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Claim", chips.el), ...ui.section("Test", stepBtn, runBtn), revealBtn, verdict)));

  const cells = [];
  function build() {
    grid.innerHTML = ""; cells.length = 0;
    const c = CONJ[S.i];
    for (let k = 0; k < (c.count || N); k++) {
      const n = c.start + k;
      const el = h("button", { class: "cj-cell", type: "button", title: `n = ${n}` }, c.pairs ? "" : String(n));
      el.addEventListener("mouseenter", () => { if (k < S.upto) detail.textContent = `${c.pairs ? "" : "n = " + n + ": "}${c.show(n)}`; });
      el.addEventListener("click", () => { stop(); S.upto = Math.max(S.upto, k + 1); paint(); detail.textContent = `${c.pairs ? "" : "n = " + n + ": "}${c.show(n)}`; });
      grid.append(el); cells.push(el);
    }
  }
  function paint() {
    const c = CONJ[S.i]; let firstFail = -1, passes = 0;
    cells.forEach((el, k) => {
      const n = c.start + k, done = k < S.upto;
      el.className = "cj-cell";
      if (!done) return;
      if (c.skip && c.skip(n)) el.classList.add("cj-skip");
      else if (c.test(n)) { el.classList.add("cj-ok"); passes++; }
      else { el.classList.add("cj-bad"); if (firstFail < 0) firstFail = k; }
    });
    stepBtn.disabled = S.upto >= cells.length;
    return { firstFail, passes };
  }
  function advance(k) {
    const c = CONJ[S.i];
    S.upto = Math.min(cells.length, S.upto + k);
    const { firstFail, passes } = paint();
    const n = c.start + S.upto - 1;
    detail.textContent = `${c.pairs ? "" : "n = " + n + ": "}${c.show(n)}`;
    if (firstFail >= 0) {
      stop();
      const fn = c.start + firstFail;
      detail.innerHTML = `<b style="color:var(--v-red)">Counterexample${c.pairs ? "" : " at n = " + fn}!</b> ${c.show(fn)} <span class="k">(after ${passes} confirmations)</span>`;
      verdict.hidden = false;
    } else if (S.upto >= cells.length) { stop(); detail.innerHTML += ` <span class="k">— all ${cells.length} cases hold. Does that prove it?</span>`; }
  }
  function run() { runBtn.textContent = "❚❚ Pause"; S.timer = setInterval(() => advance(1), 70); }
  function stop() { clearInterval(S.timer); S.timer = null; runBtn.textContent = "▶ Hunt for a counterexample"; }
  function reset() {
    stop(); S.upto = 0; build(); paint();
    const c = CONJ[S.i];
    tex(claim, `\\textbf{Claim: } ${c.tex}`);
    detail.textContent = "Test cases one at a time, or let it hunt.";
    verdict.innerHTML = `<b>${c.truth === true ? "Proved true." : c.truth === false ? "Disproved." : "Open problem."}</b> ${c.verdict}`;
    verdict.hidden = true;
  }
  reset();
});
