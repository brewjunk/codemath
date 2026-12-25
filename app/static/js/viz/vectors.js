/* Vectors: drag u and v; see sums, differences, scaling, dot products and projections. */
CM.register("vectors", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const MODES = [{ label: "u + v" }, { label: "u − v" }, { label: "c · u" }, { label: "Dot & projection" }];
  const S = { u: [3, 1], v: [1, 2.5], mode: 0, c: 1.5, snap: true };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the tips of u and v"));
  const modes = ui.chips(MODES, i => { S.mode = i; sync(); });
  const cS = ui.slider({ label: "c", min: -3, max: 3, step: 0.1, value: S.c, onInput: v => { S.c = v; sync(); } });
  const cBox = h("div", {}, cS.el);
  const formula = h("div", { style: "font-size:1.02rem;line-height:1.9" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Operation", modes.el, cBox),
    ...ui.section("Algebra", formula),
    ...ui.section("Options", ui.toggle("Snap to grid", true, v => { S.snap = v; })),
    readout)));

  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const scale = (k, a) => [k * a[0], k * a[1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]);

  let P = null;
  function arrow(ctx, from, to, color, width = 3, dash = []) {
    const x1 = P.sx(from[0]), y1 = P.sy(from[1]), x2 = P.sx(to[0]), y2 = P.sy(to[1]);
    const ang = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    const hd = Math.min(12, L * 0.4);
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(ang) * hd * 0.8, y2 - Math.sin(ang) * hd * 0.8); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hd * Math.cos(ang - 0.42), y2 - hd * Math.sin(ang - 0.42)); ctx.lineTo(x2 - hd * Math.cos(ang + 0.42), y2 - hd * Math.sin(ang + 0.42)); ctx.fill();
  }
  const label = (p, s, col, dx = 8, dy = -8) => P.text(s, p[0], p[1], col, { dx, dy, font: `italic bold 16px ${C.serif}` });

  function draw(ctx, w, hgt) {
    const span = 6.5, aspect = hgt / w;
    P = plot(ctx, w, hgt, { xr: [-span, span], yr: [-span * aspect, span * aspect] });
    P.grid();
    const O = [0, 0], { u, v } = S;
    if (S.mode === 0) {
      const s = add(u, v);
      arrow(ctx, u, s, C.green, 1.5, [5, 4]); arrow(ctx, v, s, C.red, 1.5, [5, 4]);
      arrow(ctx, O, s, C.purple, 3); label(s, "u + v", C.purple);
    } else if (S.mode === 1) {
      const d = sub(u, v);
      arrow(ctx, v, u, C.purple, 2.2, [6, 4]);
      arrow(ctx, O, d, C.purple, 3); label(d, "u − v", C.purple);
    } else if (S.mode === 2) {
      const cu = scale(S.c, u);
      ctx.globalAlpha = .35; P.line(-20 * u[0], -20 * u[1], 20 * u[0], 20 * u[1], C.ink3, 1, [3, 4]); ctx.globalAlpha = 1;
      arrow(ctx, O, cu, C.purple, 5); label(cu, `${fmt(S.c, 1)}u`, C.purple, 10, 18);
    } else {
      const k = dot(u, v) / dot(v, v), p = scale(k, v);
      ctx.globalAlpha = .35; P.line(-20 * v[0], -20 * v[1], 20 * v[0], 20 * v[1], C.ink3, 1, [3, 4]); ctx.globalAlpha = 1;
      P.line(u[0], u[1], p[0], p[1], C.ink3, 1.2, [4, 3]);
      arrow(ctx, O, p, C.amber, 5); label(p, "proj", C.amber, 8, 18);
      // angle arc
      const a1 = Math.atan2(-v[1], v[0]), a2 = Math.atan2(-u[1], u[0]);
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.4; ctx.beginPath();
      let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      ctx.arc(P.sx(0), P.sy(0), 26, a1, a1 + d, d < 0); ctx.stroke();
    }
    arrow(ctx, O, v, C.green, 3); label(v, "v", C.green);
    arrow(ctx, O, u, C.red, 3); label(u, "u", C.red);
    for (const [p, col] of [[u, C.red], [v, C.green]]) { ctx.beginPath(); ctx.arc(P.sx(p[0]), P.sy(p[1]), 7, 0, 7); ctx.globalAlpha = .2; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; }
  }
  const st = stage(stageEl, draw);
  const snap = x => S.snap ? Math.round(x * 2) / 2 : Math.round(x * 100) / 100;
  const handle = key => ({
    hit: (x, y) => P && Math.hypot(x - P.sx(S[key][0]), y - P.sy(S[key][1])) < 16,
    move: (x, y) => { S[key] = [snap(P.wx(x)), snap(P.wy(y))]; },
  });
  draggable(st.canvas, () => [handle("u"), handle("v")], () => sync());

  const vt = a => `\\begin{pmatrix}${fmt(a[0]).replace("−", "-")}\\\\${fmt(a[1]).replace("−", "-")}\\end{pmatrix}`;
  function sync() {
    cBox.hidden = S.mode !== 2;
    const { u, v } = S, d = dot(u, v), cos = d / (len(u) * len(v) || 1), ang = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
    const forms = [
      `${vt(u)} + ${vt(v)} = ${vt(add(u, v))}`,
      `${vt(u)} - ${vt(v)} = ${vt(sub(u, v))}`,
      `${fmt(S.c, 1).replace("−", "-")}${vt(u)} = ${vt(scale(S.c, u))}`,
      `\\mathbf u\\cdot\\mathbf v = (${fmt(u[0])})(${fmt(v[0])}) + (${fmt(u[1])})(${fmt(v[1])}) = ${fmt(d, 3)}`.replace(/−/g, "-"),
    ];
    tex(formula, forms[S.mode], true);
    readout.innerHTML =
      `<div><span class="k">|u|</span> = ${fmt(len(u), 3)}  <span class="k">|v|</span> = ${fmt(len(v), 3)}</div>` +
      `<div><span class="k">u · v</span> = ${fmt(d, 3)}</div>` +
      `<div><span class="k">angle</span> = ${fmt(ang, 1)}°${Math.abs(d) < 1e-9 ? " (perpendicular!)" : ""}</div>` +
      (S.mode === 3 ? `<div><span class="k">proj_v u</span> = (u·v / v·v) v = ${fmt(d / dot(v, v), 3)} v</div>` : "") +
      (S.mode === 2 ? `<div><span class="k">|cu|</span> = |c|·|u| = ${fmt(Math.abs(S.c) * len(u), 3)}</div>` : "");
    st.redraw();
  }
  sync();
});
