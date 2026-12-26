/* Symmetric matrices: the unit circle mapped to an ellipse whose axes are the eigenvectors, and the level sets of xᵀAx. */
CM.register("symmetric", root => {
  const { h, stage, draggable, fmt, colors, tex, ui } = CM;
  const C = colors();
  const PRE = [
    { label: "Positive definite", m: [2, 1, 2] }, { label: "Semidefinite", m: [1, 1, 1] },
    { label: "Indefinite", m: [1, 2, 1] }, { label: "Covariance", m: [3, 1.5, 1.2] },
  ];
  const S = { m: PRE[0].m.slice(), mode: 0, th: 0.6 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the point around the circle."));
  const modeC = ui.chips([{ label: "A maps the circle" }, { label: "Level sets of xᵀAx" }], i => { S.mode = i; sync(); });
  const preC = ui.chips(PRE.map(p => ({ label: p.label })), i => { S.m = PRE[i].m.slice(); sliders.forEach((s, k) => s.set(S.m[k])); sync(); });
  const mk = (lab, k) => ui.slider({ label: lab, min: -3, max: 3, step: 0.1, value: S.m[k], format: v => v.toFixed(1), onInput: v => { S.m[k] = v; sync(); } });
  const sliders = [mk("a", 0), mk("b", 1), mk("c", 2)];
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("View", modeC.el), ...ui.section("Examples", preC.el),
    ...ui.section("A = [[a, b], [b, c]]", ...sliders.map(s => s.el)), formula, readout)));

  const eig = () => {
    const [a, b, c] = S.m, m = (a + c) / 2, d = Math.hypot((a - c) / 2, b), l1 = m + d, l2 = m - d;
    const v = Math.abs(b) > 1e-12 ? [b, l1 - a] : (a >= c ? [1, 0] : [0, 1]), n = Math.hypot(...v);
    const q1 = [v[0] / n, v[1] / n], q2 = [-q1[1], q1[0]];
    return { l1, l2, q1, q2 };
  };
  const mul = ([x, y]) => [S.m[0] * x + S.m[1] * y, S.m[1] * x + S.m[2] * y];

  let G = null;
  function draw(ctx, w, hgt) {
    const E = eig(), R = Math.max(2.2, Math.abs(E.l1) * 1.15, Math.abs(E.l2) * 1.15), sc = Math.min(w, hgt) / (2 * R), cx = w / 2, cy = hgt / 2;
    G = { sx: x => cx + x * sc, sy: y => cy - y * sc, wx: X => (X - cx) / sc, wy: Y => (cy - Y) / sc, sc };
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let k = -Math.ceil(R); k <= Math.ceil(R); k++) { ctx.beginPath(); ctx.moveTo(G.sx(k), 0); ctx.lineTo(G.sx(k), hgt); ctx.moveTo(0, G.sy(k)); ctx.lineTo(w, G.sy(k)); ctx.stroke(); }
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, hgt); ctx.stroke();
    const path = (fn, col, wd, dash = []) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash); ctx.beginPath(); for (let k = 0; k <= 240; k++) { const [x, y] = fn(2 * Math.PI * k / 240); k ? ctx.lineTo(G.sx(x), G.sy(y)) : ctx.moveTo(G.sx(x), G.sy(y)); } ctx.stroke(); ctx.setLineDash([]); };
    const arrow = ([x, y], col, wd = 2.5) => {
      const X = G.sx(x), Y = G.sy(y), a = Math.atan2(Y - cy, X - cx); if (Math.hypot(X - cx, Y - cy) < 4) return;
      ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X, Y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 10 * Math.cos(a - .4), Y - 10 * Math.sin(a - .4)); ctx.lineTo(X - 10 * Math.cos(a + .4), Y - 10 * Math.sin(a + .4)); ctx.fill();
    };
    // eigen-axes
    [[E.q1, E.l1], [E.q2, E.l2]].forEach(([q, l]) => {
      ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.setLineDash([5, 5]); ctx.beginPath();
      ctx.moveTo(G.sx(-q[0] * R * 2), G.sy(-q[1] * R * 2)); ctx.lineTo(G.sx(q[0] * R * 2), G.sy(q[1] * R * 2)); ctx.stroke(); ctx.setLineDash([]);
    });
    const x = [Math.cos(S.th), Math.sin(S.th)];
    if (S.mode === 0) {
      path(t => [Math.cos(t), Math.sin(t)], C.ink3, 1.5, [4, 4]);
      path(t => mul([Math.cos(t), Math.sin(t)]), C.blue, 2.5);
      arrow([E.q1[0] * E.l1, E.q1[1] * E.l1], C.green, 3); arrow([E.q2[0] * E.l2, E.q2[1] * E.l2], E.l2 < 0 ? C.red : C.green, 3);
      arrow(mul(x), C.amber); arrow(x, C.ink, 2);
      ctx.beginPath(); ctx.arc(G.sx(x[0]), G.sy(x[1]), 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
      ctx.fillText("dashed: unit circle · blue: its image under A · green/red: λᵢqᵢ · amber: Ax", 10, 18);
    } else {
      // level sets q(x) = k by sign changes on a grid
      const q = (u, v) => S.m[0] * u * u + 2 * S.m[1] * u * v + S.m[2] * v * v;
      const levels = [-4, -2, -1, 1, 2, 4];
      for (let Y = 0; Y < hgt; Y += 2) for (let X = 0; X < w; X += 2) {
        const v0 = q(G.wx(X), G.wy(Y)), v1 = q(G.wx(X + 2), G.wy(Y)), v2 = q(G.wx(X), G.wy(Y + 2));
        for (const k of levels) if ((v0 - k) * (v1 - k) < 0 || (v0 - k) * (v2 - k) < 0) { ctx.fillStyle = k === 1 ? C.blue : k > 0 ? C.fillBlue : C.fillRed; ctx.fillRect(X, Y, k === 1 ? 2.4 : 1.8, k === 1 ? 2.4 : 1.8); }
      }
      const qv = q(...x);
      arrow(x, C.ink, 2);
      ctx.beginPath(); ctx.arc(G.sx(x[0]), G.sy(x[1]), 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = qv > 1e-9 ? C.green : qv < -1e-9 ? C.red : C.ink3; ctx.lineWidth = 2.5; ctx.stroke();
      path(t => [Math.cos(t), Math.sin(t)], C.ink3, 1, [4, 4]);
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
      ctx.fillText("blue: xᵀAx = 1 · faint blue: = 2, 4 · faint red: = −1, −2, −4", 10, 18);
    }
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => G ? [{ hit: (X, Y) => Math.hypot(X - G.sx(Math.cos(S.th)), Y - G.sy(Math.sin(S.th))) < 16,
    move: (X, Y) => { S.th = Math.atan2(G.wy(Y), G.wx(X)); } }] : [], () => sync());

  function sync() {
    const E = eig(), [a, b, c] = S.m, f = v => fmt(v, 3).replace("−", "-"), x = [Math.cos(S.th), Math.sin(S.th)], Ax = mul(x);
    const qv = x[0] * Ax[0] + x[1] * Ax[1], eps = 1e-9;
    const kind = E.l2 > eps ? "positive definite" : E.l2 > -eps ? (E.l1 > eps ? "positive semidefinite (singular)" : "zero") :
      E.l1 < -eps ? "negative definite" : E.l1 < eps ? "negative semidefinite (singular)" : "indefinite";
    tex(formula, `\\begin{aligned} A &= \\begin{pmatrix} ${f(a)} & ${f(b)} \\\\ ${f(b)} & ${f(c)} \\end{pmatrix} = Q\\Lambda Q^{\\mathsf T} \\\\ \\lambda &= ${f(E.l1)},\\ ${f(E.l2)} \\\\ \\mathbf q_1 &= (${f(E.q1[0])},\\ ${f(E.q1[1])}) \\end{aligned}`, true);
    readout.innerHTML = `<div><span class="k">A is</span> ${kind}</div>` +
      `<div><span class="k">x</span> (${fmt(x[0], 3)}, ${fmt(x[1], 3)}) · <span class="k">xᵀAx</span> ${fmt(qv, 3)}</div>` +
      `<div><span class="k">tests</span> a = ${fmt(a, 2)}${a > eps ? " > 0" : " ≤ 0"} · det = ${fmt(a * c - b * b, 3)}${a * c - b * b > eps ? " > 0" : " ≤ 0"}</div>` +
      `<div class="k">${S.mode === 0 ? "The eigenvectors are perpendicular, and the circle's image is an ellipse with axes λ₁q₁ and λ₂q₂. A negative λ flips that axis." :
        "Positive definite: the level sets are ellipses and xᵀAx > 0 off the origin. Indefinite: hyperbolas, and xᵀAx changes sign."}</div>`;
    st.redraw();
  }
  sync();
});
