/* Taylor in n dimensions & convexity: the quadratic model at a draggable point, Hessian eigen-directions,
   Newton steps, and a chord test with the non-convex region shaded. */
CM.register("taylor2d", root => {
  const { h, stage, draggable, fmt, colors, tex, ui } = CM;
  const C = colors();
  const FUNS = [
    { tex: "x^2 + xy + y^2", r: 2.5, f: (x, y) => x * x + x * y + y * y, g: (x, y) => [2 * x + y, x + 2 * y], H: () => [2, 1, 2] },
    { tex: "x^2 - y^2", r: 2.5, f: (x, y) => x * x - y * y, g: (x, y) => [2 * x, -2 * y], H: () => [2, 0, -2] },
    { tex: "x^4 + y^4 - 4xy", r: 2, f: (x, y) => x ** 4 + y ** 4 - 4 * x * y, g: (x, y) => [4 * x ** 3 - 4 * y, 4 * y ** 3 - 4 * x], H: (x, y) => [12 * x * x, -4, 12 * y * y] },
    { tex: "(1 - x)^2 + 5(y - x^2)^2", r: 2.2, f: (x, y) => (1 - x) ** 2 + 5 * (y - x * x) ** 2,
      g: (x, y) => [-2 * (1 - x) - 20 * x * (y - x * x), 10 * (y - x * x)], H: (x, y) => [2 - 20 * (y - x * x) + 40 * x * x, -20 * x, 10] },
    { tex: "\\sin x \\cos y", r: 3.5, f: (x, y) => Math.sin(x) * Math.cos(y), g: (x, y) => [Math.cos(x) * Math.cos(y), -Math.sin(x) * Math.sin(y)],
      H: (x, y) => [-Math.sin(x) * Math.cos(y), -Math.cos(x) * Math.sin(y), -Math.sin(x) * Math.cos(y)] },
  ];
  const START = [[1.2, -0.8], [0.8, 0.6], [0.4, 1.3], [-1, 1.4], [1, 0.7]];
  const S = { i: 0, mode: 0, p: START[0].slice(), A: [-1.6, -1], B: [1.6, 1.2], path: [] };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the point (or the chord ends)."));
  const modeT = ui.chips([{ label: "Quadratic model" }, { label: "Convexity" }], i => { S.mode = i; sync(); });
  const funChips = ui.chips(FUNS.map(f => ({ tex: f.tex })), i => { S.i = i; S.p = START[i].slice(); S.path = []; cache = null; sync(); });
  const newton = h("button", { class: "btn small primary", type: "button", onclick: () => { newtonStep(); sync(); } }, "Newton step");
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  const quadBox = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, newton,
    h("button", { class: "btn small ghost", type: "button", onclick: () => { S.path = []; sync(); } }, "Clear path"));
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeT.el), ...ui.section("Function", funChips.el), ...ui.section("At the point", formula), quadBox, readout)));

  const eig = ([a, b, c]) => { const m = (a + c) / 2, d = Math.hypot((a - c) / 2, b); return [m - d, m + d]; };
  const evec = ([a, b, c], l) => { let v = Math.abs(b) > 1e-12 ? [b, l - a] : (Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1]); const n = Math.hypot(...v); return [v[0] / n, v[1] / n]; };
  function newtonStep() {
    const F = FUNS[S.i], [gx, gy] = F.g(...S.p), [a, b, c] = F.H(...S.p), det = a * c - b * b;
    if (Math.abs(det) < 1e-10) return;
    if (!S.path.length) S.path.push(S.p.slice());
    const nx = S.p[0] - (c * gx - b * gy) / det, ny = S.p[1] - (-b * gx + a * gy) / det;
    if (!isFinite(nx) || Math.abs(nx) > 40 || Math.abs(ny) > 40) return;
    S.p = [nx, ny]; S.path.push(S.p.slice());
  }

  let G = null, cache = null;
  function base(ctx, w, hgt) {
    const F = FUNS[S.i], R = F.r, sc = Math.min(w, hgt) / (2 * R), cx = w / 2, cy = hgt / 2;
    G = { sx: x => cx + x * sc, sy: y => cy - y * sc, wx: X => (X - cx) / sc, wy: Y => (cy - Y) / sc, sc };
    const key = `${S.i}|${w}|${hgt}|${C.paper}`;
    if (!cache || cache.key !== key) {
      const cell = 4, vals = []; let lo = Infinity, hi = -Infinity;
      for (let Y = 0; Y < hgt; Y += cell) for (let X = 0; X < w; X += cell) { const v = F.f(G.wx(X + 2), G.wy(Y + 2)); vals.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const tame = v => (S.i === 3 ? Math.log1p(v) : v), tlo = tame(lo), thi = tame(hi);
      const mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = hgt; return c; };
      const heat = mk(), o = heat.getContext("2d"), nc = mk(), q = nc.getContext("2d");
      let k = 0;
      for (let Y = 0; Y < hgt; Y += cell) for (let X = 0; X < w; X += cell) {
        const t = (tame(vals[k++]) - tlo) / (thi - tlo || 1), band = Math.floor(t * 14) / 14;
        o.fillStyle = `rgba(31, 78, 140, ${0.04 + 0.36 * (1 - band)})`; o.fillRect(X, Y, cell, cell);
        if (eig(F.H(G.wx(X + 2), G.wy(Y + 2)))[0] < -1e-9) { q.fillStyle = "rgba(178, 34, 34, 0.22)"; q.fillRect(X, Y, cell, cell); }
      }
      cache = { key, heat, nc };
    }
    ctx.drawImage(cache.heat, 0, 0, w, hgt);
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, G.sy(0)); ctx.lineTo(w, G.sy(0)); ctx.moveTo(G.sx(0), 0); ctx.lineTo(G.sx(0), hgt); ctx.stroke();
  }
  const dot = (ctx, x, y, col, r = 7) => { ctx.beginPath(); ctx.arc(G.sx(x), G.sy(y), r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); };

  function drawQuad(ctx, w, hgt) {
    const F = FUNS[S.i], [px, py] = S.p, f0 = F.f(px, py), [gx, gy] = F.g(px, py), Hm = F.H(px, py), [a, b, c] = Hm;
    const q = (x, y) => { const u = x - px, v = y - py; return f0 + gx * u + gy * v + 0.5 * (a * u * u + 2 * b * u * v + c * v * v); };
    // level spacing from the local scale
    const rad = F.r * 0.55, Xs = [], spread = [];
    for (const [u, v] of [[rad, 0], [-rad, 0], [0, rad], [0, -rad]]) spread.push(Math.abs(F.f(px + u, py + v) - f0));
    const step = Math.max(1e-3, Math.max(...spread) / 4);
    const band = v => Math.floor((v - f0) / step + 0.5);
    const X0 = Math.max(0, G.sx(px - rad)), X1 = Math.min(w, G.sx(px + rad)), Y0 = Math.max(0, G.sy(py + rad)), Y1 = Math.min(hgt, G.sy(py - rad));
    const inR = (X, Y) => Math.hypot(G.wx(X) - px, G.wy(Y) - py) < rad;
    const e = 2, blk = [];
    ctx.fillStyle = C.amber;
    for (let Y = Y0; Y < Y1; Y += e) for (let X = X0; X < X1; X += e) {
      if (!inR(X, Y)) continue;
      const wx = G.wx(X), wy = G.wy(Y), wx2 = G.wx(X + e), wy2 = G.wy(Y + e);
      const bq = band(q(wx, wy)); if (bq !== band(q(wx2, wy)) || bq !== band(q(wx, wy2))) ctx.fillRect(X - 0.5, Y - 0.5, 3, 3);
      const bf = band(F.f(wx, wy)); if (bf !== band(F.f(wx2, wy)) || bf !== band(F.f(wx, wy2))) blk.push(X, Y);
    }
    ctx.fillStyle = C.ink;
    for (let k = 0; k < blk.length; k += 2) ctx.fillRect(blk[k], blk[k + 1], 2, 2);
    ctx.strokeStyle = C.rule; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(G.sx(px), G.sy(py), rad * G.sc, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // eigen-directions, length by |λ|
    const ls = eig(Hm), big = Math.max(...ls.map(Math.abs), 1e-9);
    ls.forEach(l => {
      const [vx, vy] = evec(Hm, l), L = 18 + 50 * Math.abs(l) / big, col = l > 1e-9 ? C.green : l < -1e-9 ? C.red : C.ink3;
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(G.sx(px) - vx * L, G.sy(py) + vy * L); ctx.lineTo(G.sx(px) + vx * L, G.sy(py) - vy * L); ctx.stroke();
    });
    if (S.path.length > 1) { ctx.strokeStyle = C.blue; ctx.lineWidth = 1.8; ctx.beginPath(); S.path.forEach(([x, y], k) => k ? ctx.lineTo(G.sx(x), G.sy(y)) : ctx.moveTo(G.sx(x), G.sy(y))); ctx.stroke(); }
    dot(ctx, px, py, C.red);
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText("black: f's level curves · amber: the quadratic model's", 10, 18);
  }

  function drawConvex(ctx, w, hgt) {
    const F = FUNS[S.i];
    ctx.drawImage(cache.nc, 0, 0, w, hgt);
    const [A, B] = [S.A, S.B];
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.sx(A[0]), G.sy(A[1])); ctx.lineTo(G.sx(B[0]), G.sy(B[1])); ctx.stroke();
    dot(ctx, ...A, C.blue, 6); dot(ctx, ...B, C.blue, 6);
    // inset: g(t) = f along the segment, against the chord
    const iw = Math.min(190, w * 0.42), ih = iw * 0.62, ix = w - iw - 10, iy = hgt - ih - 26;
    ctx.fillStyle = C.paper; ctx.fillRect(ix, iy, iw, ih); ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(ix, iy, iw, ih);
    const N = 80, gs = [], fa = F.f(...A), fb = F.f(...B);
    for (let k = 0; k <= N; k++) { const t = k / N; gs.push(F.f(A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]))); }
    const lo = Math.min(...gs, fa, fb), hi = Math.max(...gs, fa, fb), my = v => iy + ih - 8 - (ih - 16) * (v - lo) / (hi - lo || 1), mx = t => ix + 8 + (iw - 16) * t;
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); gs.forEach((v, k) => k ? ctx.lineTo(mx(k / N), my(v)) : ctx.moveTo(mx(0), my(v))); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx(0), my(fa)); ctx.lineTo(mx(1), my(fb)); ctx.stroke(); ctx.setLineDash([]);
    gs.forEach((v, k) => { const t = k / N, ch = fa + t * (fb - fa); if (v > ch + 1e-9 * (1 + Math.abs(ch))) { ctx.fillStyle = C.red; ctx.fillRect(mx(t) - 1.5, my(v) - 1.5, 3, 3); } });
    ctx.fillStyle = C.ink3; ctx.font = `italic 11px ${C.serif}`; ctx.fillText("f along the segment, and the chord", ix + 4, iy - 5);
    ctx.font = `italic 12px ${C.serif}`; ctx.fillText("red shading: H has a negative eigenvalue (not convex there)", 10, 18);
  }

  function draw(ctx, w, hgt) { base(ctx, w, hgt); (S.mode ? drawConvex : drawQuad)(ctx, w, hgt); }
  const st = stage(stageEl, draw);
  const snap = v => Math.round(v * 20) / 20;
  draggable(st.canvas, () => {
    if (!G) return [];
    const near = (P, x, y) => Math.hypot(x - G.sx(P[0]), y - G.sy(P[1])) < 16;
    return S.mode ? [S.A, S.B].map(P => ({ hit: (x, y) => near(P, x, y), move: (x, y) => { P[0] = snap(G.wx(x)); P[1] = snap(G.wy(y)); } }))
      : [{ hit: (x, y) => near(S.p, x, y), move: (x, y) => { S.path = []; S.p = [snap(G.wx(x)), snap(G.wy(y))]; } }];
  }, () => sync());

  function sync() {
    const F = FUNS[S.i], f = v => fmt(v, 3).replace("−", "-");
    quadBox.style.display = S.mode ? "none" : "";
    if (!S.mode) {
      const [x, y] = S.p, [gx, gy] = F.g(x, y), Hm = F.H(x, y), [l1, l2] = eig(Hm), gn = Math.hypot(gx, gy);
      tex(formula, `\\begin{aligned} \\nabla f &= (${f(gx)},\\ ${f(gy)}) \\\\ H &= \\begin{pmatrix} ${f(Hm[0])} & ${f(Hm[1])} \\\\ ${f(Hm[1])} & ${f(Hm[2])} \\end{pmatrix} \\\\ \\lambda &= ${f(l1)},\\ ${f(l2)} \\end{aligned}`, true);
      const curv = l1 > 1e-9 ? "positive definite: curves up in every direction (a bowl)" : l2 < -1e-9 ? "negative definite: curves down in every direction (a cap)"
        : l1 < -1e-9 && l2 > 1e-9 ? "indefinite: up along green, down along red (a saddle)" : "semidefinite: flat in one direction, so the test is inconclusive";
      const stat = gn < 2e-3 ? `<div style="color:var(--v-red)"><b>Stationary point</b>: ${l1 > 1e-9 ? "local minimum" : l2 < -1e-9 ? "local maximum" : l1 < -1e-9 && l2 > 1e-9 ? "saddle point" : "degenerate (test fails)"}.</div>` : "";
      readout.innerHTML = `<div><span class="k">H is</span> ${curv}.</div>${stat}` +
        (S.i < 2 ? `<div class="k">f is itself quadratic, so the model is exact: the curves coincide.</div>` : "") +
        `<div class="k">Green and red bars: H's eigenvectors, long for large |λ|. Newton's step jumps to the stationary point of the amber model: x − H⁻¹∇f. It finds saddles as happily as minima.</div>` +
        (S.path.length > 1 ? `<div><span class="k">Newton steps</span> ${S.path.length - 1} · |∇f| = ${fmt(gn, 3)}</div>` : "");
    } else {
      const A = S.A, B = S.B, fa = F.f(...A), fb = F.f(...B);
      let worst = -Infinity;
      for (let k = 0; k <= 200; k++) { const t = k / 200, v = F.f(A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])); worst = Math.max(worst, v - (fa + t * (fb - fa))); }
      const above = worst <= 1e-9 * (1 + Math.abs(fa) + Math.abs(fb));
      tex(formula, `\\begin{aligned} &f\\big((1-t)\\mathbf a + t\\mathbf b\\big) \\\\ &\\quad\\le (1-t)f(\\mathbf a) + t f(\\mathbf b) \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">max of f − chord</span> ${fmt(worst, 3)}</div>` +
        `<div style="color:var(--v-${above ? "green" : "red"})">${above ? "The chord lies on or above f along this segment." : "f rises above the chord: this segment shows f is not convex."}</div>` +
        `<div class="k">${S.i === 0 ? "This f is convex everywhere (H is constant and positive definite), so no segment ever fails." : "Try to drag the segment so the inset turns red: any segment crossing the shaded region can fail."}</div>`;
    }
    st.redraw();
  }
  sync();
});
