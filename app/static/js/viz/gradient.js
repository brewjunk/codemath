/* Partial derivatives: a contour map of f(x, y), the gradient at a draggable point, and gradient descent. */
CM.register("gradient", root => {
  const { h, stage, draggable, fmt, colors, tex, ui } = CM;
  const C = colors();
  const FUNS = [
    { tex: "x^2 + 3y^2", f: (x, y) => x * x + 3 * y * y, g: (x, y) => [2 * x, 6 * y], r: 3 },
    { tex: "x^2 - y^2", f: (x, y) => x * x - y * y, g: (x, y) => [2 * x, -2 * y], r: 3 },
    { tex: "(1 - x)^2 + 5(y - x^2)^2", f: (x, y) => (1 - x) ** 2 + 5 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 20 * x * (y - x * x), 10 * (y - x * x)], r: 2.2 },
    { tex: "\\sin x\\cos y", f: (x, y) => Math.sin(x) * Math.cos(y), g: (x, y) => [Math.cos(x) * Math.cos(y), -Math.sin(x) * Math.sin(y)], r: 3.5 },
    { tex: "-e^{-(x^2+y^2)} - \\tfrac12 e^{-((x-2)^2+(y-1)^2)}", f: (x, y) => -Math.exp(-(x * x + y * y)) - .5 * Math.exp(-((x - 2) ** 2 + (y - 1) ** 2)), g: (x, y) => { const a = Math.exp(-(x * x + y * y)), b = .5 * Math.exp(-((x - 2) ** 2 + (y - 1) ** 2)); return [2 * x * a + 2 * (x - 2) * b, 2 * y * a + 2 * (y - 1) * b]; }, r: 3 },
  ];
  const S = { i: 0, p: [2.2, 1.3], lr: 0.1, path: [], timer: null };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the point. The arrow is ∇f: the direction of steepest ascent."));
  const funChips = ui.chips(FUNS.map(f => ({ tex: f.tex })), i => { S.i = i; S.path = []; stop(); S.p = [[2.2, 1.3], [0.3, 2], [-1.5, 1.5], [0.5, 0.8], [1.2, 1.8]][i]; sync(); });
  const lrS = ui.slider({ label: "\\eta", min: 0.01, max: 0.6, step: 0.01, value: S.lr, onInput: v => { S.lr = v; sync(); } });
  const run = h("button", { class: "btn small primary", type: "button", onclick: () => S.timer ? stop() : start() }, "▶ Gradient descent");
  const step = h("button", { class: "btn small", type: "button", onclick: () => { stop(); descend(); sync(); } }, "One step");
  const clear = h("button", { class: "btn small ghost", type: "button", onclick: () => { stop(); S.path = []; sync(); } }, "Clear path");
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Function", funChips.el), ...ui.section("Gradient", formula),
    ...ui.section("Gradient descent", lrS.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, run, step, clear)), readout)));

  function descend() {
    const F = FUNS[S.i], [gx, gy] = F.g(...S.p);
    if (!S.path.length) S.path.push(S.p.slice());
    S.p = [S.p[0] - S.lr * gx, S.p[1] - S.lr * gy];
    if (!isFinite(S.p[0]) || Math.abs(S.p[0]) > 50 || Math.abs(S.p[1]) > 50) { S.p = S.path[S.path.length - 1]; stop(); return; }
    S.path.push(S.p.slice());
    if (Math.hypot(gx, gy) < 1e-4 || S.path.length > 400) stop();
  }
  function start() { run.textContent = "❚❚ Pause"; S.timer = setInterval(() => { descend(); sync(); }, 90); }
  function stop() { clearInterval(S.timer); S.timer = null; run.textContent = "▶ Gradient descent"; }

  let G = null, cache = null;
  function heat(ctx, w, hgt) {
    const F = FUNS[S.i], R = F.r, sc = Math.min(w, hgt) / (2 * R), cx = w / 2, cy = hgt / 2;
    G = { sx: x => cx + x * sc, sy: y => cy - y * sc, wx: X => (X - cx) / sc, wy: Y => (cy - Y) / sc, sc };
    const key = `${S.i}|${w}|${hgt}|${C.paper}`;
    if (!cache || cache.key !== key) {
      const cell = 4, vals = [];
      let lo = Infinity, hi = -Infinity;
      for (let Y = 0; Y < hgt; Y += cell) for (let X = 0; X < w; X += cell) { const v = F.f(G.wx(X + cell / 2), G.wy(Y + cell / 2)); vals.push(v); if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
      const tame = v => S.i === 2 ? Math.log1p(v) : v, tlo = tame(lo), thi = tame(hi);
      const off = document.createElement("canvas"); off.width = w; off.height = hgt; const o = off.getContext("2d");
      let k = 0;
      for (let Y = 0; Y < hgt; Y += cell) for (let X = 0; X < w; X += cell) {
        const t = (tame(vals[k++]) - tlo) / (thi - tlo || 1), band = Math.floor(t * 14) / 14;
        o.fillStyle = `rgba(31, 78, 140, ${0.04 + 0.42 * (1 - band)})`; o.fillRect(X, Y, cell, cell);
      }
      cache = { key, off };
    }
    ctx.drawImage(cache.off, 0, 0, w, hgt);
  }
  function arrow(ctx, x1, y1, x2, y2, col, wd) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return;
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 10 * Math.cos(a - .4), y2 - 10 * Math.sin(a - .4)); ctx.lineTo(x2 - 10 * Math.cos(a + .4), y2 - 10 * Math.sin(a + .4)); ctx.fill();
  }
  function draw(ctx, w, hgt) {
    heat(ctx, w, hgt);
    const F = FUNS[S.i];
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, G.sy(0)); ctx.lineTo(w, G.sy(0)); ctx.moveTo(G.sx(0), 0); ctx.lineTo(G.sx(0), hgt); ctx.stroke();
    // level curve through p
    const level = F.f(...S.p);
    ctx.fillStyle = C.amber;
    for (let Y = 0; Y < hgt; Y += 2) for (let X = 0; X < w; X += 2) { const a = F.f(G.wx(X), G.wy(Y)) - level, b = F.f(G.wx(X + 2), G.wy(Y)) - level, c = F.f(G.wx(X), G.wy(Y + 2)) - level; if (a * b < 0 || a * c < 0) ctx.fillRect(X, Y, 1.6, 1.6); }
    // path
    if (S.path.length > 1) { ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); S.path.forEach(([x, y], k) => k ? ctx.lineTo(G.sx(x), G.sy(y)) : ctx.moveTo(G.sx(x), G.sy(y))); ctx.stroke(); S.path.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(G.sx(x), G.sy(y), 2.5, 0, 7); ctx.fillStyle = C.red; ctx.fill(); }); }
    const [gx, gy] = F.g(...S.p), L = Math.hypot(gx, gy), len = Math.min(90, 30 + 25 * L), X = G.sx(S.p[0]), Y = G.sy(S.p[1]);
    if (L > 1e-9) { arrow(ctx, X, Y, X + gx / L * len, Y - gy / L * len, C.ink, 2.5); arrow(ctx, X, Y, X - gx / L * 40, Y + gy / L * 40, C.green, 1.6); }
    ctx.beginPath(); ctx.arc(X, Y, 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.stroke();
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => G ? [{ hit: (x, y) => Math.hypot(x - G.sx(S.p[0]), y - G.sy(S.p[1])) < 16, move: (x, y) => { stop(); S.path = []; S.p = [Math.round(G.wx(x) * 20) / 20, Math.round(G.wy(y) * 20) / 20]; } }] : [], () => sync());

  function sync() {
    const F = FUNS[S.i], [x, y] = S.p, [gx, gy] = F.g(x, y), f = v => fmt(v, 3).replace("−", "-");
    tex(formula, `\\begin{aligned} f &= ${F.tex} \\\\ \\nabla f &= \\left(\\tfrac{\\partial f}{\\partial x}, \\tfrac{\\partial f}{\\partial y}\\right) \\\\ \\nabla f(${f(x)}, ${f(y)}) &= (${f(gx)},\\; ${f(gy)}) \\end{aligned}`, true);
    readout.innerHTML = `<div><span class="k">f(p)</span> ${fmt(F.f(x, y), 4)}  <span class="k">|∇f|</span> ${fmt(Math.hypot(gx, gy), 4)}</div>` +
      `<div class="k">Amber: the level curve through p. ∇f is perpendicular to it. Green: the downhill direction −∇f.</div>` +
      (S.path.length > 1 ? `<div><span class="k">steps</span> ${S.path.length - 1}${Math.hypot(gx, gy) < 1e-3 ? " · converged to a critical point" : ""}</div>` : "") +
      (S.lr > 0.3 && S.i === 0 ? `<div style="color:var(--v-red)">η is large: watch it overshoot and zig-zag (or diverge past η = 1/3).</div>` : "");
    st.redraw();
  }
  sync();
});
