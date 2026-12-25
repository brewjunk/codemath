/* Exponentials & logarithms: b^x and log_b x are mirror images; logs turn × into +. */
CM.register("explog", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { b: 2, x: 1.5, showLog: true, showE: false };
  const logb = x => Math.log(x) / Math.log(S.b);

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the point along the exponential curve"));
  const title = h("div", { style: "font-size:1.1rem" });
  const bS = ui.slider({ label: "b", min: 0.2, max: 5, step: 0.05, value: S.b, onInput: v => { S.b = Math.abs(v - 1) < 0.03 ? 1.03 : v; sync(); } });
  const presets = ui.chips([{ tex: "2" }, { tex: "e" }, { tex: "10" }, { tex: "\\tfrac12" }], i => { S.b = [2, Math.E, 10, 0.5][i]; bS.set(Math.min(5, S.b)); sync(); });
  const readout = h("div", { style: "font-size:1rem;line-height:1.9" });
  const law = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Base", title, bS.el, presets.el),
    ...ui.section("Show", ui.toggle("Logarithm (mirror in y = x)", true, v => { S.showLog = v; sync(); }), ui.toggle("Compare with eˣ", false, v => { S.showE = v; sync(); })),
    ...ui.section("Point", readout), law)));

  let P = null;
  function draw(ctx, w, hgt) {
    P = plot(ctx, w, hgt, { xr: [-4, 6], yr: [-4 * hgt / w * 1.0 - 0.5, 10 * hgt / w - 0.5] });
    P.grid();
    P.line(-10, -10, 20, 20, C.axis, 1, [4, 4]);
    if (S.showE) { ctx.globalAlpha = .5; P.curve(Math.exp, C.ink3, 1.6, [6, 4]); ctx.globalAlpha = 1; }
    P.curve(x => S.b ** x, C.blue, 2.8);
    if (S.showLog) P.curve(x => x > 0 ? logb(x) : NaN, C.red, 2.8, [], 0.0001);
    const y = S.b ** S.x;
    P.line(S.x, 0, S.x, y, C.blue, 1, [3, 3]);
    P.dot(S.x, y, C.blue, 6);
    if (S.showLog) { P.line(y, S.x, S.x, y, C.ink3, 1, [2, 4]); P.dot(y, S.x, C.red, 6); }
    P.dot(0, 1, C.blue, 3.5); if (S.showLog) P.dot(1, 0, C.red, 3.5);
    P.text(`y = ${fmt(S.b, 2)}ˣ`, 1.9, S.b ** 1.9, C.blue, { dx: 8, dy: 0 });
    if (S.showLog) P.text(`y = log_${fmt(S.b, 2)} x`, 5, logb(5), C.red, { dx: -10, dy: -10, align: "right" });
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P ? [{
    hit: (x, y) => Math.hypot(x - P.sx(S.x), y - P.sy(S.b ** S.x)) < 16,
    move: x => { S.x = Math.round(Math.max(-4, Math.min(4, P.wx(x))) * 20) / 20; },
  }] : [], () => sync());

  function sync() {
    const b = S.b, bt = Math.abs(b - Math.E) < 1e-9 ? "e" : fmt(b, 2), y = b ** S.x;
    tex(title, `y = ${bt}^x \\quad\\longleftrightarrow\\quad y = \\log_{${bt}} x`);
    tex(readout, `\\begin{aligned}${bt}^{${fmt(S.x, 2)}} &= ${fmt(y, 4)}\\\\ \\log_{${bt}}(${fmt(y, 4)}) &= ${fmt(S.x, 2)}\\end{aligned}`, true);
    law.innerHTML = b > 1 ? `<div>b > 1: growth. Doubling time ≈ ${fmt(Math.log(2) / Math.log(b), 3)} units.</div>`
      : `<div>0 < b < 1: decay. Half-life ≈ ${fmt(Math.log(0.5) / Math.log(b), 3)} units.</div>`;
    law.innerHTML += `<div class="k">log(xy) = log x + log y</div><div class="k">log 8 = log 2³ = 3·log 2</div><div class="k">here: ${fmt(logb(8), 4)} = 3 × ${fmt(logb(2), 4)}</div>`;
    st.redraw();
  }
  sync();
});
