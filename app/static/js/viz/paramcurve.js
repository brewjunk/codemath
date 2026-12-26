/* Parametric & polar curves: a point traced along a curve as t runs, with its velocity vector, slope dy/dx and arc length so far.
   Polar curves show the ray at angle theta. The Bezier curve has draggable control points. */
CM.register("paramcurve", root => {
  const { h, stage, draggable, fmt, colors, plot, tex, ui } = CM;
  const C = colors();
  const PI = Math.PI;
  const S = { kind: 0, c: 0, t: 1, play: false, bz: [[-2, -1], [-1, 2], [1.5, 2], [2.5, -1]], k: 3 };
  const PARAM = [
    { label: "Circle", tex: "(\\cos t,\\ \\sin t)", t1: 2 * PI, x: t => Math.cos(t), y: t => Math.sin(t), dx: t => -Math.sin(t), dy: t => Math.cos(t), span: 1.6, total: "2π ≈ 6.2832" },
    { label: "Ellipse", tex: "(2\\cos t,\\ \\sin t)", t1: 2 * PI, x: t => 2 * Math.cos(t), y: t => Math.sin(t), dx: t => -2 * Math.sin(t), dy: t => Math.cos(t), span: 2.6, total: "≈ 9.6884 (no elementary formula)" },
    { label: "Cycloid", tex: "(t - \\sin t,\\ 1 - \\cos t)", t1: 2 * PI, x: t => t - Math.sin(t), y: t => 1 - Math.cos(t), dx: t => 1 - Math.cos(t), dy: t => Math.sin(t), span: 3.6, cx: PI, cy: 1, total: "8 exactly" },
    { label: "Lissajous", tex: "(\\sin 3t,\\ \\sin 2t)", t1: 2 * PI, x: t => Math.sin(3 * t), y: t => Math.sin(2 * t), dx: t => 3 * Math.cos(3 * t), dy: t => 2 * Math.cos(2 * t), span: 1.5 },
    { label: "Bézier", tex: "\\textstyle\\sum_{i=0}^{3}\\binom{3}{i}(1-t)^{3-i}\\,t^{i}P_i", t1: 1, bez: true, span: 3.2, cy: 0.5 },
  ];
  const POLAR = [
    { label: "Cardioid", tex: "r = 1 + \\cos\\theta", t1: 2 * PI, r: t => 1 + Math.cos(t), dr: t => -Math.sin(t), span: 2.4, cx: 0.7, total: "8 exactly" },
    { label: "Rose", tex: "r = \\cos k\\theta", t1: 2 * PI, rose: true, span: 1.4 },
    { label: "Spiral", tex: "r = \\theta/4", t1: 4 * PI, r: t => t / 4, dr: () => 0.25, span: 3.6 },
    { label: "Limaçon", tex: "r = 1 + 2\\cos\\theta", t1: 2 * PI, r: t => 1 + 2 * Math.cos(t), dr: t => -2 * Math.sin(t), span: 3.2, cx: 1 },
  ];
  const cur = () => (S.kind === 0 ? PARAM : POLAR)[S.c];
  function fns() {
    const c = cur();
    if (c.bez) {
      const P = S.bz, B = t => [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3], dB = t => [-3 * (1 - t) ** 2, 3 * (1 - t) ** 2 - 6 * (1 - t) * t, 6 * (1 - t) * t - 3 * t * t, 3 * t * t];
      const comb = (w, i) => w.reduce((s, v, j) => s + v * P[j][i], 0);
      return { x: t => comb(B(t), 0), y: t => comb(B(t), 1), dx: t => comb(dB(t), 0), dy: t => comb(dB(t), 1) };
    }
    if (S.kind === 0) return c;
    const r = c.rose ? t => Math.cos(S.k * t) : c.r, dr = c.rose ? t => -S.k * Math.sin(S.k * t) : c.dr;
    return { r, dr, x: t => r(t) * Math.cos(t), y: t => r(t) * Math.sin(t), dx: t => dr(t) * Math.cos(t) - r(t) * Math.sin(t), dy: t => dr(t) * Math.sin(t) + r(t) * Math.cos(t) };
  }
  const t1 = () => cur().rose && S.k % 2 === 1 ? PI : cur().t1;   // odd-petal roses close up after pi
  const arc = (F, a, b) => { const n = 600, hh = (b - a) / n, sp = t => Math.hypot(F.dx(t), F.dy(t)); let s = sp(a) + sp(b); for (let i = 1; i < n; i++) s += sp(a + i * hh) * (i % 2 ? 4 : 2); return s * hh / 3; };

  const stageEl = h("div", { class: "viz-stage wide" });
  const pickCurve = (kind, i) => { S.kind = kind; S.c = i; S.t = Math.min(S.t, t1()); sync(); };
  const curveSets = [PARAM, POLAR].map((list, kind) => ui.chips(list.map(c => ({ label: c.label })), i => pickCurve(kind, i)));
  const kindC = ui.chips([{ label: "Parametric" }, { label: "Polar" }], i => { if (S.kind === i) return; S.kind = i; S.c = 0; S.t = 1; tS.set(1); curveSets[i].select(0); sync(); });
  const curveBox = h("div", {}, curveSets[0].el, curveSets[1].el);
  const tS = ui.slider({ label: "t", min: 0, max: 2 * PI, step: 0.01, value: S.t, format: v => fmt(v, 3), onInput: v => { S.t = v; S.play = false; playB.textContent = "Play"; sync(); } });
  const kS = ui.slider({ label: "k", min: 1, max: 6, step: 1, value: S.k, format: v => String(v), onInput: v => { S.k = v; S.t = Math.min(S.t, t1()); tS.el.querySelector("input").max = t1(); sync(); } });
  const playB = h("button", { class: "btn small", type: "button", onclick: () => { S.play = !S.play; playB.textContent = S.play ? "Pause" : "Play"; if (S.play) { if (S.t >= t1() - 1e-6) S.t = 0; last = performance.now(); requestAnimationFrame(tick); } } }, "Play");
  const kBox = h("div", {}, kS.el);
  const formula = h("div", { style: "font-size:1rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Curve", kindC.el, curveBox, kBox), ...ui.section("Time", tS.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, playB)), formula, readout)));
  let last = 0;
  function tick(now) { if (!S.play) return; S.t += (now - last) / 1000 * t1() / 6; last = now; if (S.t >= t1()) { S.t = t1(); S.play = false; playB.textContent = "Play"; } tS.set(S.t); sync(); if (S.play) requestAnimationFrame(tick); }

  let P = null;
  const st = stage(stageEl, (ctx, w, hgt) => {
    const c = cur(), F = fns(), sp = c.span, cx = c.cx || 0, cy = c.cy || 0, ar = hgt / w;
    P = plot(ctx, w, hgt, { xr: [cx - (w >= hgt ? sp / ar : sp), cx + (w >= hgt ? sp / ar : sp)], yr: [cy - (w >= hgt ? sp : sp * ar), cy + (w >= hgt ? sp : sp * ar)], pad: 0 });
    P.grid();
    const T = t1(), N = 500;
    const path = (from, to, col, wd) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); for (let i = 0; i <= N; i++) { const t = from + (to - from) * i / N; const X = P.sx(F.x(t)), Y = P.sy(F.y(t)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); };
    path(0, T, C.rule, 1.6);
    if (S.t > 0) path(0, S.t, C.ink, 2.6);
    if (c.bez) {   // control polygon
      ctx.strokeStyle = C.ink3; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); S.bz.forEach((p, i) => i ? ctx.lineTo(P.sx(p[0]), P.sy(p[1])) : ctx.moveTo(P.sx(p[0]), P.sy(p[1]))); ctx.stroke(); ctx.setLineDash([]);
      S.bz.forEach((p, i) => { ctx.beginPath(); ctx.arc(P.sx(p[0]), P.sy(p[1]), 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 2.5; ctx.stroke(); P.text(`P${"₀₁₂₃"[i]}`, p[0], p[1], C.amber, { dx: 9, dy: -8, font: `italic 13px ${C.serif}` }); });
    }
    const x = F.x(S.t), y = F.y(S.t), vx = F.dx(S.t), vy = F.dy(S.t);
    if (S.kind === 1) {   // the ray at angle theta, with r signed
      const r = F.r(S.t), L = Math.max(Math.abs(r), 0.001);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(P.sx(0), P.sy(0)); ctx.lineTo(P.sx(2 * sp * Math.cos(S.t)), P.sy(2 * sp * Math.sin(S.t))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(P.sx(0), P.sy(0)); ctx.lineTo(P.sx(x), P.sy(y)); ctx.stroke();
      if (r < 0) P.text("r < 0: plotted backwards", x, y, C.amber, { dx: 10, dy: 16, font: `italic 12px ${C.serif}` });
    }
    // velocity vector, scaled to a readable length
    const scale = sp * 0.35 / Math.max(1e-9, Math.max(...[0, 0.25, 0.5, 0.75, 1].map(f => Math.hypot(F.dx(f * T), F.dy(f * T)))));
    const ex = x + vx * scale, ey = y + vy * scale, X0 = P.sx(x), Y0 = P.sy(y), X1 = P.sx(ex), Y1 = P.sy(ey);
    if (Math.hypot(X1 - X0, Y1 - Y0) > 2) {
      ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke();
      const a = Math.atan2(Y1 - Y0, X1 - X0); ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X1 - 10 * Math.cos(a - .4), Y1 - 10 * Math.sin(a - .4)); ctx.lineTo(X1 - 10 * Math.cos(a + .4), Y1 - 10 * Math.sin(a + .4)); ctx.closePath(); ctx.fill();
      P.text("v", ex, ey, C.red, { dx: 6, dy: -6, font: `italic bold 14px ${C.serif}` });
    }
    P.dot(x, y, C.ink, 5);
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.textAlign = "left"; ctx.fillText(c.bez ? "Drag the control points P₀ … P₃" : "red: velocity (ẋ, ẏ), drawn to scale", 10, 18);
  });
  draggable(st.canvas, () => !cur().bez || !P ? [] : S.bz.map((p, i) => ({
    hit: (x, y) => Math.hypot(x - P.sx(p[0]), y - P.sy(p[1])) < 16,
    move: (x, y) => { S.bz[i] = [Math.round(P.wx(x) * 4) / 4, Math.round(P.wy(y) * 4) / 4]; },
  })), () => sync());

  function sync() {
    const c = cur(), F = fns(), t = S.t, vx = F.dx(t), vy = F.dy(t), speed = Math.hypot(vx, vy), T = t1();
    kBox.style.display = c.rose ? "" : "none";
    curveSets.forEach((cs, k) => { cs.el.style.display = k === S.kind ? "" : "none"; });
    kindC.select(S.kind);
    tS.el.querySelector("input").max = T;
    const so = arc(F, 0, t), total = arc(F, 0, T);
    const v = S.kind === 0 ? "t" : "\\theta";
    tex(formula, (S.kind === 0 ? `(x, y) = ${c.tex}` : c.tex.replace("k", String(S.k))) + `,\\quad 0 \\le ${v} \\le ${T === PI ? "\\pi" : T === 4 * PI ? "4\\pi" : T === 1 ? "1" : "2\\pi"}`);
    const slope = Math.abs(vx) < 1e-9 ? (Math.abs(vy) < 1e-9 ? "undefined (the point stops)" : "vertical tangent") : fmt(vy / vx, 4);
    readout.innerHTML = `<div><span class="k">point</span> (${fmt(F.x(t), 3)}, ${fmt(F.y(t), 3)})${S.kind === 1 ? ` · r = ${fmt(F.r(t), 3)}` : ""}</div>` +
      `<div><span class="k">velocity</span> (${fmt(vx, 3)}, ${fmt(vy, 3)}) · speed ${fmt(speed, 4)}</div>` +
      `<div><span class="k">slope</span> dy/dx = ẏ/ẋ = ${slope}</div>` +
      `<div><span class="k">arc length so far</span> ∫ speed d${S.kind === 0 ? "t" : "θ"} = ${fmt(so, 4)} of ${fmt(total, 4)}${c.total ? ` (${c.total})` : ""}</div>` +
      `<div class="k">${S.kind === 0 && c.label === "Cycloid" ? "At t = 0 and 2π the point stops dead: the cusps of the cycloid." : c.bez ? "A cubic Bézier starts at P₀ heading towards P₁ and ends at P₃ arriving from P₂: v(0) = 3(P₁ − P₀)." : S.kind === 1 ? "Polar: x = r cos θ, y = r sin θ. The amber segment is r along the ray at angle θ." : "The velocity is tangent to the curve; its length is the speed."}</div>`;
    st.redraw();
  }
  sync();
});
