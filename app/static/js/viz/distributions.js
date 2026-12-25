/* Common distributions: binomial, geometric, Poisson, uniform and normal with live parameters; and the central limit theorem by simulation. */
CM.register("distributions", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const lfact = n => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };
  const choose = (n, k) => Math.exp(lfact(n) - lfact(k) - lfact(n - k));
  const DISTS = [
    { name: "Binomial", params: [["n", 1, 40, 1, 10], ["p", 0.01, 0.99, 0.01, 0.3]], pmf: ([n, p], k) => k > n ? 0 : choose(n, k) * p ** k * (1 - p) ** (n - k), range: ([n]) => [0, n], mean: ([n, p]) => n * p, vr: ([n, p]) => n * p * (1 - p), tex: "\\binom nk p^k(1-p)^{n-k}", ev: "np", vv: "np(1-p)" },
    { name: "Geometric", params: [["p", 0.05, 0.95, 0.01, 0.25]], pmf: ([p], k) => k < 1 ? 0 : (1 - p) ** (k - 1) * p, range: ([p]) => [1, Math.min(40, Math.ceil(Math.log(0.002) / Math.log(1 - p)) + 1)], mean: ([p]) => 1 / p, vr: ([p]) => (1 - p) / p / p, tex: "(1-p)^{k-1}p", ev: "1/p", vv: "(1-p)/p^2" },
    { name: "Poisson", params: [["\\lambda", 0.2, 15, 0.1, 3]], pmf: ([l], k) => Math.exp(-l + k * Math.log(l) - lfact(k)), range: ([l]) => [0, Math.ceil(l + 4 * Math.sqrt(l) + 3)], mean: ([l]) => l, vr: ([l]) => l, tex: "e^{-\\lambda}\\lambda^k/k!", ev: "\\lambda", vv: "\\lambda" },
    { name: "Uniform", params: [["a", 0, 5, 1, 1], ["b", 1, 12, 1, 6]], pmf: ([a, b], k) => { const lo = Math.min(a, b), hi = Math.max(a, b); return k >= lo && k <= hi ? 1 / (hi - lo + 1) : 0; }, range: ([a, b]) => [Math.min(a, b) - 1, Math.max(a, b) + 1], mean: ([a, b]) => (a + b) / 2, vr: ([a, b]) => ((Math.abs(b - a) + 1) ** 2 - 1) / 12, tex: "1/(b-a+1)", ev: "(a+b)/2", vv: "((b-a+1)^2-1)/12" },
    { name: "Normal", cont: true, params: [["\\mu", -3, 3, 0.1, 0], ["\\sigma", 0.3, 3, 0.1, 1]], pdf: ([m, s], x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)), mean: ([m]) => m, vr: ([, s]) => s * s, tex: "\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-(x-\\mu)^2/2\\sigma^2}", ev: "\\mu", vv: "\\sigma^2" },
  ];
  const S = { mode: 0, d: 0, vals: DISTS.map(d => d.params.map(p => p[4])), clt: { n: 1, samples: [] }, timer: null };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Distributions" }, { label: "Central limit theorem" }], i => { S.mode = i; stop(); sync(); });
  const dChips = ui.chips(DISTS.map(d => ({ label: d.name })), i => { S.d = i; buildParams(); sync(); });
  const paramBox = h("div", { style: "display:grid;gap:.4rem" });
  const nS = ui.slider({ label: "n", min: 1, max: 30, step: 1, value: 1, onInput: v => { S.clt.n = v; S.clt.samples = []; sync(); } });
  const drawBtn = h("button", { class: "btn small primary", type: "button", onclick: () => S.timer ? stop() : start() }, "▶ Draw samples");
  const cltReset = h("button", { class: "btn small ghost", type: "button", onclick: () => { stop(); S.clt.samples = []; sync(); } }, "Reset");
  const cltBox = h("div", { style: "display:grid;gap:.5rem" }, h("div", { class: "k", style: "font-size:.82rem" }, "Average n rolls of a fair die, many times over."), nS.el, h("div", { style: "display:flex;gap:.4rem" }, drawBtn, cltReset));
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Distribution", dChips.el, paramBox), ...ui.section("Sample means", cltBox),
    ...ui.section("Formulas", formula), readout)));

  function buildParams() {
    paramBox.innerHTML = "";
    DISTS[S.d].params.forEach(([lab, mn, mx, stp], i) => paramBox.append(ui.slider({ label: lab, min: mn, max: mx, step: stp, value: S.vals[S.d][i], onInput: v => { S.vals[S.d][i] = v; sync(); } }).el));
  }
  function start() { drawBtn.textContent = "❚❚ Pause"; S.timer = setInterval(() => { for (let k = 0; k < 40; k++) { let s = 0; for (let j = 0; j < S.clt.n; j++) s += 1 + (Math.random() * 6 | 0); S.clt.samples.push(s / S.clt.n); } if (S.clt.samples.length > 6000) stop(); sync(); }, 60); }
  function stop() { clearInterval(S.timer); S.timer = null; drawBtn.textContent = "▶ Draw samples"; }

  function draw(ctx, w, hgt) {
    const pad = 36;
    if (S.mode === 1) {
      const bins = 50, lo = 1, hi = 6, counts = Array(bins).fill(0), N = S.clt.samples.length;
      S.clt.samples.forEach(x => { counts[Math.min(bins - 1, Math.floor((x - lo) / (hi - lo) * bins))]++; });
      const bw = (w - pad * 2) / bins, sd = Math.sqrt(35 / 12 / S.clt.n), dens = x => Math.exp(-((x - 3.5) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
      const binW = (hi - lo) / bins, maxD = Math.max(dens(3.5) * binW * Math.max(N, 1), ...counts, 1);
      const Y = v => hgt - pad - v / maxD * (hgt - pad * 2);
      counts.forEach((c, i) => { ctx.fillStyle = C.fillBlue; ctx.strokeStyle = C.blue; ctx.fillRect(pad + i * bw, Y(c), bw - 1, hgt - pad - Y(c)); });
      if (N) { ctx.strokeStyle = C.red; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = lo + (hi - lo) * i / 200, y = Y(dens(x) * binW * N); i ? ctx.lineTo(pad + (x - lo) / (hi - lo) * (w - pad * 2), y) : ctx.moveTo(pad, y); } ctx.stroke(); }
      ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; for (let v = 1; v <= 6; v++) ctx.fillText(String(v), pad + (v - lo) / (hi - lo) * (w - pad * 2) - 3, hgt - pad + 14);
      ctx.font = `italic 12px ${C.serif}`; ctx.fillText(`histogram of ${N} sample means · red: Normal(3.5, σ²/n)`, pad, 18);
      return;
    }
    const D = DISTS[S.d], v = S.vals[S.d], m = D.mean(v), sd = Math.sqrt(D.vr(v));
    if (D.cont) {
      const lo = -7, hi = 7, X = x => pad + (x - lo) / (hi - lo) * (w - pad * 2), top = D.pdf(v, v[0]), Y = y => hgt - pad - y / Math.max(top, 0.45) * (hgt - pad * 2.2);
      ctx.fillStyle = C.fillBlue; ctx.beginPath(); ctx.moveTo(X(m - sd), Y(0)); for (let i = 0; i <= 100; i++) { const x = m - sd + 2 * sd * i / 100; ctx.lineTo(X(x), Y(D.pdf(v, x))); } ctx.lineTo(X(m + sd), Y(0)); ctx.fill();
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i <= 400; i++) { const x = lo + (hi - lo) * i / 400; i ? ctx.lineTo(X(x), Y(D.pdf(v, x))) : ctx.moveTo(X(x), Y(D.pdf(v, x))); } ctx.stroke();
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - pad, Y(0)); ctx.stroke();
      ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; for (let x = -6; x <= 6; x += 2) ctx.fillText(String(x), X(x) - 4, Y(0) + 14);
      ctx.fillStyle = C.ink; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("shaded: μ ± σ (≈ 68%)", X(m) - 50, Y(0) - 8);
      return;
    }
    const [lo, hi] = D.range(v), n = hi - lo + 1, bw = (w - pad * 2) / n, ps = Array.from({ length: n }, (_, i) => D.pmf(v, lo + i)), maxP = Math.max(...ps, 0.05);
    const Y = p => hgt - pad - p / maxP * (hgt - pad * 2.2);
    ps.forEach((p, i) => {
      const x = pad + i * bw, k = lo + i, inBand = Math.abs(k - m) <= sd;
      ctx.fillStyle = inBand ? C.fillBlue : C.fillAmber; ctx.strokeStyle = inBand ? C.blue : C.amber; ctx.lineWidth = 1;
      ctx.fillRect(x + 1, Y(p), bw - 2, hgt - pad - Y(p)); ctx.strokeRect(x + 1, Y(p), bw - 2, hgt - pad - Y(p));
      ctx.fillStyle = C.ink3; ctx.font = `10px ${C.mono}`; ctx.textAlign = "center";
      if (n <= 26 || i % 2 === 0) ctx.fillText(String(k), x + bw / 2, hgt - pad + 13);
      if (bw > 26 && p > 0.005) { ctx.fillStyle = C.ink; ctx.fillText(fmt(p, 2), x + bw / 2, Y(p) - 4); }
      ctx.textAlign = "left";
    });
    const mx = pad + (m - lo + .5) * bw;
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(mx, hgt - pad + 2); ctx.lineTo(mx - 7, hgt - pad + 18); ctx.lineTo(mx + 7, hgt - pad + 18); ctx.fill();
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("▲ mean · blue bars within one σ of it", pad, 18);
  }
  const st = stage(stageEl, draw);

  function sync() {
    dChips.el.hidden = paramBox.hidden = dChips.el.previousElementSibling.hidden = S.mode !== 0;
    cltBox.hidden = cltBox.previousElementSibling.hidden = S.mode !== 1;
    if (S.mode === 0) {
      const D = DISTS[S.d], v = S.vals[S.d];
      tex(formula, `\\begin{aligned} ${D.cont ? "f(x)" : "P(X = k)"} &= ${D.tex} \\\\ E[X] &= ${D.ev} = ${fmt(D.mean(v), 4)} \\\\ \\operatorname{Var}(X) &= ${D.vv} = ${fmt(D.vr(v), 4)} \\end{aligned}`, true);
      const notes = ["Number of successes in n independent trials, each with success probability p.", "Number of trials up to and including the first success. It's memoryless.", "Counts of rare events in a fixed interval (emails per hour, typos per page). It's the limit of Binomial(n, λ/n).", "Every value from a to b is equally likely (a fair die is Uniform{1..6}).", "The bell curve. 68% of the mass is within 1σ of μ, 95% within 2σ, and 99.7% within 3σ."];
      readout.innerHTML = `<div class="k">${notes[S.d]}</div>`;
    } else {
      const N = S.clt.samples.length, mean = N ? S.clt.samples.reduce((a, b) => a + b, 0) / N : 0, sdv = N ? Math.sqrt(S.clt.samples.reduce((a, b) => a + (b - mean) ** 2, 0) / N) : 0;
      tex(formula, `\\bar X_n \\approx \\mathcal N\\!\\left(\\mu, \\frac{\\sigma^2}{n}\\right),\\quad \\mu = 3.5,\\ \\sigma^2 = \\tfrac{35}{12}`, true);
      readout.innerHTML = `<div><span class="k">samples</span> ${N}  <span class="k">mean</span> ${fmt(mean, 4)}  <span class="k">sd</span> ${fmt(sdv, 4)} <span class="k">(theory ${fmt(Math.sqrt(35 / 12 / S.clt.n), 4)})</span></div>` +
        `<div class="k">With n = 1 the histogram is flat (uniform). By n ≈ 5 it's already bell-shaped, and it narrows like 1/√n. That's the central limit theorem.</div>`;
    }
    st.redraw();
  }
  buildParams(); sync();
});
