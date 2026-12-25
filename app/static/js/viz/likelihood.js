/* Estimation: the log-likelihood of a parameter given data, with its maximum (the MLE); and why the sample variance divides by n − 1. */
CM.register("likelihood", root => {
  const { h, stage, draggable, colors, plot, ui } = CM;
  const C = colors();
  const rngOf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const MODELS = [
    { label: "Coin flips", par: "p", true: 0.3, range: [0.005, 0.995], draw: (r, t) => r() < t ? 1 : 0,
      ll: (d, p) => d.reduce((s, x) => s + Math.log(x ? p : 1 - p), 0), mle: d => d.reduce((a, b) => a + b, 0) / d.length,
      mleTex: "p̂ = (number of heads) / n" },
    { label: "Waiting times", par: "λ", true: 2, range: [0.05, 6], draw: (r, t) => -Math.log(1 - r()) / t,
      ll: (d, l) => d.length * Math.log(l) - l * d.reduce((a, b) => a + b, 0), mle: d => d.length / d.reduce((a, b) => a + b, 0),
      mleTex: "λ̂ = n / Σxᵢ = 1 / x̄" },
    { label: "Normal mean", par: "μ", true: 1, range: [-2, 4], draw: (r, t) => t + normal(r),
      ll: (d, m) => -0.5 * d.reduce((s, x) => s + (x - m) ** 2, 0) - d.length * 0.5 * Math.log(2 * Math.PI), mle: d => d.reduce((a, b) => a + b, 0) / d.length,
      mleTex: "μ̂ = x̄ (σ = 1 known)" },
  ];
  const S = { mode: 0, m: 0, n: 20, seed: 5, theta: 0.5, nv: 5 };
  let data = [];

  const stageEl = h("div", { class: "viz-stage wide" });
  const hint = h("div", { class: "viz-hint" }, "Drag the candidate value along the axis");
  stageEl.append(hint);
  const modes = ui.chips([{ label: "Likelihood" }, { label: "Bias of the variance" }], i => { S.mode = i; sync(); });
  const mChips = ui.chips(MODELS.map(m => ({ label: m.label })), i => { S.m = i; S.theta = M().range[0] + (M().range[1] - M().range[0]) * 0.6; regen(); });
  const nS = ui.slider({ label: "n", min: 2, max: 200, step: 1, value: S.n, format: v => String(v), onInput: v => { S.n = v; regen(); } });
  const tS = ui.slider({ label: "\\text{true value}", min: 0.05, max: 0.95, step: 0.05, value: 0.3, format: v => v.toFixed(2), onInput: v => { M().true = v; regen(); } });
  const again = h("button", { class: "btn small", type: "button", onclick: () => { S.seed++; regen(); } }, "↻ New data");
  const nvS = ui.slider({ label: "n", min: 2, max: 20, step: 1, value: S.nv, format: v => String(v), onInput: v => { S.nv = v; sync(); } });
  const llPanel = h("div", {}, ...ui.section("Model", mChips.el), ...ui.section("Data", nS.el, tS.el, again));
  const bPanel = h("div", {}, ...ui.section("Simulate 4000 samples of size n from N(0, 1)", nvS.el, h("button", { class: "btn small", type: "button", onclick: () => { S.seed++; sync(); } }, "↻ Resample")));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), llPanel, bPanel, readout)));

  const M = () => MODELS[S.m];
  function regen() {
    const r = rngOf(S.seed * 101 + S.m), m = M();
    data = Array.from({ length: S.n }, () => m.draw(r, m.true));
    const [lo, hi] = m.range, R = m === MODELS[0] ? [0.05, 0.95] : m === MODELS[1] ? [0.5, 5] : [-1.5, 3.5];
    tS.input.min = R[0]; tS.input.max = R[1]; tS.input.step = m === MODELS[0] ? 0.05 : 0.1; tS.set(m.true);
    S.theta = Math.min(hi, Math.max(lo, S.theta));
    sync();
  }

  let P = null;
  function drawLL(ctx, w, hgt) {
    const m = M(), [lo, hi] = m.range, xs = Array.from({ length: 300 }, (_, k) => lo + (hi - lo) * k / 299);
    const ys = xs.map(t => m.ll(data, t)), top = Math.max(...ys), mle = m.mle(data);
    const floor = top - Math.max(8, 3 * Math.sqrt(data.length));
    P = plot(ctx, w, hgt * 0.78, { xr: [lo - (hi - lo) * 0.04, hi + (hi - lo) * 0.04], yr: [floor, top + (top - floor) * 0.12] });
    P.grid({ labels: false });
    P.curve(t => Math.max(floor, m.ll(data, t)), C.blue, 2.4, [], lo, hi);
    P.line(mle, floor, mle, top, C.red, 1.6, [5, 4]); P.dot(mle, top, C.red, 5);
    P.text(`MLE ${m.par}̂ = ${mle.toFixed(3)}`, mle, top, C.red, { dy: -12, align: "center", font: `italic 14px ${C.serif}` });
    P.line(m.true, floor, m.true, top, C.green, 1.2, [2, 3]);
    P.text(`true ${m.par}`, m.true, floor, C.green, { dy: -6, dx: 4, font: `italic 12px ${C.serif}` });
    const lt = Math.max(floor, m.ll(data, S.theta));
    P.line(S.theta, floor, S.theta, lt, C.amber, 1.4); P.dot(S.theta, lt, C.amber, 5);
    ctx.fillStyle = C.amber; ctx.beginPath(); const hx = P.sx(S.theta), hy = P.sy(floor);
    ctx.moveTo(hx, hy); ctx.lineTo(hx - 8, hy + 13); ctx.lineTo(hx + 8, hy + 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.mono}`; ctx.textAlign = "center";
    for (let k = 0; k <= 4; k++) { const t = lo + (hi - lo) * k / 4; ctx.fillText(t.toFixed(m === MODELS[0] ? 2 : 1), P.sx(t), P.sy(floor) + 28); }
    ctx.textAlign = "left"; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(`log-likelihood ℓ(${m.par}) = Σ log f(xᵢ; ${m.par})`, 12, 20);
    // the data, as a strip along the bottom
    const y0 = hgt * 0.9, dl = Math.min(0, ...data), dh = Math.max(...data) + 1e-9;
    ctx.strokeStyle = C.rule; ctx.beginPath(); ctx.moveTo(20, y0); ctx.lineTo(w - 20, y0); ctx.stroke();
    if (m === MODELS[0]) {
      const k = data.reduce((a, b) => a + b, 0);
      ctx.fillStyle = C.ink; ctx.font = `13px ${C.mono}`;
      ctx.fillText(`data: ${data.slice(0, 60).map(x => x ? "H" : "T").join("")}${data.length > 60 ? "…" : ""}   (${k} heads of ${data.length})`, 20, y0 + 20);
    } else {
      data.forEach(x => { ctx.fillStyle = C.ink; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(20 + (w - 40) * (x - dl) / (dh - dl), y0, 3.5, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1; ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("data", 20, y0 + 18);
    }
  }

  function drawBias(ctx, w, hgt) {
    const n = S.nv, r = rngOf(S.seed * 977 + n), K = 4000, s1 = [], s0 = [];
    for (let k = 0; k < K; k++) {
      const xs = Array.from({ length: n }, () => normal(r)), mean = xs.reduce((a, b) => a + b, 0) / n, ss = xs.reduce((a, x) => a + (x - mean) ** 2, 0);
      s1.push(ss / (n - 1)); s0.push(ss / n);
    }
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length, m1 = avg(s1), m0 = avg(s0);
    const Q = plot(ctx, w, hgt, { xr: [-0.1, 3.6], yr: [-0.15, 1.15] }), bins = 36, bw = 3.5 / bins;
    Q.grid({ labels: false });
    const hist = a => { const c = Array(bins).fill(0); a.forEach(v => { const b = Math.floor(v / bw); if (b < bins) c[b]++; }); return c; };
    const h1 = hist(s1), h0 = hist(s0), mx = Math.max(...h1, ...h0);
    [[h0, C.fillRed, C.red], [h1, C.fillBlue, C.blue]].forEach(([hh, fill, line]) => hh.forEach((c, b) => {
      ctx.fillStyle = fill; ctx.fillRect(Q.sx(b * bw), Q.sy(c / mx), Q.sx(bw) - Q.sx(0) - 1, Q.sy(0) - Q.sy(c / mx));
      ctx.strokeStyle = line; ctx.lineWidth = 0.6; ctx.strokeRect(Q.sx(b * bw), Q.sy(c / mx), Q.sx(bw) - Q.sx(0) - 1, Q.sy(0) - Q.sy(c / mx));
    }));
    Q.line(1, 0, 1, 1.1, C.ink, 1.6); Q.text("true σ² = 1", 1, 1.1, C.ink, { dx: 6, dy: 4, font: `italic 13px ${C.serif}` });
    Q.line(m1, 0, m1, 1.02, C.blue, 2, [5, 4]); Q.line(m0, 0, m0, 0.94, C.red, 2, [5, 4]);
    ctx.font = `italic 13px ${C.serif}`; ctx.fillStyle = C.blue; ctx.fillText(`divide by n − 1: average ${m1.toFixed(3)}`, w - 270, 28);
    ctx.fillStyle = C.red; ctx.fillText(`divide by n: average ${m0.toFixed(3)} ≈ (n−1)/n = ${((n - 1) / n).toFixed(3)}`, w - 270, 46);
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.mono}`; ctx.textAlign = "center";
    for (let v = 0; v <= 3; v++) ctx.fillText(String(v), Q.sx(v), Q.sy(0) + 16);
    ctx.textAlign = "left";
  }

  const st = stage(stageEl, (ctx, w, hgt) => S.mode === 0 ? drawLL(ctx, w, hgt) : drawBias(ctx, w, hgt));
  draggable(st.canvas, () => S.mode === 0 && P ? [{ hit: (x, y) => Math.abs(x - P.sx(S.theta)) < 14, move: x => { const [lo, hi] = M().range; S.theta = Math.min(hi, Math.max(lo, P.wx(x))); } }] : [], () => sync());

  function sync() {
    llPanel.style.display = S.mode === 0 ? "" : "none"; bPanel.style.display = S.mode === 1 ? "" : "none"; hint.style.display = S.mode === 0 ? "" : "none";
    if (S.mode === 0) {
      const m = M(), mle = m.mle(data), d = m.ll(data, S.theta) - m.ll(data, mle);
      readout.innerHTML = `<div><span class="k">MLE</span> ${m.mleTex} = ${mle.toFixed(4)}</div>` +
        `<div><span class="k">candidate ${m.par}</span> ${S.theta.toFixed(3)}: ℓ is ${(-d).toFixed(2)} below the max</div>` +
        `<div><span class="k">likelihood ratio</span> L(${m.par}) / L(${m.par}̂) = ${Math.exp(d).toPrecision(3)}</div>` +
        `<div class="k">More data makes the curve sharper: the estimate gets more precise.</div>`;
    } else {
      readout.innerHTML = `<div class="k">Each bar chart is 4000 estimates of σ² from samples of size ${S.nv}. Dividing by n is biased low by the factor (n − 1)/n, because the deviations are measured from x̄, not μ. Dividing by n − 1 fixes it on average.</div>`;
    }
    st.redraw();
  }
  regen();
});
