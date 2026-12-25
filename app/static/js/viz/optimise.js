/* Applications of derivatives: curve sketching with sign charts, an optimisation problem, and Newton's method. */
CM.register("optimise", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const FUNS = [
    { tex: "x^3 - 3x", f: x => x ** 3 - 3 * x, d: x => 3 * x * x - 3, dd: x => 6 * x, xr: [-3, 3] },
    { tex: "x^4 - 4x^2", f: x => x ** 4 - 4 * x * x, d: x => 4 * x ** 3 - 8 * x, dd: x => 12 * x * x - 8, xr: [-2.6, 2.6] },
    { tex: "x e^{-x}", f: x => x * Math.exp(-x), d: x => (1 - x) * Math.exp(-x), dd: x => (x - 2) * Math.exp(-x), xr: [-1, 6] },
    { tex: "\\frac{x}{1 + x^2}", f: x => x / (1 + x * x), d: x => (1 - x * x) / (1 + x * x) ** 2, dd: x => (2 * x ** 3 - 6 * x) / (1 + x * x) ** 3, xr: [-5, 5] },
    { tex: "\\sin x + \\tfrac{x}{2}", f: x => Math.sin(x) + x / 2, d: x => Math.cos(x) + .5, dd: x => -Math.sin(x), xr: [-7, 7] },
  ];
  const S = { mode: 0, i: 0, showD: true, showDD: false, cut: 1.2, L: 12, W: 8, x0: 2.2, steps: 0 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, ""));
  const hint = stageEl.firstChild;
  const modeChips = ui.chips([{ label: "Curve sketching" }, { label: "Optimisation" }, { label: "Newton's method" }], i => { S.mode = i; S.steps = 0; sync(); });
  const funChips = ui.chips(FUNS.map(f => ({ tex: f.tex })), i => { S.i = i; S.steps = 0; S.x0 = [2.2, 2.2, 0.5, 0.6, 1][i]; sync(); });
  const sketchBox = h("div", { style: "display:grid;gap:.4rem" },
    ui.toggle("Show f′ (slope)", true, v => { S.showD = v; sync(); }), ui.toggle("Show f″ (concavity)", false, v => { S.showDD = v; sync(); }));
  const cutS = ui.slider({ label: "x", min: 0.05, max: 3.95, step: 0.05, value: S.cut, onInput: v => { S.cut = v; sync(); } });
  const optBox = h("div", { style: "display:grid;gap:.4rem" }, h("div", { class: "k", style: "font-size:.82rem" }, "A 12 × 8 sheet: cut x × x squares from each corner and fold up an open box."), cutS.el);
  const newtonBox = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
    h("button", { class: "btn small primary", type: "button", onclick: () => { S.steps = Math.min(8, S.steps + 1); sync(); } }, "Next iteration"),
    h("button", { class: "btn small ghost", type: "button", onclick: () => { S.steps = 0; sync(); } }, "Reset"));
  const formula = h("div", { style: "font-size:.98rem;line-height:1.8" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Function", funChips.el), ...ui.section("Show", sketchBox),
    ...ui.section("The box", optBox), ...ui.section("Iterate", newtonBox), ...ui.section("Analysis", formula), readout)));

  // Roots of g on [a, b] by scanning + bisection.
  function roots(g, a, b) {
    const out = [], N = 800;
    for (let k = 0; k < N; k++) {
      let x1 = a + (b - a) * k / N, x2 = a + (b - a) * (k + 1) / N, y1 = g(x1), y2 = g(x2);
      if (Math.abs(y1) < 1e-12) { out.push(x1); continue; }
      if (y1 * y2 < 0) { for (let j = 0; j < 50; j++) { const m = (x1 + x2) / 2, ym = g(m); if (y1 * ym <= 0) { x2 = m; } else { x1 = m; y1 = ym; } } out.push((x1 + x2) / 2); }
    }
    return out.filter((x, i) => i === 0 || Math.abs(x - out[i - 1]) > 1e-6);
  }
  const vol = x => x * (S.L - 2 * x) * (S.W - 2 * x);
  const BEST = (20 - Math.sqrt(112)) / 6; // root of V'(x) = 12x² − 80x + 96 inside (0, 4)
  const newtonPts = () => { const F = FUNS[S.i], pts = [S.x0]; for (let k = 0; k < S.steps; k++) { const x = pts[pts.length - 1], d = F.d(x); if (Math.abs(d) < 1e-12) break; pts.push(x - F.f(x) / d); } return pts; };

  let P = null;
  function draw(ctx, w, hgt) {
    const F = FUNS[S.i];
    if (S.mode === 1) {
      // Left: the net; right: V(x)
      const half = w * 0.42, sc = Math.min((half - 30) / S.L, (hgt - 60) / S.W), ox = 20, oy = (hgt - S.W * sc) / 2, c = S.cut * sc;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(ox, oy, S.L * sc, S.W * sc);
      ctx.fillStyle = C.fillRed; for (const [x, y] of [[0, 0], [S.L * sc - c, 0], [0, S.W * sc - c], [S.L * sc - c, S.W * sc - c]]) ctx.fillRect(ox + x, oy + y, c, c);
      ctx.setLineDash([4, 3]); ctx.strokeStyle = C.blue; ctx.strokeRect(ox + c, oy + c, S.L * sc - 2 * c, S.W * sc - 2 * c); ctx.setLineDash([]);
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(`base ${fmt(S.L - 2 * S.cut)} × ${fmt(S.W - 2 * S.cut)}, height ${fmt(S.cut)}`, ox, oy + S.W * sc + 18);
      ctx.save(); ctx.translate(half, 0);
      const pw = w - half, best = BEST;
      P = plot(ctx, pw, hgt, { xr: [-0.3, S.W / 2 + .2], yr: [-8, vol(best) * 1.25] });
      P.grid(); P.curve(vol, C.blue, 2.6, [], 0, S.W / 2);
      P.dot(S.cut, vol(S.cut), C.red, 6); P.dot(best, vol(best), C.green, 5, true);
      P.text(`V(x) = x(12 − 2x)(8 − 2x)`, 0.1, vol(best) * 1.15, C.ink3);
      ctx.restore(); return;
    }
    P = plot(ctx, w, hgt, { xr: F.xr, yr: [-(F.xr[1] - F.xr[0]) / 2 * hgt / w, (F.xr[1] - F.xr[0]) / 2 * hgt / w] });
    P.grid();
    if (S.mode === 0) {
      const crit = roots(F.d, F.xr[0], F.xr[1]), infl = roots(F.dd, F.xr[0], F.xr[1]);
      // shade concavity under the curve
      if (S.showDD) { ctx.globalAlpha = .18; for (let x = F.xr[0]; x < F.xr[1]; x += (F.xr[1] - F.xr[0]) / 300) { ctx.fillStyle = F.dd(x) > 0 ? C.green : C.red; ctx.fillRect(P.sx(x), 0, P.sx(x + (F.xr[1] - F.xr[0]) / 300) - P.sx(x) + 1, hgt); } ctx.globalAlpha = 1; P.curve(F.dd, C.green, 1.4, [2, 3]); }
      if (S.showD) P.curve(F.d, C.amber, 1.8, [6, 4]);
      P.curve(F.f, C.blue, 2.8);
      crit.forEach(x => { const kind = F.dd(x) > 1e-9 ? "min" : F.dd(x) < -1e-9 ? "max" : "?"; P.dot(x, F.f(x), C.red, 6); P.text(`local ${kind}`, x, F.f(x), C.red, { dx: 6, dy: kind === "max" ? -10 : 18 }); });
      infl.forEach(x => P.dot(x, F.f(x), C.green, 4.5, true));
    } else {
      P.curve(F.f, C.blue, 2.6);
      const pts = newtonPts();
      pts.forEach((x, k) => {
        if (k === pts.length - 1) return;
        const y = F.f(x), x1 = pts[k + 1];
        P.line(x, 0, x, y, C.ink3, 1, [3, 3]);
        P.line(x, y, x1, 0, C.red, 1.6);
        P.dot(x, y, C.red, 3.5);
      });
      pts.forEach((x, k) => P.dot(x, 0, k === pts.length - 1 ? C.red : C.ink3, k === pts.length - 1 ? 6 : 3.5));
      P.text("x₀", S.x0, 0, C.ink, { dx: -4, dy: 18 });
    }
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P && S.mode === 2 ? [{ hit: (x, y) => Math.hypot(x - P.sx(S.x0), y - P.sy(0)) < 16, move: x => { S.x0 = Math.round(P.wx(x) * 20) / 20; } }] : [], () => sync());

  function sync() {
    const F = FUNS[S.i];
    funChips.el.hidden = funChips.el.previousElementSibling.hidden = S.mode === 1;
    sketchBox.hidden = sketchBox.previousElementSibling.hidden = S.mode !== 0;
    optBox.hidden = optBox.previousElementSibling.hidden = S.mode !== 1;
    newtonBox.hidden = newtonBox.previousElementSibling.hidden = S.mode !== 2;
    hint.textContent = ["Red: critical points (f′ = 0). Hollow green: inflection points (f″ changes sign).", "Slide x and find the biggest box", "Drag x₀ along the axis, then iterate"][S.mode];
    if (S.mode === 0) {
      const crit = roots(F.d, F.xr[0], F.xr[1]), infl = roots(F.dd, F.xr[0], F.xr[1]);
      tex(formula, `f(x) = ${F.tex}`);
      readout.innerHTML = `<div><span class="k">critical points</span> ${crit.map(x => `x = ${fmt(x, 3)} (${F.dd(x) > 0 ? "min" : F.dd(x) < 0 ? "max" : "test fails"})`).join(", ") || "none"}</div>` +
        `<div><span class="k">inflection</span> ${infl.map(x => `x = ${fmt(x, 3)}`).join(", ") || "none"}</div>` +
        `<div class="k">f′ > 0: increasing · f′ < 0: decreasing · f″ > 0: concave up (green) · f″ < 0: concave down (red)</div>`;
    } else if (S.mode === 1) {
      const x = S.cut, best = BEST;
      tex(formula, `V(x) = x(12 - 2x)(8 - 2x),\\quad V'(x) = 12x^2 - 80x + 96`);
      readout.innerHTML = `<div><span class="k">V(${fmt(x)})</span> = ${fmt(vol(x), 3)}  <span class="k">V′(${fmt(x)})</span> = ${fmt(12 * x * x - 80 * x + 96, 3)}</div>` +
        `<div><span class="k">optimum</span> V′ = 0 at x = (20 − √112)/6 ≈ ${fmt(best, 4)}, giving V ≈ ${fmt(vol(best), 4)} (green)</div>` +
        `<div class="k">${Math.abs(x - best) < 0.03 ? "That's the maximum: the slope of V is zero here." : x < best ? "V′ > 0: a bigger cut still helps." : "V′ < 0: you've cut too much."}</div>`;
    } else {
      const pts = newtonPts(), last = pts[pts.length - 1];
      tex(formula, `x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)},\\quad f(x) = ${F.tex}`);
      readout.innerHTML = pts.map((x, k) => `<div><span class="k">x${"₀₁₂₃₄₅₆₇₈"[k]}</span> ${x.toPrecision(10)}  <span class="k">f</span> ${F.f(x).toExponential(2)}</div>`).join("") +
        `<div class="k">${S.steps === 0 ? "Each step follows the tangent line down to the axis." : Math.abs(F.f(last)) < 1e-9 ? "Converged: the correct digits roughly double each step." : "Not there yet. A bad start can jump to a different root or diverge."}</div>`;
    }
    st.redraw();
  }
  sync();
});
