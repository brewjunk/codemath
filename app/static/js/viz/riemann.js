/* Integrals: Riemann sums converging to the area, plus the area function A(x) = ∫ₐˣ f. */
CM.register("riemann", root => {
  const { h, stage, draggable, tween, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const FNS = [
    { tex: "x^2", f: x => x * x, F: x => x ** 3 / 3, a: 0, b: 2, xr: [-0.6, 3.1], yr: [-1.2, 6] },
    { tex: "\\sin x", f: Math.sin, F: x => -Math.cos(x), a: 0, b: Math.PI, xr: [-0.8, 7], yr: [-1.5, 2.2] },
    { tex: "x^3 - 3x", f: x => x ** 3 - 3 * x, F: x => x ** 4 / 4 - 1.5 * x * x, a: -1, b: 2, xr: [-2.4, 2.6], yr: [-3, 3.5] },
    { tex: "e^{-x^2}", f: x => Math.exp(-x * x), F: null, a: -1.5, b: 1.5, xr: [-3, 3], yr: [-0.3, 1.4] },
    { tex: "\\tfrac{1}{x}", f: x => 1 / x, F: Math.log, a: 1, b: 3, xr: [-0.3, 4.6], yr: [-0.4, 2.2], min: 0.15 },
  ];
  const METHODS = [
    { label: "Left", pick: (l, r) => l }, { label: "Right", pick: (l, r) => r },
    { label: "Midpoint", pick: (l, r) => (l + r) / 2 }, { label: "Trapezoid", trap: true },
  ];
  const S = { i: 0, m: 0, n: 6, showA: false };
  let fn = { ...FNS[0] }, stop = null;

  // Simpson's rule with many panels for functions without a closed-form antiderivative.
  const simpson = (f, a, b, n = 2000) => {
    const hh = (b - a) / n; let s = f(a) + f(b);
    for (let k = 1; k < n; k++) s += f(a + k * hh) * (k % 2 ? 4 : 2);
    return s * hh / 3;
  };
  const exact = (a, b, n = 2000) => fn.F ? fn.F(b) - fn.F(a) : simpson(fn.f, a, b, n);
  function riemann() {
    const { f, a, b } = fn, n = S.n, dx = (b - a) / n, M = METHODS[S.m];
    let sum = 0;
    for (let k = 0; k < n; k++) {
      const l = a + k * dx, r = l + dx;
      sum += M.trap ? (f(l) + f(r)) / 2 * dx : f(M.pick(l, r)) * dx;
    }
    return sum;
  }

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Drag the a and b markers along the axis"));
  const title = h("div", { style: "font-size:1.1rem" });
  const fChips = ui.chips(FNS.map(f => ({ tex: f.tex })), i => { stop?.(); S.i = i; fn = { ...FNS[i] }; sync(); });
  const mChips = ui.chips(METHODS, i => { S.m = i; sync(); });
  const nS = ui.slider({ label: "n", min: 1, max: 100, step: 1, value: S.n, format: v => String(v), onInput: v => { stop?.(); S.n = v; sync(); } });
  const readout = h("div", { class: "viz-readout" });
  const limitBtn = h("button", { class: "btn small", type: "button", onclick: () => {
    stop?.();
    stop = tween([1], [100], 2400, ([v]) => { S.n = Math.round(v); nS.set(S.n); sync(); });
  } }, "▶ Let n → ∞");

  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Integral", title, fChips.el),
    ...ui.section("Rule", mChips.el, nS.el, limitBtn),
    ...ui.section("Show", ui.toggle("Area function A(x) = ∫ₐˣ f(t) dt", false, v => { S.showA = v; sync(); })),
    readout)));

  let P = null;
  function draw(ctx, w, hgt) {
    P = plot(ctx, w, hgt, { xr: fn.xr, yr: fn.yr });
    const { f, a, b } = fn, n = S.n, dx = (b - a) / n, M = METHODS[S.m];
    P.grid();
    // Rectangles / trapezoids, coloured by sign
    for (let k = 0; k < n; k++) {
      const l = a + k * dx, r = l + dx;
      const yl = M.trap ? f(l) : f(M.pick(l, r)), yr = M.trap ? f(r) : yl;
      const pos = (yl + yr) >= 0;
      ctx.beginPath();
      ctx.moveTo(P.sx(l), P.sy(0)); ctx.lineTo(P.sx(l), P.sy(yl)); ctx.lineTo(P.sx(r), P.sy(yr)); ctx.lineTo(P.sx(r), P.sy(0)); ctx.closePath();
      ctx.fillStyle = pos ? C.fillBlue : C.fillRed; ctx.fill();
      ctx.lineWidth = n > 40 ? 0.5 : 1; ctx.strokeStyle = pos ? C.blue : C.red; ctx.stroke();
      if (!M.trap && n <= 24) P.dot(M.pick(l, r), yl, pos ? C.blue : C.red, 2.5);
    }
    P.curve(f, C.ink, 2.4, [], fn.min ?? fn.xr[0]);
    if (S.showA) P.curve(x => exact(a, x, 120), C.amber, 2, [6, 4], Math.max(fn.min ?? -Infinity, fn.xr[0]));
    // a / b handles
    for (const [x, lab] of [[a, "a"], [b, "b"]]) {
      ctx.fillStyle = C.ink; ctx.beginPath();
      ctx.moveTo(P.sx(x), P.sy(0)); ctx.lineTo(P.sx(x) - 7, P.sy(0) + 12); ctx.lineTo(P.sx(x) + 7, P.sy(0) + 12); ctx.closePath(); ctx.fill();
      P.text(lab, x, 0, C.ink, { align: "center", dy: 27, font: `italic 15px ${C.serif}` });
    }
  }
  const st = stage(stageEl, draw);
  const clampX = x => Math.round(Math.min(fn.xr[1] - 0.05, Math.max(fn.min ?? fn.xr[0] + 0.05, x)) * 20) / 20;
  draggable(st.canvas, () => P ? [
    { hit: (x, y) => Math.abs(x - P.sx(fn.a)) < 12 && Math.abs(y - P.sy(0) - 8) < 20, move: x => { stop?.(); fn.a = Math.min(clampX(P.wx(x)), fn.b - 0.05); } },
    { hit: (x, y) => Math.abs(x - P.sx(fn.b)) < 12 && Math.abs(y - P.sy(0) - 8) < 20, move: x => { stop?.(); fn.b = Math.max(clampX(P.wx(x)), fn.a + 0.05); } },
  ] : [], () => sync());

  function sync() {
    tex(title, `\\int_{${fmt(fn.a, 2).replace("−", "-")}}^{${fmt(fn.b, 2).replace("−", "-")}} ${fn.tex}\\,dx`);
    const approx = riemann(), ex = exact(fn.a, fn.b);
    readout.innerHTML =
      `<div><span class="k">${METHODS[S.m].label.toLowerCase()} sum, n = ${S.n}</span></div>` +
      `<div style="color:var(--v-blue)"><span class="k">≈</span> ${fmt(approx, 5)}</div>` +
      `<div><span class="k">exact</span> ${fmt(ex, 5)}${fn.F ? "" : ' <span class="k">(numerical)</span>'}</div>` +
      `<div><span class="k">error</span> ${fmt(Math.abs(approx - ex), 5)}</div>` +
      `<div class="k" style="font-family:var(--serif);font-style:italic;margin-top:.3rem">Blue counts positive, red negative.</div>`;
    st.redraw();
  }
  sync();
});
