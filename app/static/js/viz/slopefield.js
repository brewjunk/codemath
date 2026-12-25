/* Differential equations: slope fields, solution curves and Euler's method. */
CM.register("slopefield", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const ODES = [
    { tex: "y' = y", f: (x, y) => y, xr: [-3, 3], yr: [-3, 3], sol: "y = Ce^{x}" },
    { tex: "y' = -2y", f: (x, y) => -2 * y, xr: [-1.5, 3], yr: [-3, 3], sol: "y = Ce^{-2x}" },
    { tex: "y' = x", f: (x, y) => x, xr: [-3, 3], yr: [-3, 3], sol: "y = \\tfrac{x^2}{2} + C" },
    { tex: "y' = x - y", f: (x, y) => x - y, xr: [-3, 3], yr: [-3, 3], sol: "y = x - 1 + Ce^{-x}" },
    { tex: "y' = y(1-y)", f: (x, y) => y * (1 - y), xr: [-4, 4], yr: [-0.8, 1.8], sol: "y = \\dfrac{1}{1 + Ce^{-x}}" },
    { tex: "y' = -\\tfrac{x}{y}", f: (x, y) => -x / y, xr: [-3, 3], yr: [-3, 3], sol: "x^2 + y^2 = C" },
  ];
  const S = { i: 0, x0: -2, y0: 0.4, showEuler: true, hStep: 0.5, steps: 8 };
  const O = () => ODES[S.i];

  const rk4 = (f, x, y, hh) => {
    const k1 = f(x, y), k2 = f(x + hh / 2, y + hh * k1 / 2), k3 = f(x + hh / 2, y + hh * k2 / 2), k4 = f(x + hh, y + hh * k3);
    return y + hh * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
  };
  /** Integrate from (x0,y0) in direction dir until leaving the view or blowing up. */
  function trace(dir) {
    const o = O(), pts = [[S.x0, S.y0]], hh = 0.01 * dir;
    let x = S.x0, y = S.y0;
    for (let k = 0; k < 4000; k++) {
      const ny = rk4(o.f, x, y, hh);
      if (!isFinite(ny) || Math.abs(ny - y) > 0.5) break; // singular (e.g. y → 0 in −x/y)
      x += hh; y = ny; pts.push([x, y]);
      if (x < o.xr[0] - 0.5 || x > o.xr[1] + 0.5 || y < o.yr[0] - 2 || y > o.yr[1] + 2) break;
    }
    return pts;
  }
  function euler() {
    const o = O(), pts = [[S.x0, S.y0]];
    let x = S.x0, y = S.y0;
    for (let k = 0; k < S.steps; k++) { y = y + S.hStep * o.f(x, y); x += S.hStep; if (!isFinite(y)) break; pts.push([x, y]); }
    return pts;
  }
  const truth = xEnd => { const o = O(); let x = S.x0, y = S.y0; const n = 2000, hh = (xEnd - x) / n; for (let k = 0; k < n; k++) { y = rk4(o.f, x, y, hh); x += hh; } return y; };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the starting point"));
  const title = h("div", { style: "font-size:1.15rem" });
  const sol = h("div", { style: "font-size:1rem;color:var(--ink-body)" });
  const chips = ui.chips(ODES.map(o => ({ tex: o.tex })), i => { S.i = i; S.y0 = i === 5 ? 1.5 : i === 4 ? 0.1 : 0.4; S.x0 = i === 5 ? 0 : -2; sync(); });
  const hS = ui.slider({ label: "h", min: 0.05, max: 1, step: 0.05, value: S.hStep, onInput: v => { S.hStep = v; S.steps = Math.max(1, Math.round(4 / v)); nS.set(S.steps); sync(); } });
  const nS = ui.slider({ label: "n", min: 1, max: 80, step: 1, value: S.steps, format: v => String(v), onInput: v => { S.steps = v; sync(); } });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Equation", title, chips.el, sol),
    ...ui.section("Euler's method", ui.toggle("Show Euler steps", true, v => { S.showEuler = v; sync(); }), hS.el, nS.el),
    readout)));

  let P = null;
  function draw(ctx, w, hgt) {
    const o = O();
    P = plot(ctx, w, hgt, { xr: o.xr, yr: o.yr });
    P.grid();
    // Slope field
    const cols = 22, rows = Math.round(cols * hgt / w), dxp = w / cols, dyp = hgt / rows, len = Math.min(dxp, dyp) * 0.38;
    ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const px = (i + 0.5) * dxp, py = (j + 0.5) * dyp, x = P.wx(px), y = P.wy(py), m = o.f(x, y);
      if (!isFinite(m)) continue;
      // direction in screen space
      const vx = (P.sx(x + 1) - P.sx(x)), vy = (P.sy(y + m) - P.sy(y)), L = Math.hypot(vx, vy) || 1;
      ctx.moveTo(px - vx / L * len, py - vy / L * len); ctx.lineTo(px + vx / L * len, py + vy / L * len);
    }
    ctx.stroke();
    // True solution through the start point
    const back = trace(-1).reverse(), fwd = trace(1);
    ctx.beginPath(); [...back, ...fwd.slice(1)].forEach(([x, y], k) => k ? ctx.lineTo(P.sx(x), P.sy(y)) : ctx.moveTo(P.sx(x), P.sy(y)));
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6; ctx.stroke();
    // Euler polyline
    if (S.showEuler) {
      const e = euler();
      ctx.beginPath(); e.forEach(([x, y], k) => k ? ctx.lineTo(P.sx(x), P.sy(y)) : ctx.moveTo(P.sx(x), P.sy(y)));
      ctx.strokeStyle = C.red; ctx.lineWidth = 1.8; ctx.stroke();
      e.forEach(([x, y]) => P.dot(x, y, C.red, 3));
    }
    P.dot(S.x0, S.y0, C.ink, 7, true);
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P ? [{
    hit: (x, y) => Math.hypot(x - P.sx(S.x0), y - P.sy(S.y0)) < 16,
    move: (x, y) => { S.x0 = Math.round(P.wx(x) * 20) / 20; S.y0 = Math.round(P.wy(y) * 20) / 20; if (S.i === 5 && Math.abs(S.y0) < 0.05) S.y0 = 0.05; },
  }] : [], () => sync());

  function sync() {
    const o = O();
    tex(title, `${o.tex}, \\quad y(${fmt(S.x0).replace("−", "-")}) = ${fmt(S.y0).replace("−", "-")}`);
    tex(sol, `\\text{General solution: } ${o.sol}`);
    const e = euler(), [xe, ye] = e[e.length - 1], yt = truth(xe);
    readout.innerHTML =
      `<div><span class="k">Euler: y(${fmt(xe)})</span> ≈ <span style="color:var(--v-red)">${fmt(ye, 4)}</span></div>` +
      `<div><span class="k">true:  y(${fmt(xe)})</span> = <span style="color:var(--v-blue)">${isFinite(yt) ? fmt(yt, 4) : "—"}</span></div>` +
      `<div><span class="k">error</span> ${isFinite(yt) ? fmt(Math.abs(ye - yt), 4) : "—"}</div>` +
      `<div class="k" style="font-family:var(--serif);font-style:italic;margin-top:.3rem">Halve h and the error roughly halves: Euler is first-order.</div>`;
    st.redraw();
  }
  sync();
});
