/* Joint distributions: edit a joint table of weights; see the marginals, covariance and correlation, and the bubble cloud that explains their sign. */
CM.register("joint", root => {
  const { h, stage, fmt, colors, plot, ui } = CM;
  const C = colors();
  const V = [0, 1, 2];                      // values of X (columns) and Y (rows)
  const PRESETS = [
    { label: "Independent", w: [[1, 2, 1], [2, 4, 2], [1, 2, 1]] },
    { label: "Positive", w: [[4, 1, 0], [1, 4, 1], [0, 1, 4]] },
    { label: "Negative", w: [[0, 1, 4], [1, 4, 1], [4, 1, 0]] },
    { label: "Cov 0, dependent", w: [[1, 0, 1], [0, 1, 0], [0, 0, 0]] },
  ];
  // w[y][x], with row y = 0 at the bottom of the plot
  let W = PRESETS[1].w.map(r => r.slice());

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Bubble area = P(X = x, Y = y)"));
  const table = h("table", { class: "jt" });
  const readout = h("div", { class: "viz-readout" });
  const pChips = ui.chips(PRESETS.map(p => ({ label: p.label })), i => { W = PRESETS[i].w.map(r => r.slice()); build(); sync(); }, 1);
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Examples", pChips.el), ...ui.section("Weights (edit any cell)", table), readout)));

  const inputs = [];
  function build() {
    table.replaceChildren(); inputs.length = 0;
    const hd = h("tr", {}, h("th", {}, "Y \\ X"), ...V.map(x => h("th", {}, String(x))), h("th", { class: "jt-m" }, "P(Y)"));
    table.append(hd);
    for (let y = V.length - 1; y >= 0; y--) {
      const row = h("tr", {}, h("th", {}, String(V[y])));
      V.forEach((_, x) => {
        const inp = h("input", { type: "number", min: "0", max: "20", step: "1", value: String(W[y][x]), "aria-label": `weight for X=${x}, Y=${y}`,
          oninput: () => { const v = Math.max(0, Math.min(20, Math.round(+inp.value || 0))); W[y][x] = v; sync(); } });
        inputs.push(inp);
        row.append(h("td", {}, inp, h("span", { class: "jt-p", "data-cell": `${y}${x}` })));
      });
      row.append(h("td", { class: "jt-m", "data-my": String(y) }));
      table.append(row);
    }
    table.append(h("tr", {}, h("th", { class: "jt-m" }, "P(X)"), ...V.map((_, x) => h("td", { class: "jt-m", "data-mx": String(x) })), h("td", { class: "jt-m" }, "1")));
  }

  function stats() {
    const tot = W.flat().reduce((a, b) => a + b, 0) || 1;
    const p = W.map(r => r.map(v => v / tot));
    const px = V.map((_, x) => V.reduce((s, _, y) => s + p[y][x], 0)), py = V.map((_, y) => p[y].reduce((a, b) => a + b, 0));
    const EX = V.reduce((s, v, x) => s + v * px[x], 0), EY = V.reduce((s, v, y) => s + v * py[y], 0);
    const EXY = V.reduce((s, vy, y) => s + V.reduce((t, vx, x) => t + vx * vy * p[y][x], 0), 0);
    const VX = V.reduce((s, v, x) => s + v * v * px[x], 0) - EX * EX, VY = V.reduce((s, v, y) => s + v * v * py[y], 0) - EY * EY;
    const cov = EXY - EX * EY, rho = VX > 1e-12 && VY > 1e-12 ? cov / Math.sqrt(VX * VY) : NaN;
    const indep = V.every((_, y) => V.every((_, x) => Math.abs(p[y][x] - px[x] * py[y]) < 1e-9));
    return { tot, p, px, py, EX, EY, EXY, VX, VY, cov, rho, indep };
  }

  function draw(ctx, w, hgt) {
    const s = stats();
    const P = plot(ctx, w, hgt, { xr: [-0.7, 2.7], yr: [-0.7, 2.7] });
    // quadrants around the means: blue where (x − μx)(y − μy) > 0, red where < 0
    const qx = P.sx(s.EX), qy = P.sy(s.EY);
    ctx.fillStyle = C.fillBlue; ctx.fillRect(qx, 0, w - qx, qy); ctx.fillRect(0, qy, qx, hgt - qy);
    ctx.fillStyle = C.fillRed; ctx.fillRect(0, 0, qx, qy); ctx.fillRect(qx, qy, w - qx, hgt - qy);
    P.grid();
    P.line(s.EX, -0.7, s.EX, 2.7, C.ink3, 1, [4, 4]); P.line(-0.7, s.EY, 2.7, s.EY, C.ink3, 1, [4, 4]);
    P.text("E[X]", s.EX, 2.62, C.ink3, { dx: 4, dy: 10, font: `italic 12px ${C.serif}` });
    P.text("E[Y]", 2.68, s.EY, C.ink3, { align: "right", dy: -5, font: `italic 12px ${C.serif}` });
    const unit = Math.min(w, hgt) / 3.4;
    V.forEach((vy, y) => V.forEach((vx, x) => {
      const pr = s.p[y][x]; if (pr <= 0) return;
      const r = Math.sqrt(pr) * unit * 0.62;
      const sign = (vx - s.EX) * (vy - s.EY);
      ctx.beginPath(); ctx.arc(P.sx(vx), P.sy(vy), r, 0, 7);
      ctx.fillStyle = Math.abs(sign) < 1e-9 ? C.ink3 : sign > 0 ? C.blue : C.red; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
    }));
    P.text("X", 2.6, -0.6, C.ink, { font: `italic 15px ${C.serif}` });
    P.text("Y", -0.62, 2.55, C.ink, { font: `italic 15px ${C.serif}` });
  }
  const st = stage(stageEl, draw);

  function sync() {
    const s = stats(), f = v => fmt(v, 3);
    V.forEach((_, y) => V.forEach((_, x) => { table.querySelector(`[data-cell="${y}${x}"]`).textContent = f(s.p[y][x]); }));
    V.forEach((_, x) => { table.querySelector(`[data-mx="${x}"]`).textContent = f(s.px[x]); });
    V.forEach((_, y) => { table.querySelector(`[data-my="${y}"]`).textContent = f(s.py[y]); });
    readout.innerHTML =
      `<div><span class="k">E[X]</span> ${f(s.EX)}  <span class="k">E[Y]</span> ${f(s.EY)}  <span class="k">E[XY]</span> ${f(s.EXY)}</div>` +
      `<div><span class="k">Cov = E[XY] − E[X]E[Y]</span> ${f(s.cov)}</div>` +
      `<div><span class="k">ρ</span> ${isNaN(s.rho) ? "undefined (a variance is 0)" : f(s.rho)}</div>` +
      `<div><span class="k">Var(X+Y)</span> ${f(s.VX + s.VY + 2 * s.cov)} = ${f(s.VX)} + ${f(s.VY)} + 2(${f(s.cov)})</div>` +
      `<div class="k">${s.indep ? "Independent: every cell = P(X)·P(Y)." : Math.abs(s.cov) < 1e-9 ? "Covariance 0, but NOT independent." : "Not independent."}</div>`;
    st.redraw();
  }
  build(); sync();
});
