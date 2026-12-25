/* Law of large numbers: many runs of coin flips; the running means close in on p, and the fraction outside ±ε is compared with Chebyshev and Hoeffding. */
CM.register("lln", root => {
  const { h, stage, fmt, colors, plot, ui } = CM;
  const C = colors();
  const RUNS = 400, SHOW = 25, NMAX = 2000;
  const S = { p: 0.5, n: 200, eps: 0.1, seed: 1 };
  // Small seeded generator (mulberry32) so a redraw shows the same runs.
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let paths = [], finals = [];
  function simulate() {
    const r = rng(S.seed * 7919);
    paths = []; finals = [];
    for (let k = 0; k < RUNS; k++) {
      let heads = 0; const keep = k < SHOW, path = keep ? new Float32Array(S.n) : null;
      for (let i = 0; i < S.n; i++) { if (r() < S.p) heads++; if (keep) path[i] = heads / (i + 1); }
      if (keep) paths.push(path);
      finals.push(heads / S.n);
    }
  }

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, `${SHOW} of ${RUNS} runs shown; the dark line is one run`));
  const pS = ui.slider({ label: "p", min: 0.05, max: 0.95, step: 0.05, value: S.p, onInput: v => { S.p = v; simulate(); sync(); } });
  const nS = ui.slider({ label: "n", min: 1, max: 3.301, step: 0.01, value: Math.log10(S.n), format: v => String(Math.round(10 ** v)),
    onInput: v => { S.n = Math.max(1, Math.min(NMAX, Math.round(10 ** v))); simulate(); sync(); } });
  const eS = ui.slider({ label: "ε", min: 0.01, max: 0.3, step: 0.01, value: S.eps, onInput: v => { S.eps = v; sync(); } });
  const again = h("button", { class: "btn small", type: "button", onclick: () => { S.seed++; simulate(); sync(); } }, "↻ New runs");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Coin", pS.el), ...ui.section("Flips per run", nS.el, again), ...ui.section("Tolerance", eS.el), readout)));

  function draw(ctx, w, hgt) {
    const P = plot(ctx, w, hgt, { xr: [0, S.n], yr: [-0.05, 1.05] });
    P.grid();
    ctx.fillStyle = C.fillAmber; ctx.fillRect(0, P.sy(Math.min(1.05, S.p + S.eps)), w, P.sy(Math.max(-0.05, S.p - S.eps)) - P.sy(Math.min(1.05, S.p + S.eps)));
    paths.forEach((path, k) => {
      ctx.strokeStyle = k === 0 ? C.ink : C.ink3; ctx.globalAlpha = k === 0 ? 1 : 0.35; ctx.lineWidth = k === 0 ? 2 : 1;
      ctx.beginPath();
      const step = Math.max(1, Math.floor(path.length / 600));
      for (let i = 0; i < path.length; i += step) { const x = P.sx(i + 1), y = P.sy(path[i]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.lineTo(P.sx(path.length), P.sy(path[path.length - 1]));
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    P.line(0, S.p, S.n, S.p, C.blue, 1.6, [6, 4]);
    P.text(`p = ${fmt(S.p, 2)}`, S.n, S.p, C.blue, { align: "right", dx: -6, dy: -6 });
    P.text("running mean of the flips", S.n * 0.02, 1.0, C.ink3, { font: `italic 13px ${C.serif}` });
  }
  const st = stage(stageEl, draw);

  function sync() {
    const out = finals.filter(m => Math.abs(m - S.p) >= S.eps - 1e-12).length / RUNS;
    const cheb = S.p * (1 - S.p) / (S.n * S.eps * S.eps), hoef = 2 * Math.exp(-2 * S.n * S.eps * S.eps);
    readout.innerHTML =
      `<div><span class="k">runs outside p ± ε at n = ${S.n}</span> ${fmt(out * 100, 3)}%</div>` +
      `<div><span class="k">Chebyshev bound σ²/(nε²)</span> ${cheb >= 1 ? "≥ 100% (useless)" : fmt(cheb * 100, 3) + "%"}</div>` +
      `<div><span class="k">Hoeffding bound 2e^(−2nε²)</span> ${hoef >= 1 ? "≥ 100% (useless)" : fmt(hoef * 100, 3) + "%"}</div>` +
      `<div class="k">Both bounds always sit above the true probability; the simulated fraction from 400 runs is noisy and can poke above a very small bound. Hoeffding shrinks exponentially in n; Chebyshev only like 1/n.</div>`;
    st.redraw();
  }
  simulate(); sync();
});
