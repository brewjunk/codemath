/* Continuous random variables: drag a and b to shade P(a ≤ X ≤ b) under the density; the CDF below shows the same number as F(b) − F(a). */
CM.register("density", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  // Φ via the Abramowitz–Stegun erf approximation (error < 1.5e-7).
  const erf = x => {
    const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x));
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  const S = { d: 0, a: 0.5, b: 2, lam: 1, mu: 0, sd: 1, lo: 0, hi: 4 };
  const DISTS = [
    { label: "Exponential", xr: [-0.5, 6], tex: () => `f(x) = ${fmt(S.lam, 2)}e^{-${fmt(S.lam, 2)}x},\\; x \\ge 0`,
      f: x => x < 0 ? 0 : S.lam * Math.exp(-S.lam * x), F: x => x < 0 ? 0 : 1 - Math.exp(-S.lam * x),
      mean: () => 1 / S.lam, vr: () => 1 / S.lam ** 2, ymax: () => Math.max(S.lam, 0.5) * 1.15 },
    { label: "Uniform", xr: [-1, 7], tex: () => `f(x) = \\tfrac{1}{${fmt(S.hi - S.lo, 2)}} \\text{ on } [${fmt(S.lo, 2)}, ${fmt(S.hi, 2)}]`,
      f: x => x >= S.lo && x <= S.hi ? 1 / (S.hi - S.lo) : 0, F: x => Math.min(1, Math.max(0, (x - S.lo) / (S.hi - S.lo))),
      mean: () => (S.lo + S.hi) / 2, vr: () => (S.hi - S.lo) ** 2 / 12, ymax: () => 1.4 / (S.hi - S.lo) },
    { label: "Normal", xr: [-4.5, 4.5], tex: () => `\\mathcal N(${fmt(S.mu, 2)}, ${fmt(S.sd, 2)}^2)`,
      f: x => Math.exp(-((x - S.mu) ** 2) / (2 * S.sd ** 2)) / (S.sd * Math.sqrt(2 * Math.PI)), F: x => 0.5 * (1 + erf((x - S.mu) / (S.sd * Math.SQRT2))),
      mean: () => S.mu, vr: () => S.sd ** 2, ymax: () => 1.2 / (S.sd * Math.sqrt(2 * Math.PI)) },
  ];
  const D = () => DISTS[S.d];

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint", style: "top:.5rem;bottom:auto;right:.75rem;left:auto" }, "Drag the a and b markers"));
  const head = h("div", { style: "font-size:1rem" });
  const params = h("div", {});
  const lamS = ui.slider({ label: "λ", min: 0.2, max: 3, step: 0.1, value: S.lam, onInput: v => { S.lam = v; sync(); } });
  const loS = ui.slider({ label: "lo", min: -1, max: 3, step: 0.5, value: S.lo, onInput: v => { S.lo = Math.min(v, S.hi - 0.5); sync(); } });
  const hiS = ui.slider({ label: "hi", min: 1, max: 7, step: 0.5, value: S.hi, onInput: v => { S.hi = Math.max(v, S.lo + 0.5); sync(); } });
  const muS = ui.slider({ label: "μ", min: -2, max: 2, step: 0.1, value: S.mu, onInput: v => { S.mu = v; sync(); } });
  const sdS = ui.slider({ label: "σ", min: 0.4, max: 2, step: 0.1, value: S.sd, onInput: v => { S.sd = v; sync(); } });
  const PARAMS = [[lamS.el], [loS.el, hiS.el], [muS.el, sdS.el]];
  const dChips = ui.chips(DISTS.map(d => ({ label: d.label })), i => {
    S.d = i;
    [S.a, S.b] = [[0.5, 2], [1, 3], [-1, 1]][i];
    sync();
  });
  const readout = h("div", { class: "viz-readout" });
  const answer = h("div", { style: "font-size:1rem;line-height:1.9" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Distribution", dChips.el, head, params), ...ui.section("Probability", answer), readout)));

  let P = null, Q = null, split = 0;
  function draw(ctx, w, hgt) {
    const d = D(), ym = d.ymax();
    split = Math.round(hgt * 0.62);
    // density (top)
    P = plot(ctx, w, split, { xr: d.xr, yr: [-ym * 0.1, ym] });
    P.grid();
    const a = Math.min(S.a, S.b), b = Math.max(S.a, S.b);
    ctx.beginPath(); ctx.moveTo(P.sx(a), P.sy(0));
    for (let k = 0; k <= 200; k++) { const x = a + (b - a) * k / 200; ctx.lineTo(P.sx(x), P.sy(d.f(x))); }
    ctx.lineTo(P.sx(b), P.sy(0)); ctx.closePath(); ctx.fillStyle = C.fillBlue; ctx.fill();
    P.curve(d.f, C.ink, 2.4);
    P.line(d.mean(), 0, d.mean(), ym * 0.95, C.green, 1.2, [4, 4]);
    P.text("mean", d.mean(), ym * 0.95, C.green, { dx: 4, font: `italic 12px ${C.serif}` });
    for (const [x, lab] of [[S.a, "a"], [S.b, "b"]]) {
      ctx.fillStyle = C.amber; ctx.beginPath();
      ctx.moveTo(P.sx(x), P.sy(0)); ctx.lineTo(P.sx(x) - 7, P.sy(0) + 12); ctx.lineTo(P.sx(x) + 7, P.sy(0) + 12); ctx.closePath(); ctx.fill();
      P.text(lab, x, 0, C.amber, { align: "center", dy: 26, font: `italic 15px ${C.serif}` });
    }
    // CDF (bottom)
    ctx.save(); ctx.translate(0, split + 14);
    const hh = hgt - split - 14;
    Q = plot(ctx, w, hh, { xr: d.xr, yr: [-0.12, 1.12] });
    Q.grid({ labels: false });
    Q.line(d.xr[0], 1, d.xr[1], 1, C.grid, 1, [3, 3]);
    Q.curve(d.F, C.blue, 2.2);
    for (const x of [a, b]) { Q.line(x, 0, x, d.F(x), C.amber, 1.2, [3, 3]); Q.line(d.xr[0], d.F(x), x, d.F(x), C.amber, 1.2, [3, 3]); Q.dot(x, d.F(x), C.amber, 4); }
    ctx.strokeStyle = C.amber; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(Q.sx(d.xr[0]) + 6, Q.sy(d.F(a))); ctx.lineTo(Q.sx(d.xr[0]) + 6, Q.sy(d.F(b))); ctx.stroke();
    Q.text("CDF  F(x) = P(X ≤ x)", d.xr[0], 1, C.ink3, { dx: 14, dy: 14, font: `italic 12px ${C.serif}` });
    ctx.restore();
  }
  const st = stage(stageEl, draw);
  const clamp = x => Math.round(Math.min(D().xr[1] - 0.05, Math.max(D().xr[0] + 0.05, x)) * 20) / 20;
  draggable(st.canvas, () => P ? ["a", "b"].map(k => ({
    hit: (x, y) => Math.abs(x - P.sx(S[k])) < 12 && Math.abs(y - P.sy(0) - 8) < 22,
    move: x => { S[k] = clamp(P.wx(x)); },
  })) : [], () => sync());

  function sync() {
    const d = D();
    params.replaceChildren(...PARAMS[S.d]);
    tex(head, d.tex());
    const a = Math.min(S.a, S.b), b = Math.max(S.a, S.b), pr = d.F(b) - d.F(a);
    tex(answer, `\\begin{aligned}&P(${fmt(a, 2)} \\le X \\le ${fmt(b, 2)})\\\\ &= F(${fmt(b, 2)}) - F(${fmt(a, 2)})\\\\ &= ${fmt(d.F(b), 4)} - ${fmt(d.F(a), 4)} = \\mathbf{${fmt(pr, 4)}}\\end{aligned}`.replaceAll("−", "-"), true);
    readout.innerHTML = `<div><span class="k">E[X]</span> ${fmt(d.mean(), 4)}  <span class="k">Var(X)</span> ${fmt(d.vr(), 4)}</div>` +
      `<div class="k">Shaded area = probability. Any single point has probability 0.</div>`;
    st.redraw();
  }
  sync();
});
