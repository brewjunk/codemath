/* Random variables: drag bar heights to build a distribution; see E[X] as the balance point and σ as spread; transform Y = aX + b. */
CM.register("expectation", root => {
  const { h, stage, draggable, fmt, colors, tex, ui } = CM;
  const C = colors();
  const PRESETS = [
    { name: "Fair die", xs: [1, 2, 3, 4, 5, 6], w: [1, 1, 1, 1, 1, 1] },
    { name: "Loaded die", xs: [1, 2, 3, 4, 5, 6], w: [1, 1, 1, 1, 1, 5] },
    { name: "Coin flips (heads in 4)", xs: [0, 1, 2, 3, 4], w: [1, 4, 6, 4, 1] },
    { name: "Lottery ticket", xs: [-2, 0, 8, 48], w: [85, 10, 4, 1] },
  ];
  const S = { p: 0, xs: [], w: [], a: 1, b: 0 };
  const load = i => { S.p = i; S.xs = PRESETS[i].xs.slice(); S.w = PRESETS[i].w.slice(); };
  load(0);

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the tops of the bars to reshape the distribution"));
  const pChips = ui.chips(PRESETS.map(p => ({ label: p.name })), i => { load(i); sync(); });
  const aS = ui.slider({ label: "a", min: -3, max: 3, step: 0.5, value: 1, onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: -5, max: 5, step: 0.5, value: 0, onInput: v => { S.b = v; sync(); } });
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Distribution of X", pChips.el), ...ui.section("Transform Y = aX + b", aS.el, bS.el),
    ...ui.section("Expectation & variance", formula), readout)));

  const probs = () => { const t = S.w.reduce((a, b) => a + b, 0) || 1; return S.w.map(v => v / t); };
  const stats = (xs, ps) => { const m = xs.reduce((a, x, i) => a + x * ps[i], 0), ex2 = xs.reduce((a, x, i) => a + x * x * ps[i], 0); return { m, v: ex2 - m * m, ex2 }; };

  let G = null;
  function draw(ctx, w, hgt) {
    const ps = probs(), ys = S.xs.map(x => S.a * x + S.b), X = stats(S.xs, ps), Y = stats(ys, ps);
    const all = [...S.xs, ...ys], lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, pad = 36;
    const sx = v => pad + (v - lo) / (hi - lo) * (w - pad * 2), maxP = Math.max(...ps, 0.2), band = (hgt - 70) / 2;
    G = { sx, maxP, band, base: 30 + band, pad };
    const row = (vals, base, col, fill, st, label, drag) => {
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, base); ctx.lineTo(w - pad, base); ctx.stroke();
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(label, pad, base - band + 12);
      const bw = Math.max(8, Math.min(34, (w - pad * 2) / (hi - lo) * .6));
      vals.forEach((x, i) => {
        const hh = ps[i] / maxP * (band - 26);
        ctx.fillStyle = fill; ctx.strokeStyle = col; ctx.fillRect(sx(x) - bw / 2, base - hh, bw, hh); ctx.strokeRect(sx(x) - bw / 2, base - hh, bw, hh);
        if (drag) { ctx.fillStyle = col; ctx.fillRect(sx(x) - bw / 2, base - hh - 3, bw, 4); }
        ctx.fillStyle = C.ink2; ctx.font = `10px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(fmt(x, 3), sx(x), base + 12); ctx.fillText(fmt(ps[i], 2), sx(x), base - hh - 7); ctx.textAlign = "left";
      });
      // mean triangle (balance point) and ±σ bracket
      const m = sx(st.m), s = Math.sqrt(Math.max(0, st.v));
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(m, base + 2); ctx.lineTo(m - 8, base + 16); ctx.lineTo(m + 8, base + 16); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx(st.m - s), base + 22); ctx.lineTo(sx(st.m + s), base + 22); ctx.stroke();
      [st.m - s, st.m + s].forEach(v => { ctx.beginPath(); ctx.moveTo(sx(v), base + 17); ctx.lineTo(sx(v), base + 27); ctx.stroke(); });
    };
    row(S.xs, G.base, C.blue, C.fillBlue, X, "X", true);
    if (S.a !== 1 || S.b !== 0) row(ys, G.base + band + 10, C.green, C.fillAmber, Y, "Y = aX + b", false);
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => G ? S.xs.map((x, i) => ({
    hit: (px, py) => { const ps = probs(), hh = ps[i] / G.maxP * (G.band - 26); return Math.abs(px - G.sx(x)) < 16 && Math.abs(py - (G.base - hh)) < 12; },
    move: (px, py) => { const target = Math.max(0, Math.min(1, (G.base - py) / (G.band - 26) * G.maxP)); const ps = probs(); const others = 1 - ps[i]; if (target >= 0.99) return; const t = S.w.reduce((a, b) => a + b, 0) - S.w[i]; S.w[i] = others > 0 ? target * t / (1 - target) : 1; },
  })) : [], () => sync());

  function sync() {
    const ps = probs(), X = stats(S.xs, ps), f = v => fmt(v, 4).replace("−", "-");
    const g = v => fmt(v, 3).replace("−", "-");
    tex(formula, `\\begin{aligned} E[X] &= \\textstyle\\sum x\\,p(x) = ${g(X.m)} \\\\ E[X^2] &= ${g(X.ex2)} \\\\ \\operatorname{Var}(X) &= E[X^2] - E[X]^2 \\\\ &= ${g(X.v)} \\\\ E[aX + b] &= ${g(S.a * X.m + S.b)} \\\\ \\operatorname{Var}(aX + b) &= ${g(S.a * S.a * X.v)} \\end{aligned}`, true);
    readout.innerHTML = `<div><span class="k">σ</span> ${fmt(Math.sqrt(Math.max(0, X.v)), 4)}  <span class="k">▲ = mean (the balance point)</span>, bracket = ±σ</div>` +
      (S.p === 3 ? `<div class="k">The lottery's expected value is ${fmt(X.m, 3)}: on average you lose ${fmt(-X.m, 3)} per ticket, even though one ticket in a hundred wins big.</div>` : `<div class="k">Shifting by b moves the mean but not the spread. Scaling by a multiplies σ by |a|.</div>`);
    st.redraw();
  }
  sync();
});
