/* Confidence intervals: 100 samples, 100 intervals, and how many of them cover the true mean. */
CM.register("intervals", root => {
  const { h, stage, colors, plot, ui } = CM;
  const C = colors();
  const rngOf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const LEVELS = [0.8, 0.9, 0.95, 0.99];
  const Z = [1.2816, 1.6449, 1.96, 2.5758];
  const NS = [5, 10, 30, 100];
  const T = { 5: [1.533, 2.132, 2.776, 4.604], 10: [1.383, 1.833, 2.262, 3.25], 30: [1.311, 1.699, 2.045, 2.756], 100: [1.29, 1.66, 1.984, 2.626] };
  const METHODS = [{ label: "z, σ known" }, { label: "t, using s" }, { label: "z, using s (wrong)" }];
  const S = { L: 2, n: 1, m: 0, seed: 1 };
  const MU = 50, SIGMA = 10, K = 100;

  const stageEl = h("div", { class: "viz-stage wide" });
  const lChips = ui.chips(LEVELS.map(l => ({ label: `${l * 100}%` })), i => { S.L = i; sync(); }, S.L);
  const nChips = ui.chips(NS.map(n => ({ label: `n = ${n}` })), i => { S.n = i; sync(); }, S.n);
  const mChips = ui.chips(METHODS, i => { S.m = i; sync(); });
  const again = h("button", { class: "btn small primary", type: "button", onclick: () => { S.seed++; sync(); } }, "↻ 100 new samples");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Confidence level", lChips.el), ...ui.section("Sample size", nChips.el), ...ui.section("Interval", mChips.el), again, readout)));

  function intervals() {
    const n = NS[S.n], r = rngOf(S.seed * 7 + n), out = [];
    for (let k = 0; k < K; k++) {
      const xs = Array.from({ length: n }, () => MU + SIGMA * normal(r));
      const m = xs.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1));
      const crit = S.m === 1 ? T[n][S.L] : Z[S.L], sd = S.m === 0 ? SIGMA : s, half = crit * sd / Math.sqrt(n);
      out.push({ m, lo: m - half, hi: m + half, hit: m - half <= MU && MU <= m + half });
    }
    return out;
  }

  let cache = null;
  function draw(ctx, w, hgt) {
    const iv = cache, P = plot(ctx, w, hgt, { xr: [MU - 28, MU + 28], yr: [-3, K + 9] });
    P.grid({ labels: false });
    iv.forEach((v, k) => {
      const y = k + 1, col = v.hit ? C.ink3 : C.red;
      P.line(Math.max(MU - 28, v.lo), y, Math.min(MU + 28, v.hi), y, col, v.hit ? 1.2 : 2.2);
      P.dot(v.m, y, v.hit ? C.ink : C.red, 1.8);
    });
    P.line(MU, -2, MU, K + 3, C.blue, 2);
    P.text("true μ = 50", MU, K + 4, C.blue, { dx: 6, dy: 4, font: `italic 13px ${C.serif}` });
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.mono}`; ctx.textAlign = "center";
    for (let x = MU - 20; x <= MU + 20; x += 10) ctx.fillText(String(x), P.sx(x), hgt - 6);
    ctx.textAlign = "left"; ctx.font = `italic 13px ${C.serif}`;
    ctx.fillText("Each line is one sample's interval x̄ ± margin. Red ones miss μ.", 12, 20);
  }
  const st = stage(stageEl, draw);

  function sync() {
    cache = intervals();
    const hits = cache.filter(v => v.hit).length, n = NS[S.n], crit = S.m === 1 ? T[n][S.L] : Z[S.L];
    const avgw = cache.reduce((a, v) => a + v.hi - v.lo, 0) / K;
    readout.innerHTML = `<div><span class="k">cover μ</span> <b>${hits}</b> of 100 (target ${LEVELS[S.L] * 100})</div>` +
      `<div><span class="k">critical value</span> ${S.m === 1 ? `t* (${n - 1} df)` : "z*"} = ${crit}</div>` +
      `<div><span class="k">average width</span> ${avgw.toFixed(2)}</div>` +
      `<div class="k">${S.m === 2 ? "Using z with an estimated s ignores the extra uncertainty in s, so the intervals are too narrow and cover less often than promised, especially for small n." :
        S.m === 1 ? "t* is larger than z* to pay for estimating σ; the gap vanishes as n grows." :
        "The level is a promise about the method: in the long run that fraction of intervals cover μ. Any single interval either does or doesn't."}</div>`;
    st.redraw();
  }
  sync();
});
