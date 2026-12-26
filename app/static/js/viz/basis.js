/* Change of basis: one linear map seen in the standard basis and in a draggable custom basis, [T]_B = P⁻¹AP. */
CM.register("basis", root => {
  const { h, stage, draggable, fmt, colors, tex, ui } = CM;
  const C = colors();
  const MAPS = [
    { label: "Stretch [[2,1],[1,2]]", A: [[2, 1], [1, 2]] },
    { label: "Shear", A: [[1, 1], [0, 1]] },
    { label: "Rotate 90°", A: [[0, -1], [1, 0]] },
    { label: "Reflect in y = x", A: [[0, 1], [1, 0]] },
    { label: "Project onto x-axis", A: [[1, 0], [0, 0]] },
    { label: "[[3,1],[0,2]]", A: [[3, 1], [0, 2]] },
  ];
  const S = { m: 0, b1: [1, 0.5], b2: [-0.5, 1], v: [1.5, 1] };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag b₁, b₂ (amber) and v (black)."));
  const mapC = ui.chips(MAPS.map(m => ({ label: m.label })), i => { S.m = i; sync(); });
  const eigB = h("button", { class: "btn small primary", type: "button", onclick: () => { const e = eigenbasis(); if (e) { S.b1 = e[0]; S.b2 = e[1]; } sync(); } }, "Use an eigenbasis");
  const stdB = h("button", { class: "btn small", type: "button", onclick: () => { S.b1 = [1, 0]; S.b2 = [0, 1]; sync(); } }, "Standard basis");
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("The map T", mapC.el), h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, eigB, stdB), formula, readout)));

  const A = () => MAPS[S.m].A;
  const app = (M, [x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
  const P = () => [[S.b1[0], S.b2[0]], [S.b1[1], S.b2[1]]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const mm = (X, Y) => [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]], [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]]];
  function eigenbasis() {
    const M = A(), tr = M[0][0] + M[1][1], dt = det2(M), disc = tr * tr / 4 - dt;
    if (disc < -1e-12) return null;                      // complex eigenvalues: no real eigenbasis
    const r = Math.sqrt(Math.max(0, disc)), ls = [tr / 2 + r, tr / 2 - r];
    const vec = l => { const a = M[0][0] - l, b = M[0][1], c = M[1][0], d = M[1][1] - l;
      let v = Math.hypot(a, b) > 1e-9 ? [-b, a] : Math.hypot(c, d) > 1e-9 ? [-d, c] : [1, 0];
      const n = Math.max(Math.abs(v[0]), Math.abs(v[1])), sg = (Math.abs(v[0]) > 1e-9 ? v[0] : v[1]) < 0 ? -1 : 1;   // largest component 1, pointing right (or up)
      return [sg * v[0] / n, sg * v[1] / n]; };
    const v1 = vec(ls[0]), v2 = vec(ls[1]);
    if (Math.abs(v1[0] * v2[1] - v1[1] * v2[0]) < 1e-6) return null;   // defective (e.g. a shear): no eigenbasis
    return [v1, v2];
  }

  let G = null;
  function draw(ctx, w, hgt) {
    const R = 4, sc = Math.min(w, hgt) / (2 * R), cx = w / 2, cy = hgt / 2;
    G = { sx: x => cx + x * sc, sy: y => cy - y * sc, wx: X => (X - cx) / sc, wy: Y => (cy - Y) / sc };
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let k = -R; k <= R; k++) { ctx.beginPath(); ctx.moveTo(G.sx(k), 0); ctx.lineTo(G.sx(k), hgt); ctx.moveTo(0, G.sy(k)); ctx.lineTo(w, G.sy(k)); ctx.stroke(); }
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, hgt); ctx.stroke();
    // custom grid
    const ok = Math.abs(det2(P())) > 1e-3;
    if (ok) {
      ctx.strokeStyle = "rgba(176, 112, 0, 0.35)"; ctx.lineWidth = 1;
      for (let k = -8; k <= 8; k++) {
        const ln = (p, d) => { ctx.beginPath(); ctx.moveTo(G.sx(p[0] - 20 * d[0]), G.sy(p[1] - 20 * d[1])); ctx.lineTo(G.sx(p[0] + 20 * d[0]), G.sy(p[1] + 20 * d[1])); ctx.stroke(); };
        ln([k * S.b1[0], k * S.b1[1]], S.b2); ln([k * S.b2[0], k * S.b2[1]], S.b1);
      }
    }
    const arrow = ([x, y], col, wd, from = [0, 0]) => {
      const X1 = G.sx(from[0]), Y1 = G.sy(from[1]), X2 = G.sx(x), Y2 = G.sy(y), a = Math.atan2(Y2 - Y1, X2 - X1); if (Math.hypot(X2 - X1, Y2 - Y1) < 4) return;
      ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X2, Y2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X2, Y2); ctx.lineTo(X2 - 11 * Math.cos(a - .4), Y2 - 11 * Math.sin(a - .4)); ctx.lineTo(X2 - 11 * Math.cos(a + .4), Y2 - 11 * Math.sin(a + .4)); ctx.fill();
    };
    // images of the basis vectors under T, faint
    arrow(app(A(), S.b1), "rgba(176,112,0,0.55)", 2); arrow(app(A(), S.b2), "rgba(176,112,0,0.55)", 2);
    arrow(S.b1, C.amber, 3.5); arrow(S.b2, C.amber, 3.5);
    // v as a combination of b1, b2
    if (ok) {
      const c = app(inv2(P()), S.v), p1 = [c[0] * S.b1[0], c[0] * S.b1[1]];
      ctx.setLineDash([4, 4]); ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(G.sx(0), G.sy(0)); ctx.lineTo(G.sx(p1[0]), G.sy(p1[1])); ctx.lineTo(G.sx(S.v[0]), G.sy(S.v[1])); ctx.stroke(); ctx.setLineDash([]);
    }
    arrow(app(A(), S.v), C.blue, 3); arrow(S.v, C.ink, 3);
    [[S.b1, C.amber, "b₁"], [S.b2, C.amber, "b₂"], [S.v, C.ink, "v"]].forEach(([p, col, lab]) => {
      ctx.beginPath(); ctx.arc(G.sx(p[0]), G.sy(p[1]), 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = col; ctx.font = `italic 15px ${C.serif}`; ctx.fillText(lab, G.sx(p[0]) + 10, G.sy(p[1]) - 8);
    });
    const Tv = app(A(), S.v); ctx.fillStyle = C.blue; ctx.font = `italic 15px ${C.serif}`; ctx.fillText("T(v)", G.sx(Tv[0]) + 10, G.sy(Tv[1]) + 16);
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("amber grid: the basis b₁, b₂ · faint amber: T(b₁), T(b₂)", 10, 18);
  }
  const st = stage(stageEl, draw);
  const snap = v => Math.round(v * 4) / 4;
  draggable(st.canvas, () => G ? [S.v, S.b1, S.b2].map(p => ({ hit: (x, y) => Math.hypot(x - G.sx(p[0]), y - G.sy(p[1])) < 16, move: (x, y) => { p[0] = snap(G.wx(x)); p[1] = snap(G.wy(y)); } })) : [], () => sync());

  function sync() {
    const M = A(), Pm = P(), f = v => fmt(v, 3).replace("−", "-"), mt = X => `\\begin{pmatrix} ${f(X[0][0])} & ${f(X[0][1])} \\\\ ${f(X[1][0])} & ${f(X[1][1])} \\end{pmatrix}`;
    const ok = Math.abs(det2(Pm)) > 1e-3;
    eigB.disabled = !eigenbasis();
    if (!ok) {
      tex(formula, `P = ${mt(Pm)},\\ \\det P = 0`, true);
      readout.innerHTML = `<div style="color:var(--v-red)">b₁ and b₂ are parallel, so they aren't a basis: P has no inverse.</div>`;
      st.redraw(); return;
    }
    const Pi = inv2(Pm), TB = mm(Pi, mm(M, Pm)), c = app(Pi, S.v), Tc = app(TB, c), Tv = app(M, S.v);
    const diag = Math.abs(TB[0][1]) < 1e-9 && Math.abs(TB[1][0]) < 1e-9;
    tex(formula, `\\begin{aligned} [T]_{\\mathcal E} &= ${mt(M)} \\\\ P &= ${mt(Pm)} \\\\ [T]_{\\mathcal B} = P^{-1}AP &= ${mt(TB)} \\end{aligned}`, true);
    readout.innerHTML = `<div><span class="k">v</span> = (${fmt(S.v[0], 3)}, ${fmt(S.v[1], 3)}) in the standard basis · [v]_B = (${fmt(c[0], 3)}, ${fmt(c[1], 3)})</div>` +
      `<div><span class="k">T(v)</span> = (${fmt(Tv[0], 3)}, ${fmt(Tv[1], 3)}) · [T]_B[v]_B = (${fmt(Tc[0], 3)}, ${fmt(Tc[1], 3)}) = [T(v)]_B</div>` +
      (diag ? `<div style="color:var(--v-green)"><b>Diagonal</b>: in this basis T just scales each axis, by ${fmt(TB[0][0], 3)} and ${fmt(TB[1][1], 3)}. That's diagonalisation.</div>`
        : `<div class="k">${eigenbasis() ? "Press \"Use an eigenbasis\" to make [T]_B diagonal." : "This map has no basis of real eigenvectors, so no basis makes it diagonal."}</div>`);
    st.redraw();
  }
  sync();
});
