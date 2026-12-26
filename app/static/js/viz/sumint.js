/* Asymptotic estimation: sums squeezed between integrals, Stirling's formula, and the amortised cost of a dynamic array. */
CM.register("sumint", root => {
  const { h, stage, fmt, colors, plot, ui } = CM;
  const C = colors();
  const FUNS = [
    { tex: "\\tfrac1k", f: x => 1 / x, F: x => Math.log(x), dec: true, name: "H_n = Σ 1/k" },
    { tex: "\\ln k", f: x => Math.log(x), F: x => x * Math.log(x) - x, dec: false, name: "ln n! = Σ ln k" },
    { tex: "\\sqrt k", f: x => Math.sqrt(x), F: x => (2 / 3) * x ** 1.5, dec: false, name: "Σ √k" },
    { tex: "k^2", f: x => x * x, F: x => x ** 3 / 3, dec: false, name: "Σ k²" },
  ];
  const GROW = [{ label: "double (×2)", g: c => 2 * c }, { label: "×1.5", g: c => Math.max(c + 1, Math.floor(1.5 * c)) }, { label: "+8 each time", g: c => c + 8 }];
  const S = { mode: 0, f: 0, n: 8, m: 40, g: 0 };

  const stageEl = h("div", { class: "viz-stage wide" });
  const modeC = ui.chips([{ label: "Sums vs integrals" }, { label: "Stirling" }, { label: "Dynamic array" }], i => { S.mode = i; sync(); });
  const fC = ui.chips(FUNS.map(f => ({ tex: f.tex })), i => { S.f = i; sync(); });
  const nS = ui.slider({ label: "n", min: 2, max: 30, step: 1, value: S.n, format: v => String(v), onInput: v => { S.n = v; sync(); } });
  const mS = ui.slider({ label: "\\text{appends}", min: 5, max: 200, step: 1, value: S.m, format: v => String(v), onInput: v => { S.m = v; sync(); } });
  const gC = ui.chips(GROW.map(g => ({ label: g.label })), i => { S.g = i; sync(); });
  const sumBox = h("div", {}, ...ui.section("Summand f(k)", fC.el));
  const nBox = h("div", {}, ...ui.section("Size", nS.el));
  const arrBox = h("div", {}, ...ui.section("When full, grow the capacity", gC.el, mS.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), sumBox, nBox, arrBox, readout)));

  const caption = (ctx, text) => {
    ctx.font = `italic 12px ${C.serif}`; const tw = ctx.measureText(text).width;
    ctx.fillStyle = C.paper; ctx.fillRect(6, 5, tw + 10, 19); ctx.fillStyle = C.ink3; ctx.fillText(text, 10, 18);
  };
  const lgamma = n => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };   // ln n!
  const stir = n => 0.5 * Math.log(2 * Math.PI * n) + n * Math.log(n) - n;                       // ln of Stirling

  function drawSum(ctx, w, hgt) {
    const F = FUNS[S.f], n = S.n, xmax = n + 1.6;
    let ymax = 0; for (let k = 1; k <= n + 1; k++) ymax = Math.max(ymax, F.f(k));
    const P = plot(ctx, w, hgt, { xr: [0, xmax], yr: [Math.min(0, F.f(1)) - 0.05 * ymax, ymax * 1.12], pad: 34 });
    P.grid({ labels: false });
    // bars: [k, k+1] with height f(k) (left endpoints)
    for (let k = 1; k <= n; k++) {
      const y = F.f(k), [X0, Y0] = [P.sx(k), P.sy(y)], [X1, Y1] = [P.sx(k + 1), P.sy(0)];
      ctx.fillStyle = C.paper; ctx.fillRect(X0, Math.min(Y0, Y1), X1 - X0, Math.abs(Y1 - Y0)); ctx.fillStyle = C.fillBlue; ctx.fillRect(X0, Math.min(Y0, Y1), X1 - X0, Math.abs(Y1 - Y0));
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1; ctx.strokeRect(X0, Math.min(Y0, Y1), X1 - X0, Math.abs(Y1 - Y0));
    }
    P.curve(F.f, C.red, 2.4, [], 0.6, xmax);
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center";
    for (let k = 1; k <= n + 1; k += Math.ceil(n / 12)) ctx.fillText(String(k), P.sx(k), P.sy(0) + 14);
    ctx.textAlign = "left";
    caption(ctx, `bars: f(k) on [k, k + 1], total = Σ f(k) · red: f(x). ${F.dec ? "f decreases, so the bars sit above the curve" : "f increases, so the bars sit below the curve"}`);
  }

  function drawStirling(ctx, w, hgt) {
    const N = S.n, P = plot(ctx, w, hgt, { xr: [0, N + 1], yr: [0, lgamma(N) / Math.LN2 * 1.1 + 1], pad: 34 });
    P.grid({ labels: false });
    for (let k = 1; k <= N; k++) { P.dot(k, lgamma(k) / Math.LN2, C.blue, 4); }
    P.curve(x => (x < 1 ? NaN : stir(x) / Math.LN2), C.red, 2, [], 1, N + 0.5);
    P.curve(x => x * Math.log2(Math.max(x, 1e-9)), C.ink3, 1.5, [6, 4], 1, N + 0.5);
    caption(ctx, "dots: log₂ n! (the comparisons a sort needs) · red: Stirling · dashed: n log₂ n");
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center";
    for (let k = 1; k <= N; k += Math.ceil(N / 12)) ctx.fillText(String(k), P.sx(k), P.sy(0) + 14);
    ctx.textAlign = "left";
  }

  function arrayRun() {
    let cap = 1, size = 0, total = 0; const cost = [], avg = [], caps = [];
    for (let i = 0; i < S.m; i++) {
      let c = 1;
      if (size === cap) { c += size; cap = GROW[S.g].g(cap); }   // copy every element into the new array, then write
      size++; total += c; cost.push(c); avg.push(total / size); caps.push(cap);
    }
    return { cost, avg, total, cap };
  }
  function drawArray(ctx, w, hgt) {
    const R = arrayRun(), m = S.m, ymax = Math.max(...R.cost) * 1.1;
    const P = plot(ctx, w, hgt, { xr: [0, m + 1], yr: [0, ymax], pad: 34 });
    P.grid({ labels: false });
    R.cost.forEach((c, i) => {
      const X0 = P.sx(i + 0.6), X1 = P.sx(i + 1.4), Y = P.sy(c), Y0 = P.sy(0);
      ctx.fillStyle = c > 1 ? C.fillRed : C.fillBlue; ctx.fillRect(X0, Y, Math.max(1, X1 - X0), Y0 - Y);
      ctx.strokeStyle = c > 1 ? C.red : C.blue; ctx.lineWidth = 1; ctx.strokeRect(X0, Y, Math.max(1, X1 - X0), Y0 - Y);
    });
    if (S.g !== 2) { ctx.setLineDash([6, 4]); ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.moveTo(P.sx(0.5), P.sy(3)); ctx.lineTo(P.sx(m + 0.5), P.sy(3)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "right"; const lb = "amortised bound 3", tw = ctx.measureText(lb).width; ctx.fillStyle = C.paper; ctx.fillRect(P.sx(m + 0.5) - tw - 4, P.sy(3) - 20, tw + 6, 14); ctx.fillStyle = C.ink3; ctx.fillText(lb, P.sx(m + 0.5), P.sy(3) - 9); ctx.textAlign = "left"; }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.beginPath(); R.avg.forEach((a, i) => { const X = P.sx(i + 1), Y = P.sy(a); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    caption(ctx, "bars: cost of each append (red: a resize that copies everything) · black: average cost so far");
  }

  const st = stage(stageEl, (ctx, w, hgt) => [drawSum, drawStirling, drawArray][S.mode](ctx, w, hgt));

  function sync() {
    sumBox.style.display = S.mode === 0 ? "" : "none"; nBox.style.display = S.mode === 2 ? "none" : ""; arrBox.style.display = S.mode === 2 ? "" : "none";
    if (S.mode === 0) {
      const F = FUNS[S.f], n = S.n; let sum = 0; for (let k = 1; k <= n; k++) sum += F.f(k);
      const I1 = F.F(n) - F.F(1), I2 = F.F(n + 1) - F.F(1);
      const lower = F.dec ? I2 : I1, upper = F.dec ? F.f(1) + I1 : I1 + F.f(n);
      readout.innerHTML = `<div><span class="k">${F.name}</span> = ${fmt(sum, 6)}</div>` +
        (F.dec ? `<div><span class="k">bounds</span> ∫₁ⁿ⁺¹ f = ${fmt(lower, 5)} ≤ sum ≤ f(1) + ∫₁ⁿ f = ${fmt(upper, 5)}</div>`
               : `<div><span class="k">bounds</span> ∫₁ⁿ f = ${fmt(lower, 5)} ≤ sum ≤ ∫₁ⁿ f + f(n) = ${fmt(upper, 5)}</div>`) +
        `<div class="k">${S.f === 0 ? "So ln(n + 1) ≤ H_n ≤ 1 + ln n: H_n = Θ(log n)." : S.f === 1 ? "So ln n! = n ln n − n + O(log n): log n! = Θ(n log n)." : S.f === 2 ? "So Σ√k = ⅔n^{3/2} + O(√n) = Θ(n^{3/2})." : "So Σk² = n³/3 + O(n²) = Θ(n³)."}</div>`;
    } else if (S.mode === 1) {
      const n = S.n, exact = lgamma(n), approx = stir(n);
      readout.innerHTML = `<div><span class="k">n!</span> = ${fmt(Math.exp(exact), 6)} · <span class="k">Stirling</span> √(2πn)(n/e)ⁿ = ${fmt(Math.exp(approx), 6)}</div>` +
        `<div><span class="k">ratio</span> n!/Stirling = ${fmt(Math.exp(exact - approx), 6)} (→ 1; about 1 + 1/(12n))</div>` +
        `<div><span class="k">log₂ n!</span> = ${fmt(exact / Math.LN2, 4)} vs n log₂ n = ${fmt(n * Math.log2(n), 4)}</div>` +
        `<div class="k">A comparison sort must distinguish all n! orders, and each comparison gives one bit: it needs ≥ log₂ n! = Θ(n log n) comparisons in the worst case.</div>`;
    } else {
      const R = arrayRun();
      readout.innerHTML = `<div><span class="k">total cost</span> ${R.total} for ${S.m} appends · <span class="k">average</span> ${fmt(R.total / S.m, 4)} per append</div>` +
        `<div><span class="k">capacity</span> ${R.cap}</div>` +
        `<div class="k">${S.g === 2 ? "Growing by a constant makes the average grow linearly: n appends cost Θ(n²) in total." : "Growing by a constant factor keeps the amortised cost O(1): the copies form a geometric series."}</div>`;
    }
    st.redraw();
  }
  sync();
});
