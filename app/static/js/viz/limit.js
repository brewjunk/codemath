/* Limits: approach a point from both sides, zoom in, and try the ε–δ game. */
CM.register("limit", root => {
  const { h, stage, tween, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const FNS = [
    { tex: "\\dfrac{x^2-1}{x-1}", f: x => x === 1 ? NaN : (x * x - 1) / (x - 1), a: 1, L: 2, xr: [-1.5, 3.5], yr: [-0.5, 4.5],
      note: "Undefined at x = 1 (0/0), but the limit is 2: the graph has a hole.", hole: true },
    { tex: "\\dfrac{\\sin x}{x}", f: x => x === 0 ? NaN : Math.sin(x) / x, a: 0, L: 1, xr: [-9, 9], yr: [-0.6, 1.4],
      note: "Undefined at 0, yet both sides head to 1. A famous limit.", hole: true },
    { tex: "f(x)=\\begin{cases}x^2 & x\\ne1\\\\3 & x=1\\end{cases}", f: x => x === 1 ? 3 : x * x, a: 1, L: 1, xr: [-1.5, 2.8], yr: [-0.5, 4], pt: 3,
      note: "f(1) = 3 but the limit is 1. The limit ignores the value at the point itself.", hole: true },
    { tex: "\\lfloor x \\rfloor", f: Math.floor, a: 1, L: null, left: 0, right: 1, xr: [-1.5, 3.5], yr: [-1.5, 3.5],
      note: "Left limit 0, right limit 1. They disagree, so the limit does not exist.", jump: true },
    { tex: "\\dfrac{1}{x^2}", f: x => 1 / (x * x), a: 0, L: Infinity, xr: [-3, 3], yr: [-0.5, 9],
      note: "Grows without bound: we write the limit as +∞ (it does not exist as a number)." },
    { tex: "\\sin\\!\\left(\\tfrac1x\\right)", f: x => Math.sin(1 / x), a: 0, L: null, xr: [-1, 1], yr: [-1.6, 1.6],
      note: "Oscillates infinitely often near 0. No single value is approached." },
  ];
  const S = { i: 0, d: 0.8, zoom: 1, eps: 0.3, showEps: false };
  let stop = null;
  const F = () => FNS[S.i];

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Shrink the distance and watch both sides"));
  const title = h("div", { style: "font-size:1.1rem;min-height:2.6rem" });
  const chips = ui.chips(FNS.map((f, i) => ({ tex: [String.raw`\frac{x^2-1}{x-1}`, String.raw`\frac{\sin x}{x}`, "x^2\\,(\\ast)", "\\lfloor x\\rfloor", "1/x^2", "\\sin(1/x)"][i] })),
    i => { stop?.(); S.i = i; S.zoom = 1; zoomS.set(0); sync(); });
  const dS = ui.slider({ label: "d", min: -3, max: 0, step: 0.01, value: Math.log10(S.d), format: v => fmt(10 ** v, 3),
    onInput: v => { stop?.(); S.d = 10 ** v; sync(); } });
  const zoomS = ui.slider({ label: "\\times", min: 0, max: 3, step: 0.01, value: 0, format: v => `${fmt(10 ** v, 0)}×`,
    onInput: v => { S.zoom = 10 ** v; sync(); } });
  const epsS = ui.slider({ label: "\\varepsilon", min: 0.02, max: 1, step: 0.01, value: S.eps, onInput: v => { S.eps = v; sync(); } });
  const note = h("p", { style: "margin:0;font-style:italic;font-size:.92rem;color:var(--ink-body)" });
  const readout = h("div", { class: "viz-readout" });
  const approach = h("button", { class: "btn small", type: "button", onclick: () => {
    stop?.();
    const from = Math.log10(Math.max(S.d, 0.5));
    stop = tween([from], [-3], 2200, ([v]) => { S.d = 10 ** v; dS.set(v); sync(); });
  } }, "▶ Approach");

  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Function", title, chips.el),
    ...ui.section("Distance from a", dS.el, approach),
    ...ui.section("Zoom in on the point", zoomS.el),
    ...ui.section("Epsilon–delta", ui.toggle("Show ε band and δ", false, v => { S.showEps = v; sync(); }), epsS.el),
    note, readout)));

  // Largest δ (by sampling) such that |f(x) − L| < ε whenever 0 < |x − a| < δ.
  function findDelta(f, a, L, eps) {
    let lo = 0;
    for (let k = 0; k < 400; k++) {
      const d = 2 * 0.985 ** k;
      let ok = true;
      for (let j = 1; j <= 60 && ok; j++) {
        const t = d * j / 60;
        if (!(Math.abs(f(a - t) - L) < eps && Math.abs(f(a + t) - L) < eps)) ok = false;
      }
      if (ok) { lo = d; break; }
    }
    return lo;
  }

  function view() {
    const fn = F(), z = S.zoom;
    const cx = fn.a, cy = isFinite(fn.L) && fn.L !== null ? fn.L : (fn.yr[0] + fn.yr[1]) / 2;
    // With no finite limit there is no height to zoom towards: zoom horizontally only,
    // so oscillation or a jump stays visible at every scale.
    const finite = fn.L !== null && isFinite(fn.L);
    const hw = (fn.xr[1] - fn.xr[0]) / 2 / z, hh = (fn.yr[1] - fn.yr[0]) / 2 / (finite ? z : 1);
    const ox = (fn.xr[0] + fn.xr[1]) / 2, oy = (fn.yr[0] + fn.yr[1]) / 2;
    // Interpolate the centre from the default view towards the point as we zoom.
    const t = Math.min(1, Math.log10(z) / 1);
    const mx = ox + (cx - ox) * t, my = finite ? oy + (cy - oy) * t : oy;
    return { xr: [mx - hw, mx + hw], yr: [my - hh, my + hh] };
  }

  function draw(ctx, w, hgt) {
    const fn = F(), v = view(), P = plot(ctx, w, hgt, v), { f, a } = fn;
    P.grid();
    const finiteL = fn.L !== null && isFinite(fn.L);
    if (S.showEps && finiteL) {
      const dl = findDelta(f, a, fn.L, S.eps);
      ctx.fillStyle = C.fillAmber; ctx.fillRect(0, P.sy(fn.L + S.eps), w, P.sy(fn.L - S.eps) - P.sy(fn.L + S.eps));
      ctx.fillStyle = C.fillBlue; ctx.fillRect(P.sx(a - dl), 0, P.sx(a + dl) - P.sx(a - dl), hgt);
      P.line(v.xr[0], fn.L, v.xr[1], fn.L, C.amber, 1, [4, 4]);
      P.text(`L ± ε`, v.xr[0], fn.L + S.eps, C.amber, { dx: 6, dy: -5, font: `italic 13px ${C.serif}` });
      P.text(`a ± δ`, a + dl, v.yr[1], C.blue, { dx: 5, dy: 16, font: `italic 13px ${C.serif}` });
    }
    if (fn.jump) {
      for (let k = Math.floor(v.xr[0]); k <= v.xr[1]; k++) {
        P.curve(f, C.ink, 2.4, [], k, k + 1 - 1e-9);
        P.dot(k, k, C.ink, 3.5); P.dot(k + 1, k, C.ink, 3.5, true);
      }
    } else P.curve(f, C.ink, 2.4);
    if (fn.hole && finiteL) P.dot(a, fn.L, C.ink, 4.5, true);
    if (fn.pt !== undefined) P.dot(a, fn.pt, C.ink, 4);

    // Approaching points
    const xl = a - S.d, xr = a + S.d, yl = f(xl), yr = f(xr);
    P.line(a, v.yr[0], a, v.yr[1], C.axis, 1, [2, 4]);
    for (const [x, y, col] of [[xl, yl, C.blue], [xr, yr, C.red]]) {
      if (!isFinite(y)) continue;
      P.line(x, 0, x, y, col, 1, [3, 3]);
      P.line(x, y, a, y, col, 1, [3, 3]);
      P.dot(x, y, col, 5.5);
    }
    P.text("a", a, v.yr[0], C.ink3, { dx: 4, dy: -6 });
  }
  const st = stage(stageEl, draw);

  function sync() {
    const fn = F();
    tex(title, `\\lim_{x\\to ${fn.a}} ${fn.tex}`, false);
    note.textContent = fn.note;
    const xl = fn.a - S.d, xr = fn.a + S.d;
    const L = fn.L === null ? "does not exist" : isFinite(fn.L) ? fmt(fn.L, 3) : "+∞";
    readout.innerHTML =
      `<div style="color:var(--v-blue)"><span class="k">f(a − d)</span> = ${fmt(fn.f(xl), 5)}</div>` +
      `<div style="color:var(--v-red)"><span class="k">f(a + d)</span> = ${fmt(fn.f(xr), 5)}</div>` +
      `<div><span class="k">limit</span> ${L}</div>` +
      (S.showEps && fn.L !== null && isFinite(fn.L) ? `<div><span class="k">δ for ε = ${fmt(S.eps)}</span> ≈ ${fmt(findDelta(fn.f, fn.a, fn.L, S.eps), 3)}</div>` :
        S.showEps ? `<div class="k">No δ works: there is no finite L.</div>` : "");
    st.redraw();
  }
  sync();
});
