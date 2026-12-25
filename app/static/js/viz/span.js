/* Span & independence: drag u and v; see every combination a·u + b·v, and solve for a target w. */
CM.register("span", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { u: [2, 0.5], v: [0.5, 1.5], w: [3, 3], a: 1, b: 1, lattice: true, third: false };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the tips of u, v and w"));
  const aS = ui.slider({ label: "a", min: -3, max: 3, step: 0.1, value: S.a, onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: -3, max: 3, step: 0.1, value: S.b, onInput: v => { S.b = v; sync(); } });
  const presets = ui.chips([{ label: "Independent" }, { label: "Dependent" }, { label: "Standard basis" }], i => {
    S.u = [[2, 0.5], [1, 2], [1, 0]][i]; S.v = [[0.5, 1.5], [-0.5, -1], [0, 1]][i]; sync();
  });
  const solveBtn = h("button", { class: "btn small primary", type: "button", onclick: () => { const s = solve(); if (s) { S.a = round(s[0]); S.b = round(s[1]); aS.set(S.a); bS.set(S.b); sync(); } } }, "Solve for w");
  const latT = ui.toggle("Show integer combinations", true, v => { S.lattice = v; sync(); });
  const formula = h("div", { style: "font-size:1rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Vectors", presets.el, latT), ...ui.section("Combination", aS.el, bS.el, solveBtn),
    ...ui.section("Equation", formula), readout)));

  const round = x => Math.round(x * 100) / 100;
  const det = () => S.u[0] * S.v[1] - S.u[1] * S.v[0];
  function solve() { const d = det(); if (Math.abs(d) < 1e-9) return null; return [(S.w[0] * S.v[1] - S.w[1] * S.v[0]) / d, (S.u[0] * S.w[1] - S.u[1] * S.w[0]) / d]; }

  let P = null;
  function arrow(ctx, x, y, col, wd, label) {
    const X0 = P.sx(0), Y0 = P.sy(0), X = P.sx(x), Y = P.sy(y), a = Math.atan2(Y - Y0, X - X0);
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X, Y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 11 * Math.cos(a - .4), Y - 11 * Math.sin(a - .4)); ctx.lineTo(X - 11 * Math.cos(a + .4), Y - 11 * Math.sin(a + .4)); ctx.fill();
    if (label) { ctx.font = `italic 600 15px ${C.serif}`; ctx.fillText(label, X + 6, Y - 6); }
  }
  function draw(ctx, w, hgt) {
    P = plot(ctx, w, hgt, { xr: [-5, 5], yr: [-5 * hgt / w, 5 * hgt / w] });
    const dep = Math.abs(det()) < 0.05;
    // span
    if (dep) {
      const d = Math.hypot(...S.u) > 1e-6 ? S.u : S.v, L = 20 / (Math.hypot(...d) || 1);
      ctx.globalAlpha = .25; P.line(-d[0] * L, -d[1] * L, d[0] * L, d[1] * L, C.blue, 10); ctx.globalAlpha = 1;
    } else { ctx.fillStyle = C.fillBlue; ctx.globalAlpha = .35; ctx.fillRect(0, 0, w, hgt); ctx.globalAlpha = 1; }
    P.grid();
    // the skewed grid of combinations
    ctx.globalAlpha = .45;
    for (let k = -8; k <= 8; k++) {
      P.line(k * S.v[0] - 12 * S.u[0], k * S.v[1] - 12 * S.u[1], k * S.v[0] + 12 * S.u[0], k * S.v[1] + 12 * S.u[1], C.blue, .8);
      P.line(k * S.u[0] - 12 * S.v[0], k * S.u[1] - 12 * S.v[1], k * S.u[0] + 12 * S.v[0], k * S.u[1] + 12 * S.v[1], C.blue, .8);
    }
    ctx.globalAlpha = 1;
    if (S.lattice && !dep) for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = i * S.u[0] + j * S.v[0], y = i * S.u[1] + j * S.v[1]; if (Math.abs(x) < 6 && Math.abs(y) < 6) P.dot(x, y, C.ink3, 2.2); }
    // a u + b v, drawn tip-to-tail
    const au = [S.a * S.u[0], S.a * S.u[1]], c = [au[0] + S.b * S.v[0], au[1] + S.b * S.v[1]];
    P.line(0, 0, au[0], au[1], C.red, 2, [5, 4]); P.line(au[0], au[1], c[0], c[1], C.green, 2, [5, 4]);
    P.dot(c[0], c[1], C.ink, 5.5);
    P.text("a·u + b·v", c[0], c[1], C.ink, { dx: 8, dy: 16, font: `italic 12px ${C.serif}` });
    // target w
    ctx.setLineDash([3, 3]); arrow(ctx, S.w[0], S.w[1], C.purple, 2, "w"); ctx.setLineDash([]);
    arrow(ctx, S.u[0], S.u[1], C.red, 3, "u"); arrow(ctx, S.v[0], S.v[1], C.green, 3, "v");
  }
  const st = stage(stageEl, draw);
  const grab = key => ({ hit: (x, y) => Math.hypot(x - P.sx(S[key][0]), y - P.sy(S[key][1])) < 14, move: (x, y) => { S[key] = [Math.round(P.wx(x) * 4) / 4, Math.round(P.wy(y) * 4) / 4]; } });
  draggable(st.canvas, () => P ? [grab("u"), grab("v"), grab("w")] : [], () => sync());

  function sync() {
    const d = det(), dep = Math.abs(d) < 0.05, s = solve(), f = v => fmt(v, 3).replace("−", "-");
    const c = [S.a * S.u[0] + S.b * S.v[0], S.a * S.u[1] + S.b * S.v[1]];
    tex(formula, `${f(S.a)}\\begin{pmatrix}${f(S.u[0])}\\\\${f(S.u[1])}\\end{pmatrix} + ${f(S.b)}\\begin{pmatrix}${f(S.v[0])}\\\\${f(S.v[1])}\\end{pmatrix} = \\begin{pmatrix}${f(c[0])}\\\\${f(c[1])}\\end{pmatrix}`, true);
    const hit = Math.hypot(c[0] - S.w[0], c[1] - S.w[1]) < 0.06;
    const inLine = dep && Math.abs(S.w[0] * (S.u[1] || S.v[1]) - S.w[1] * (S.u[0] || S.v[0])) < 0.05;
    readout.innerHTML = (dep
      ? `<div><b>Dependent.</b> det[u v] = ${fmt(d, 3)}: one vector is a multiple of the other, so the span is only a <b>line</b> (dimension 1).</div>` +
        `<div class="k">w ${inLine ? "lies on that line, so it is reachable (in infinitely many ways)" : "is off the line, so no combination reaches it"}.</div>`
      : `<div><b>Independent.</b> det[u v] = ${fmt(d, 3)} ≠ 0, so u and v span the whole plane ℝ² and form a <b>basis</b>.</div>` +
        `<div><span class="k">w =</span> ${fmt(s[0], 3)}·u + ${fmt(s[1], 3)}·v <span class="k">(unique coordinates of w in this basis)</span></div>`) +
      (hit ? `<div style="color:var(--v-green)">✓ a·u + b·v hits w exactly.</div>` : "");
    st.redraw();
  }
  sync();
});
