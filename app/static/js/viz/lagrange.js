/* Lagrange multipliers: slide a point along the constraint g = 0 and watch ∇f and ∇g line up at the optima. */
CM.register("lagrange", root => {
  const { h, stage, draggable, fmt, colors, tex, ui } = CM;
  const C = colors();
  const circle = r => ({ kind: "circle", r, P: t => [r * Math.cos(t), r * Math.sin(t)], T: [0, 2 * Math.PI], gtex: `x^2 + y^2 = ${+(r * r).toFixed(2)}`, g: (x, y) => [2 * x, 2 * y],
    proj: (x, y) => { const a = Math.atan2(y, x); return a < 0 ? a + 2 * Math.PI : a; } });
  const line = c => ({ kind: "line", P: t => [t, c - t], T: [-1, c + 1], gtex: `x + y = ${c}`, g: () => [1, 1], proj: (x, y) => (x - y + c) / 2 });
  const PRE = [
    { tex: "xy", f: (x, y) => x * y, gf: (x, y) => [y, x], con: line(4), r: 5, cx: 2, cy: 2, t0: 0.4 },
    { tex: "x + y", f: (x, y) => x + y, gf: () => [1, 1], con: circle(Math.SQRT2), r: 2.4, cx: 0, cy: 0, t0: 2.2 },
    { tex: "x^2 + 2y^2", f: (x, y) => x * x + 2 * y * y, gf: (x, y) => [2 * x, 4 * y], con: circle(1), r: 1.8, cx: 0, cy: 0, t0: 0.6 },
    { tex: "x^2 y", f: (x, y) => x * x * y, gf: (x, y) => [2 * x * y, x * x], con: circle(Math.sqrt(3)), r: 2.6, cx: 0, cy: 0, t0: 0.3 },
  ];
  const S = { i: 0, t: PRE[0].t0 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the point along the amber constraint."));
  const chips = ui.chips(PRE.map(p => ({ tex: `${p.tex}\\ \\text{on}\\ ${p.con.gtex}` })), i => { S.i = i; S.t = PRE[i].t0; cache = null; build(); sync(); });
  const tS = ui.slider({ label: "t", min: 0, max: 1, step: 0.001, value: 0, format: v => v.toFixed(2), onInput: v => { const T = PRE[S.i].con.T; S.t = T[0] + v * (T[1] - T[0]); sync(); } });
  const jumps = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" });
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Problem", chips.el), ...ui.section("Position on the constraint", tS.el), ...ui.section("Critical points", jumps), formula, readout)));

  // critical points of f along the constraint, by sampling and refining
  let crit = [];
  function build() {
    const p = PRE[S.i], [a, b] = p.con.T, N = 2000, F = t => p.f(...p.con.P(t)), vals = [];
    for (let k = 0; k <= N; k++) vals.push(F(a + (b - a) * k / N));
    crit = [];
    const closed = p.con.kind === "circle";
    for (let k = closed ? 0 : 1; k < (closed ? N : N); k++) {
      const prev = vals[(k - 1 + N) % N], cur = vals[k], next = vals[(k + 1) % N];
      if ((cur >= prev && cur > next) || (cur <= prev && cur < next)) {
        let lo = a + (b - a) * (k - 1) / N, hi = a + (b - a) * (k + 1) / N;
        const isMax = cur >= prev;
        for (let it = 0; it < 60; it++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if ((F(m1) < F(m2)) === isMax) lo = m1; else hi = m2; }
        crit.push({ t: (lo + hi) / 2, max: isMax });
      }
    }
    jumps.replaceChildren(...crit.map(c => {
      const [x, y] = p.con.P(c.t);
      return h("button", { class: "btn small", type: "button", onclick: () => { S.t = c.t; sync(); } }, `${c.max ? "max" : "min"} at (${fmt(x, 2)}, ${fmt(y, 2)})`);
    }));
  }

  let G = null, cache = null;
  function draw(ctx, w, hgt) {
    const p = PRE[S.i], R = p.r, sc = Math.min(w, hgt) / (2 * R), ox = w / 2 - p.cx * sc, oy = hgt / 2 + p.cy * sc;
    G = { sx: x => ox + x * sc, sy: y => oy - y * sc, wx: X => (X - ox) / sc, wy: Y => (oy - Y) / sc };
    const key = `${S.i}|${w}|${hgt}|${C.paper}`;
    if (!cache || cache.key !== key) {
      const cell = 4, vals = []; let lo = Infinity, hi = -Infinity;
      for (let Y = 0; Y < hgt; Y += cell) for (let X = 0; X < w; X += cell) { const v = p.f(G.wx(X + 2), G.wy(Y + 2)); vals.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const off = document.createElement("canvas"); off.width = w; off.height = hgt; const o = off.getContext("2d");
      let k = 0;
      for (let Y = 0; Y < hgt; Y += cell) for (let X = 0; X < w; X += cell) {
        const band = Math.floor(((vals[k++] - lo) / (hi - lo || 1)) * 16) / 16;
        o.fillStyle = `rgba(31, 78, 140, ${0.04 + 0.34 * band})`; o.fillRect(X, Y, cell, cell);
      }
      cache = { key, off };
    }
    ctx.drawImage(cache.off, 0, 0, w, hgt);
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, G.sy(0)); ctx.lineTo(w, G.sy(0)); ctx.moveTo(G.sx(0), 0); ctx.lineTo(G.sx(0), hgt); ctx.stroke();
    // level curve of f through the point
    const [px, py] = p.con.P(S.t), lev = p.f(px, py);
    ctx.fillStyle = C.ink;
    for (let Y = 0; Y < hgt; Y += 2) for (let X = 0; X < w; X += 2) {
      const a = p.f(G.wx(X), G.wy(Y)) - lev, b = p.f(G.wx(X + 2), G.wy(Y)) - lev, c = p.f(G.wx(X), G.wy(Y + 2)) - lev;
      if (a * b < 0 || a * c < 0) ctx.fillRect(X, Y, 1.5, 1.5);
    }
    // constraint
    ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath();
    const [a, b] = p.con.T;
    for (let k = 0; k <= 300; k++) { const [x, y] = p.con.P(a + (b - a) * k / 300); k ? ctx.lineTo(G.sx(x), G.sy(y)) : ctx.moveTo(G.sx(x), G.sy(y)); }
    ctx.stroke();
    crit.forEach(c => { const [x, y] = p.con.P(c.t); ctx.beginPath(); ctx.arc(G.sx(x), G.sy(y), 4, 0, 7); ctx.fillStyle = c.max ? C.red : C.green; ctx.fill(); });
    // gradients
    const arrow = (vx, vy, col, len) => {
      const L = Math.hypot(vx, vy); if (L < 1e-9) return;
      const X1 = G.sx(px), Y1 = G.sy(py), X2 = X1 + vx / L * len, Y2 = Y1 - vy / L * len, an = Math.atan2(Y2 - Y1, X2 - X1);
      ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X2, Y2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X2, Y2); ctx.lineTo(X2 - 10 * Math.cos(an - .4), Y2 - 10 * Math.sin(an - .4)); ctx.lineTo(X2 - 10 * Math.cos(an + .4), Y2 - 10 * Math.sin(an + .4)); ctx.fill();
    };
    const gf = p.gf(px, py), gg = p.con.g(px, py);
    arrow(...gg, C.amber, 55); arrow(...gf, C.ink, 75);
    ctx.beginPath(); ctx.arc(G.sx(px), G.sy(py), 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.stroke();
    // inset: f along the constraint
    const iw = Math.min(170, w * 0.4), ih = iw * 0.55, ix = w - iw - 10, iy = w < 520 ? hgt - ih - 34 : 26;
    ctx.fillStyle = C.paper; ctx.fillRect(ix, iy, iw, ih); ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(ix, iy, iw, ih);
    const vs = []; for (let k = 0; k <= 120; k++) vs.push(p.f(...p.con.P(a + (b - a) * k / 120)));
    const lo = Math.min(...vs), hi = Math.max(...vs), my = v => iy + ih - 6 - (ih - 12) * (v - lo) / (hi - lo || 1), mx = t => ix + 6 + (iw - 12) * (t - a) / (b - a);
    ctx.strokeStyle = C.blue; ctx.lineWidth = 1.8; ctx.beginPath(); vs.forEach((v, k) => { const t = a + (b - a) * k / 120; k ? ctx.lineTo(mx(t), my(v)) : ctx.moveTo(mx(t), my(v)); }); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx(S.t), my(lev), 4, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    ctx.fillStyle = C.ink3; ctx.font = `italic 11px ${C.serif}`; ctx.fillText("f along the constraint", ix + 4, iy - 5);
    ctx.font = `italic 12px ${C.serif}`; ctx.fillText(w < 520 ? "black: ∇f · amber: ∇g and g = 0" : "black: ∇f and f's level curve · amber: ∇g and g = 0", 10, 18);
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => G ? [{ hit: (x, y) => { const [px, py] = PRE[S.i].con.P(S.t); return Math.hypot(x - G.sx(px), y - G.sy(py)) < 18; },
    move: (x, y) => { const c = PRE[S.i].con, T = c.T; S.t = Math.min(T[1], Math.max(T[0], c.proj(G.wx(x), G.wy(y)))); } }] : [], () => sync());

  function sync() {
    const p = PRE[S.i], [x, y] = p.con.P(S.t), gf = p.gf(x, y), gg = p.con.g(x, y), T = p.con.T;
    tS.set((S.t - T[0]) / (T[1] - T[0]));
    const cross = gf[0] * gg[1] - gf[1] * gg[0], ang = Math.atan2(Math.abs(cross), gf[0] * gg[0] + gf[1] * gg[1]) * 180 / Math.PI;
    const lam = (gf[0] * gg[0] + gf[1] * gg[1]) / (gg[0] ** 2 + gg[1] ** 2), par = Math.min(ang, 180 - ang) < 0.5;
    const f2 = v => fmt(v, 3).replace("−", "-");
    tex(formula, `\\begin{aligned} \\nabla f &= (${f2(gf[0])},\\ ${f2(gf[1])}) \\\\ \\nabla g &= (${f2(gg[0])},\\ ${f2(gg[1])}) \\end{aligned}`, true);
    readout.innerHTML = `<div><span class="k">point</span> (${fmt(x, 3)}, ${fmt(y, 3)}) · <span class="k">f</span> ${fmt(p.f(x, y), 4)}</div>` +
      `<div><span class="k">angle between ∇f and ∇g</span> ${fmt(ang, 1)}°</div>` +
      (par ? `<div style="color:var(--v-red)"><b>Parallel</b>: ∇f = λ∇g with λ = ${fmt(lam, 3)}. The level curve of f touches the constraint here.</div>`
        : `<div class="k">Not parallel: ∇f has a component along the constraint, so sliding one way raises f. That can't be an optimum.</div>`);
    st.redraw();
  }
  build(); sync();
});
