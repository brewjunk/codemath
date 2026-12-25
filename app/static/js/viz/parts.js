/* Integration by parts, geometrically: ∫u dv + ∫v du = [uv], the difference of two rectangles. */
CM.register("parts", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  // Each example is a curve t ↦ (u(t), v(t)) with u, v increasing on the allowed t-range.
  const EX = [
    { name: "\\int x e^x\\,dx", u: t => t, v: Math.exp, du: "dx", dv: "e^x\\,dx", us: "x", vs: "e^x", t: [0.2, 1.4], tr: [0, 2],
      result: "x e^x - e^x + C", F: t => t * Math.exp(t) - Math.exp(t) },
    { name: "\\int x\\cos x\\,dx", u: t => t, v: Math.sin, du: "dx", dv: "\\cos x\\,dx", us: "x", vs: "\\sin x", t: [0.15, 1.4], tr: [0, Math.PI / 2],
      result: "x\\sin x + \\cos x + C", F: t => t * Math.sin(t) + Math.cos(t) },
    { name: "\\int \\ln x\\,dx", u: Math.log, v: t => t, du: "\\tfrac1x dx", dv: "dx", us: "\\ln x", vs: "x", t: [1.3, 3.6], tr: [1, 4.5],
      result: "x\\ln x - x + C", F: t => t * Math.log(t) - t },
  ];
  const S = { i: 0, t0: EX[0].t[0], t1: EX[0].t[1] };
  const E = () => EX[S.i];

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag either end of the curve"));
  const title = h("div", { style: "font-size:1.1rem" });
  const setup = h("div", { style: "font-size:1rem" });
  const chips = ui.chips(EX.map(e => ({ tex: e.name })), i => { S.i = i; [S.t0, S.t1] = EX[i].t; sync(); });
  const identity = h("div", { style: "font-size:1rem" });
  const readout = h("div", { class: "viz-readout" });
  const answer = h("div", { style: "font-size:1rem" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Integral", chips.el, title),
    ...ui.section("Choose u and dv", setup),
    ...ui.section("The identity", identity),
    readout,
    ...ui.section("Result", answer))));

  let P = null;
  function draw(ctx, w, hgt) {
    const e = E(), [ta, tb] = e.tr;
    const umax = e.u(tb), vmax = e.v(tb);
    const span = Math.max(umax, vmax) * 1.12;
    const aspect = w / hgt;
    P = plot(ctx, w, hgt, { xr: [-span * 0.08 * aspect, span * aspect * 0.92], yr: [-span * 0.08, span * 0.92], pad: 0 });
    P.grid();
    const pts = [];
    for (let k = 0; k <= 160; k++) { const t = S.t0 + (S.t1 - S.t0) * k / 160; pts.push([e.u(t), e.v(t)]); }
    const [u0, v0] = pts[0], [u1, v1] = pts[pts.length - 1];
    // ∫ v du: under the curve, down to the u-axis
    ctx.beginPath(); ctx.moveTo(P.sx(u0), P.sy(0)); pts.forEach(([u, v]) => ctx.lineTo(P.sx(u), P.sy(v))); ctx.lineTo(P.sx(u1), P.sy(0)); ctx.closePath();
    ctx.fillStyle = C.fillAmber; ctx.fill();
    // ∫ u dv: left of the curve, across to the v-axis
    ctx.beginPath(); ctx.moveTo(P.sx(0), P.sy(v0)); pts.forEach(([u, v]) => ctx.lineTo(P.sx(u), P.sy(v))); ctx.lineTo(P.sx(0), P.sy(v1)); ctx.closePath();
    ctx.fillStyle = C.fillBlue; ctx.fill();
    // Rectangles u1·v1 and u0·v0
    ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
    ctx.strokeStyle = C.ink; ctx.strokeRect(P.sx(0), P.sy(v1), P.sx(u1) - P.sx(0), P.sy(0) - P.sy(v1));
    ctx.strokeStyle = C.ink3; ctx.strokeRect(P.sx(0), P.sy(v0), P.sx(u0) - P.sx(0), P.sy(0) - P.sy(v0));
    ctx.setLineDash([]);
    // Full curve faintly, active part boldly
    ctx.globalAlpha = .35;
    ctx.beginPath();
    for (let k = 0; k <= 200; k++) { const t = ta + (tb - ta) * k / 200; const X = P.sx(e.u(t)), Y = P.sy(e.v(t)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.beginPath(); pts.forEach(([u, v], k) => k ? ctx.lineTo(P.sx(u), P.sy(v)) : ctx.moveTo(P.sx(u), P.sy(v)));
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.stroke();
    P.dot(u0, v0, C.ink, 6, true); P.dot(u1, v1, C.ink, 6, true);
    // Labels
    P.text("∫ u dv", u0 * 0.35 + u1 * 0.1, (v0 + v1) / 2, C.blue, { font: `italic 16px ${C.serif}` });
    P.text("∫ v du", (u0 + u1) / 2, Math.min(v0, v1) * 0.45, C.amber, { font: `italic 16px ${C.serif}`, align: "center" });
    P.text("u", P.wx(w) , 0, C.ink3, { dx: -14, dy: -6 });
    P.text("v", 0, P.wy(0), C.ink3, { dx: 6, dy: 16 });
  }
  const st = stage(stageEl, draw);

  const nearestT = (px, py) => {
    const e = E(), [ta, tb] = e.tr; let best = ta, bd = Infinity;
    for (let k = 0; k <= 300; k++) {
      const t = ta + (tb - ta) * k / 300, d = Math.hypot(P.sx(e.u(t)) - px, P.sy(e.v(t)) - py);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  };
  const near = (t, x, y) => Math.hypot(P.sx(E().u(t)) - x, P.sy(E().v(t)) - y) < 16;
  draggable(st.canvas, () => P ? [
    { hit: (x, y) => near(S.t0, x, y), move: (x, y) => { S.t0 = Math.min(nearestT(x, y), S.t1 - 0.05); } },
    { hit: (x, y) => near(S.t1, x, y), move: (x, y) => { S.t1 = Math.max(nearestT(x, y), S.t0 + 0.05); } },
  ] : [], () => sync());

  // Numerical areas (trapezoid in the parameter t)
  function areas() {
    const e = E(), n = 600; let udv = 0, vdu = 0;
    for (let k = 0; k < n; k++) {
      const ta = S.t0 + (S.t1 - S.t0) * k / n, tb = S.t0 + (S.t1 - S.t0) * (k + 1) / n;
      const ua = e.u(ta), ub = e.u(tb), va = e.v(ta), vb = e.v(tb);
      udv += (ua + ub) / 2 * (vb - va); vdu += (va + vb) / 2 * (ub - ua);
    }
    return { udv, vdu };
  }

  function sync() {
    const e = E(), { udv, vdu } = areas();
    const u0 = e.u(S.t0), v0 = e.v(S.t0), u1 = e.u(S.t1), v1 = e.v(S.t1);
    tex(title, `${e.name.replace("\\int", `\\int_{${fmt(S.t0).replace("−", "-")}}^{${fmt(S.t1).replace("−", "-")}}`)}`);
    tex(setup, `u = ${e.us},\\; dv = ${e.dv} \\;\\Rightarrow\\; du = ${e.du},\\; v = ${e.vs}`);
    tex(identity, `\\textcolor{${C.blue}}{\\int u\\,dv} = \\big[uv\\big] - \\textcolor{${C.amber}}{\\int v\\,du}`);
    tex(answer, e.result);
    readout.innerHTML =
      `<div style="color:var(--v-blue)"><span class="k">∫ u dv</span> = ${fmt(udv, 4)}</div>` +
      `<div style="color:var(--v-amber)"><span class="k">∫ v du</span> = ${fmt(vdu, 4)}</div>` +
      `<div><span class="k">u₁v₁ − u₀v₀</span> = ${fmt(u1 * v1 - u0 * v0, 4)}</div>` +
      `<div><span class="k">sum of areas</span> = ${fmt(udv + vdu, 4)} ✓</div>` +
      `<div><span class="k">F(b) − F(a)</span> = ${fmt(e.F(S.t1) - e.F(S.t0), 4)}</div>`;
    st.redraw();
  }
  sync();
});
