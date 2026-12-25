/* Orthogonality: project b onto a; or fit a least-squares line to draggable data points. */
CM.register("leastsq", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { mode: 0, a: [3, 1], b: [1.5, 2.5], pts: [[-3, -1.6], [-2, -0.4], [-1, -0.8], [0, 0.6], [1, 1.4], [2, 1], [3, 2.6]], guess: false, m: 0.3, c: 0 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, ""));
  const hint = stageEl.firstChild;
  const modeChips = ui.chips([{ label: "Projection" }, { label: "Least squares" }], i => { S.mode = i; sync(); });
  const guessT = ui.toggle("Try your own line", false, v => { S.guess = v; sync(); });
  const mS = ui.slider({ label: "m", min: -2, max: 2, step: 0.01, value: S.m, onInput: v => { S.m = v; sync(); } });
  const cS = ui.slider({ label: "c", min: -3, max: 3, step: 0.05, value: S.c, onInput: v => { S.c = v; sync(); } });
  const addBtn = h("button", { class: "btn small", type: "button", onclick: () => { S.pts.push([Math.round((Math.random() * 8 - 4) * 4) / 4, Math.round((Math.random() * 4 - 2) * 4) / 4]); sync(); } }, "+ Point");
  const rmBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { if (S.pts.length > 2) S.pts.pop(); sync(); } }, "− Point");
  const lsBox = h("div", { style: "display:grid;gap:.5rem" }, h("div", { style: "display:flex;gap:.4rem" }, addBtn, rmBtn), guessT, mS.el, cS.el);
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Data", lsBox), ...ui.section("Formula", formula), readout)));

  const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
  function fit() {
    const n = S.pts.length, sx = S.pts.reduce((a, p) => a + p[0], 0), sy = S.pts.reduce((a, p) => a + p[1], 0);
    const sxx = S.pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = S.pts.reduce((a, p) => a + p[0] * p[1], 0);
    const d = n * sxx - sx * sx; if (Math.abs(d) < 1e-9) return null;
    return { m: (n * sxy - sx * sy) / d, c: (sy * sxx - sx * sxy) / d, n, sx, sy, sxx, sxy };
  }
  const sse = (m, c) => S.pts.reduce((a, [x, y]) => a + (y - m * x - c) ** 2, 0);

  let P = null;
  function arrow(ctx, x0, y0, x, y, col, wd, label) {
    const X0 = P.sx(x0), Y0 = P.sy(y0), X = P.sx(x), Y = P.sy(y), a = Math.atan2(Y - Y0, X - X0);
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X, Y); ctx.stroke();
    if (Math.hypot(X - X0, Y - Y0) > 8) { ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 10 * Math.cos(a - .4), Y - 10 * Math.sin(a - .4)); ctx.lineTo(X - 10 * Math.cos(a + .4), Y - 10 * Math.sin(a + .4)); ctx.fill(); }
    if (label) { ctx.font = `italic 600 15px ${C.serif}`; ctx.fillText(label, X + 6, Y - 6); }
  }
  function draw(ctx, w, hgt) {
    P = plot(ctx, w, hgt, { xr: [-5, 5], yr: [-5 * hgt / w, 5 * hgt / w] });
    P.grid();
    if (S.mode === 0) {
      const t = dot(S.a, S.b) / dot(S.a, S.a), p = [t * S.a[0], t * S.a[1]];
      const L = 20 / Math.hypot(...S.a);
      P.line(-S.a[0] * L, -S.a[1] * L, S.a[0] * L, S.a[1] * L, C.ink3, 1, [4, 4]);
      // right-angle marker
      const u = [S.a[0] / Math.hypot(...S.a), S.a[1] / Math.hypot(...S.a)], r = [S.b[0] - p[0], S.b[1] - p[1]], rl = Math.hypot(...r);
      if (rl > 0.2) { const k = 0.25, n = [r[0] / rl, r[1] / rl]; ctx.strokeStyle = C.ink2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P.sx(p[0] - u[0] * k * Math.sign(t || 1)), P.sy(p[1] - u[1] * k * Math.sign(t || 1))); ctx.lineTo(P.sx(p[0] - u[0] * k * Math.sign(t || 1) + n[0] * k), P.sy(p[1] - u[1] * k * Math.sign(t || 1) + n[1] * k)); ctx.lineTo(P.sx(p[0] + n[0] * k), P.sy(p[1] + n[1] * k)); ctx.stroke(); }
      arrow(ctx, p[0], p[1], S.b[0], S.b[1], C.amber, 2, "");
      P.text("b − p", (p[0] + S.b[0]) / 2, (p[1] + S.b[1]) / 2, C.amber, { dx: 6 });
      arrow(ctx, 0, 0, p[0], p[1], C.green, 4, "p");
      arrow(ctx, 0, 0, S.a[0], S.a[1], C.blue, 2.5, "a");
      arrow(ctx, 0, 0, S.b[0], S.b[1], C.red, 2.5, "b");
      return;
    }
    const F = fit();
    if (F) {
      S.pts.forEach(([x, y]) => P.line(x, y, x, F.m * x + F.c, C.red, 1.5));
      P.curve(x => F.m * x + F.c, C.blue, 2.6);
    }
    if (S.guess) { P.curve(x => S.m * x + S.c, C.amber, 2, [6, 4]); S.pts.forEach(([x, y]) => P.line(x + 0.06, y, x + 0.06, S.m * x + S.c, C.amber, 1, [2, 2])); }
    S.pts.forEach(([x, y]) => P.dot(x, y, C.ink, 6));
  }
  const st = stage(stageEl, draw);
  const snap = v => Math.round(v * 4) / 4;
  draggable(st.canvas, () => {
    if (!P) return [];
    if (S.mode === 0) return ["a", "b"].map(k => ({ hit: (x, y) => Math.hypot(x - P.sx(S[k][0]), y - P.sy(S[k][1])) < 14, move: (x, y) => { const v = [snap(P.wx(x)), snap(P.wy(y))]; if (k === "a" && Math.hypot(...v) < 0.3) return; S[k] = v; } }));
    return S.pts.map((p, i) => ({ hit: (x, y) => Math.hypot(x - P.sx(p[0]), y - P.sy(p[1])) < 13, move: (x, y) => { S.pts[i] = [snap(P.wx(x)), snap(P.wy(y))]; } }));
  }, () => sync());

  function sync() {
    lsBox.hidden = lsBox.previousElementSibling.hidden = S.mode !== 1;
    mS.el.hidden = cS.el.hidden = !S.guess;
    hint.textContent = S.mode === 0 ? "Drag the tips of a and b" : "Drag the data points";
    const f = v => fmt(v, 3).replace("−", "-");
    if (S.mode === 0) {
      const ab = dot(S.a, S.b), aa = dot(S.a, S.a), t = ab / aa, p = [t * S.a[0], t * S.a[1]], r = [S.b[0] - p[0], S.b[1] - p[1]];
      tex(formula, `\\begin{aligned} p &= \\frac{a\\cdot b}{a\\cdot a}\\,a = \\frac{${f(ab)}}{${f(aa)}}\\,a \\\\ &= (${f(p[0])},\\ ${f(p[1])}) \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">residual</span> b − p = (${fmt(r[0], 3)}, ${fmt(r[1], 3)})  <span class="k">(b − p)·a</span> = ${fmt(dot(r, S.a), 6)}</div>` +
        `<div class="k">The residual is always perpendicular to a, and p is the closest point to b on the line through a.</div>` +
        (Math.abs(ab) < 0.01 ? `<div style="color:var(--v-green)">a · b = 0: orthogonal, so the projection is 0.</div>` : "");
    } else {
      const F = fit();
      if (!F) { readout.innerHTML = "<div>All points share one x-value, so no line fits uniquely.</div>"; st.redraw(); return; }
      tex(formula, `\\begin{aligned} A^{\\mathsf T}A\\hat{\\mathbf x} &= A^{\\mathsf T}\\mathbf y \\\\ \\begin{pmatrix}${f(F.sxx)} & ${f(F.sx)}\\\\ ${f(F.sx)} & ${F.n}\\end{pmatrix}\\begin{pmatrix}m\\\\c\\end{pmatrix} &= \\begin{pmatrix}${f(F.sxy)}\\\\${f(F.sy)}\\end{pmatrix} \\\\ y &= ${f(F.m)}x ${F.c >= 0 ? "+" : "-"} ${f(Math.abs(F.c))} \\end{aligned}`, true);
      const best = sse(F.m, F.c);
      readout.innerHTML = `<div><span class="k">best fit</span> y = ${fmt(F.m, 3)}x ${F.c >= 0 ? "+" : "−"} ${fmt(Math.abs(F.c), 3)}  <span class="k">SSE</span> ${fmt(best, 4)}</div>` +
        (S.guess ? `<div><span class="k">your line SSE</span> ${fmt(sse(S.m, S.c), 4)} ${sse(S.m, S.c) - best < 1e-3 ? "🎯 that's the minimum" : `(${fmt(sse(S.m, S.c) - best, 3)} worse)`}</div>` : "") +
        `<div class="k">Red: residuals. Least squares minimises the sum of their squares, which is projecting y onto the column space of A = [x 1].</div>`;
    }
    st.redraw();
  }
  sync();
});
