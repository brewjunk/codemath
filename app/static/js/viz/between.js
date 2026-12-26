/* Applications of integrals: area between two draggable curves, average value, and volumes of revolution by discs. */
CM.register("between", root => {
  const { h, stage, draggable, fmt, colors, plot, tex, ui } = CM;
  const C = colors();
  const AVG = [
    { tex: "x^2", f: x => x * x }, { tex: "\\sin x", f: Math.sin }, { tex: "\\sqrt x", f: x => Math.sqrt(Math.max(0, x)), lo: 0 }, { tex: "e^{x/2}", f: x => Math.exp(x / 2) },
  ];
  const VOL = [
    { tex: "y = r \\;(\\text{cylinder})", f: () => 1.5, a: 0, b: 4, exact: (a, b) => Math.PI * 2.25 * (b - a), name: "π r² h" },
    { tex: "y = x/2 \\;(\\text{cone})", f: x => x / 2, a: 0, b: 4, exact: (a, b) => Math.PI * (b ** 3 - a ** 3) / 12, name: "⅓ π r² h" },
    { tex: "y = \\sqrt{4 - (x-2)^2} \\;(\\text{sphere})", f: x => Math.sqrt(Math.max(0, 4 - (x - 2) ** 2)), a: 0, b: 4, lo: 0, hi: 4, exact: (a, b) => Math.PI * (4 * (b - a) - ((b - 2) ** 3 - (a - 2) ** 3) / 3), name: "⁴⁄₃ π r³" },
    { tex: "y = \\sqrt x \\;(\\text{bowl})", f: x => Math.sqrt(Math.max(0, x)), a: 0, b: 4, lo: 0, exact: (a, b) => Math.PI * (b * b - a * a) / 2, name: "½ π r² h" },
  ];
  const S = { mode: 0, top: 4, p1: [-1.5, 0.5], p2: [2, 2], avg: 0, a: 0, b: 3, vol: 0, discs: 8 };

  const stageEl = h("div", { class: "viz-stage wide" });
  const modeC = ui.chips([{ label: "Area between curves" }, { label: "Average value" }, { label: "Volume of revolution" }], i => {
    S.mode = i; if (i === 1) { S.a = 0; S.b = 3; aS.set(0); bS.set(3); } if (i === 2) { const V = VOL[S.vol]; S.a = V.a; S.b = V.b; aS.set(S.a); bS.set(S.b); } sync(); });
  const avgC = ui.chips(AVG.map(f => ({ tex: f.tex })), i => { S.avg = i; sync(); });
  const volC = ui.chips(VOL.map(v => ({ tex: v.tex.split("\\;")[0] })), i => { S.vol = i; S.a = VOL[i].a; S.b = VOL[i].b; aS.set(S.a); bS.set(S.b); sync(); });
  const aS = ui.slider({ label: "a", min: -1, max: 4, step: 0.05, value: S.a, format: v => fmt(v, 2), onInput: v => { S.a = Math.min(v, S.b - 0.1); sync(); } });
  const bS = ui.slider({ label: "b", min: -1, max: 5, step: 0.05, value: S.b, format: v => fmt(v, 2), onInput: v => { S.b = Math.max(v, S.a + 0.1); sync(); } });
  const nS = ui.slider({ label: "\\text{discs}", min: 2, max: 40, step: 1, value: S.discs, format: v => String(v), onInput: v => { S.discs = v; sync(); } });
  const formula = h("div", { style: "font-size:1rem;overflow-x:auto" });
  const avgBox = h("div", {}, ...ui.section("Function", avgC.el));
  const volBox = h("div", {}, ...ui.section("Rotate about the x-axis", volC.el, nS.el));
  const boundBox = h("div", {}, ...ui.section("Interval", aS.el, bS.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), avgBox, volBox, boundBox, formula, readout)));

  // Area mode: f(x) = top - x^2/2 (drag its vertex), g = the line through two draggable points.
  const f = x => S.top - x * x / 2;
  const g = x => S.p1[1] + (S.p2[1] - S.p1[1]) * (x - S.p1[0]) / (S.p2[0] - S.p1[0] || 1e-9);
  function crossings() {   // f - g = 0: -x²/2 - m x + (top - c) = 0, with g = m x + c
    const m = (S.p2[1] - S.p1[1]) / (S.p2[0] - S.p1[0] || 1e-9), c = S.p1[1] - m * S.p1[0];
    const A = -0.5, B = -m, Cc = S.top - c, D = B * B - 4 * A * Cc;
    if (D <= 0) return null;
    const r1 = (-B + Math.sqrt(D)) / (2 * A), r2 = (-B - Math.sqrt(D)) / (2 * A);
    return [Math.min(r1, r2), Math.max(r1, r2)];
  }
  const simpson = (F, a, b, n = 400) => { const hh = (b - a) / n; let s = F(a) + F(b); for (let i = 1; i < n; i++) s += F(a + i * hh) * (i % 2 ? 4 : 2); return s * hh / 3; };

  let P = null;
  function drawArea(ctx, w, hgt) {
    P = plot(ctx, w, hgt, { xr: [-4.5, 4.5], yr: [-3, 6], pad: 0 });
    P.grid();
    const cr = crossings();
    if (cr) {
      ctx.fillStyle = C.fillBlue; ctx.beginPath();
      const N = 120; for (let i = 0; i <= N; i++) { const x = cr[0] + (cr[1] - cr[0]) * i / N; i ? ctx.lineTo(P.sx(x), P.sy(f(x))) : ctx.moveTo(P.sx(x), P.sy(f(x))); }
      for (let i = N; i >= 0; i--) { const x = cr[0] + (cr[1] - cr[0]) * i / N; ctx.lineTo(P.sx(x), P.sy(g(x))); }
      ctx.closePath(); ctx.fill();
      const xm = (cr[0] + cr[1]) / 2;   // a sample strip
      ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P.sx(xm), P.sy(g(xm))); ctx.lineTo(P.sx(xm), P.sy(f(xm))); ctx.stroke();
      P.text("f − g", xm, (f(xm) + g(xm)) / 2, C.red, { dx: 6, font: `italic 13px ${C.serif}` });
      cr.forEach(x => P.dot(x, f(x), C.ink, 3.5));
    }
    P.curve(f, C.ink, 2.6);
    P.curve(g, C.amber, 2.6);
    [[0, S.top, C.ink], [S.p1[0], S.p1[1], C.amber], [S.p2[0], S.p2[1], C.amber]].forEach(([x, y, col]) => {
      ctx.beginPath(); ctx.arc(P.sx(x), P.sy(y), 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); });
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("Drag the parabola's vertex and the line's two points", 10, 18);
  }
  function drawAvg(ctx, w, hgt) {
    const F = AVG[S.avg].f, a = S.a, b = S.b;
    let lo = 0, hi = 0; for (let i = 0; i <= 100; i++) { const y = F(-1 + 6 * i / 100); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
    const top = Math.max(hi, F(b)) * 1.1 + 0.3;
    P = plot(ctx, w, hgt, { xr: [-1.2, 5.2], yr: [Math.min(lo, -0.3) * 1.15 - 0.2, Math.min(top, 14)], pad: 0 });
    P.grid();
    const I = simpson(F, a, b), avg = I / (b - a);
    ctx.fillStyle = C.fillBlue; ctx.beginPath(); ctx.moveTo(P.sx(a), P.sy(0));
    for (let i = 0; i <= 100; i++) { const x = a + (b - a) * i / 100; ctx.lineTo(P.sx(x), P.sy(F(x))); }
    ctx.lineTo(P.sx(b), P.sy(0)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeRect(P.sx(a), P.sy(Math.max(avg, 0)), P.sx(b) - P.sx(a), Math.abs(P.sy(avg) - P.sy(0))); ctx.setLineDash([]);
    P.curve(F, C.ink, 2.6);
    // c with f(c) = average (mean value theorem for integrals)
    for (let i = 0; i < 400; i++) { const x1 = a + (b - a) * i / 400, x2 = a + (b - a) * (i + 1) / 400; if ((F(x1) - avg) * (F(x2) - avg) <= 0) { P.dot((x1 + x2) / 2, avg, C.red, 5); P.text("c", (x1 + x2) / 2, avg, C.red, { dy: -10, align: "center", font: `italic 14px ${C.serif}` }); break; } }
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("blue: area under f · dashed red: the rectangle of height f̄ with the same area", 10, 18);
    return { I, avg };
  }
  function drawVol(ctx, w, hgt) {
    const V = VOL[S.vol], F = V.f, a = S.a, b = S.b;
    P = plot(ctx, w, hgt, { xr: [-0.8, 4.8], yr: [-2.8, 2.8], pad: 0 });
    P.grid({ labels: false });
    const n = S.discs, dx = (b - a) / n;
    for (let i = 0; i < n; i++) {   // disc i: radius at its midpoint, drawn as a cylinder slab with elliptical faces
      const xm = a + (i + 0.5) * dx, r = F(xm), x0 = P.sx(a + i * dx), x1 = P.sx(a + (i + 1) * dx), ry = Math.abs(P.sy(r) - P.sy(0)), rx = Math.max(2, ry * 0.25);
      ctx.fillStyle = C.paper; ctx.fillRect(x0, P.sy(r), x1 - x0, 2 * ry); ctx.fillStyle = C.fillBlue; ctx.fillRect(x0, P.sy(r), x1 - x0, 2 * ry);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1; ctx.strokeRect(x0, P.sy(r), x1 - x0, 2 * ry);
      ctx.beginPath(); ctx.ellipse(x1, P.sy(0), rx, ry, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.fillStyle = C.fillBlue; ctx.fill(); ctx.stroke();
    }
    P.curve(F, C.ink, 2.4, [], a, b); P.curve(x => -F(x), C.ink3, 1.6, [5, 4], a, b);
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("each disc: volume π f(x)² Δx · more discs → the exact π∫f² dx", 10, 18);
  }

  const st = stage(stageEl, (ctx, w, hgt) => { S.mode === 0 ? drawArea(ctx, w, hgt) : S.mode === 1 ? drawAvg(ctx, w, hgt) : drawVol(ctx, w, hgt); });
  const snap = v => Math.round(v * 4) / 4;
  draggable(st.canvas, () => S.mode !== 0 || !P ? [] : [
    { hit: (x, y) => Math.hypot(x - P.sx(0), y - P.sy(S.top)) < 16, move: (x, y) => { S.top = Math.max(-2, Math.min(5.5, snap(P.wy(y)))); } },
    { hit: (x, y) => Math.hypot(x - P.sx(S.p1[0]), y - P.sy(S.p1[1])) < 16, move: (x, y) => { S.p1 = [Math.max(-4.25, Math.min(S.p2[0] - 0.5, snap(P.wx(x)))), Math.max(-2.75, Math.min(5.75, snap(P.wy(y))))]; } },
    { hit: (x, y) => Math.hypot(x - P.sx(S.p2[0]), y - P.sy(S.p2[1])) < 16, move: (x, y) => { S.p2 = [Math.min(4.25, Math.max(S.p1[0] + 0.5, snap(P.wx(x)))), Math.max(-2.75, Math.min(5.75, snap(P.wy(y))))]; } },
  ], () => sync());

  // Each curve's interval stays inside the curve's domain, so the "exact" formulas always apply.
  function domain() {
    const c = S.mode === 1 ? AVG[S.avg] : S.mode === 2 ? VOL[S.vol] : {};
    return [c.lo ?? -1, c.hi ?? 5];
  }
  function clampInterval() {
    const [lo, hi] = domain();
    aS.input.min = lo; aS.input.max = hi - 0.1; bS.input.min = lo + 0.1; bS.input.max = hi;
    S.a = Math.max(lo, Math.min(S.a, hi - 0.1)); S.b = Math.min(hi, Math.max(S.b, S.a + 0.1));
    aS.set(S.a); bS.set(S.b);
  }
  function sync() {
    if (S.mode !== 0) clampInterval();
    avgBox.style.display = S.mode === 1 ? "" : "none"; volBox.style.display = S.mode === 2 ? "" : "none"; boundBox.style.display = S.mode === 0 ? "none" : "";
    if (S.mode === 0) {
      const cr = crossings(), m = (S.p2[1] - S.p1[1]) / (S.p2[0] - S.p1[0]), c = S.p1[1] - m * S.p1[0];
      tex(formula, `f(x) = ${fmt(S.top, 3)} - \\tfrac12x^2,\\quad g(x) = ${fmt(m, 3)}x ${c < 0 ? "-" : "+"} ${fmt(Math.abs(c), 3)}`);
      if (cr) {
        const A = simpson(x => f(x) - g(x), cr[0], cr[1]);
        readout.innerHTML = `<div><span class="k">crossings</span> x = ${fmt(cr[0], 3)} and ${fmt(cr[1], 3)}</div>` +
          `<div><span class="k">area</span> ∫ (f − g) dx = <b>${fmt(A, 4)}</b></div>` +
          `<div class="k">Between the crossings f is on top, so the integrand top − bottom is positive. Exactly: (Δx)³/12 for this parabola, = ${fmt((cr[1] - cr[0]) ** 3 / 12, 4)}.</div>`;
      } else readout.innerHTML = `<div class="k">The line misses the parabola: there's no enclosed region. Drag it lower.</div>`;
    } else if (S.mode === 1) {
      const F = AVG[S.avg].f, I = simpson(F, S.a, S.b), avg = I / (S.b - S.a);
      tex(formula, `\\bar f = \\frac{1}{b - a}\\int_a^b ${AVG[S.avg].tex}\\,dx`);
      readout.innerHTML = `<div><span class="k">∫ f</span> = ${fmt(I, 5)} over a width of ${fmt(S.b - S.a, 3)}</div>` +
        `<div><span class="k">average</span> f̄ = <b>${fmt(avg, 5)}</b></div>` +
        `<div class="k">The rectangle of height f̄ has the same area as the region. For continuous f there's a c in [a, b] with f(c) = f̄ (the mean value theorem for integrals).</div>`;
    } else {
      const V = VOL[S.vol], n = S.discs, dx = (S.b - S.a) / n;
      let approx = 0; for (let i = 0; i < n; i++) approx += Math.PI * V.f(S.a + (i + 0.5) * dx) ** 2 * dx;
      const exact = V.exact(S.a, S.b);
      tex(formula, `V = \\pi\\int_a^b f(x)^2\\,dx,\\quad ${V.tex}`);
      readout.innerHTML = `<div><span class="k">${n} discs</span> Σ π f(xᵢ)² Δx = ${fmt(approx, 5)}</div>` +
        `<div><span class="k">exact</span> π∫f² dx = <b>${fmt(exact, 5)}</b> · error ${fmt(Math.abs(approx - exact), 3)}</div>` +
        `<div class="k">${S.a === V.a && S.b === V.b ? `Over the whole shape this is the familiar ${V.name}.` : "Each disc is a thin cylinder of radius f(x)."}</div>`;
    }
    st.redraw();
  }
  sync();
});
