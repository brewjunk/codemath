/* Sequences & sums: terms as bars, the running partial sum as a line; arithmetic, geometric or a custom formula. */
CM.register("sequences", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const S = { kind: 0, a: 2, d: 3, r: 0.5, n: 10, pairs: false };

  const stageEl = h("div", { class: "viz-stage" });
  const kindChips = ui.chips([{ label: "Arithmetic" }, { label: "Geometric" }, { label: "Squares k²" }, { label: "Harmonic 1/k" }], i => { S.kind = i; sync(); });
  const aS = ui.slider({ label: "a", min: -5, max: 10, step: 0.5, value: S.a, onInput: v => { S.a = v; sync(); } });
  const dS = ui.slider({ label: "d", min: -3, max: 5, step: 0.5, value: S.d, onInput: v => { S.d = v; sync(); } });
  const rS = ui.slider({ label: "r", min: -1.5, max: 2, step: 0.05, value: S.r, onInput: v => { S.r = v; sync(); } });
  const nS = ui.slider({ label: "n", min: 1, max: 40, step: 1, value: S.n, onInput: v => { S.n = v; sync(); } });
  const pairT = ui.toggle("Gauss's pairing trick", false, v => { S.pairs = v; sync(); });
  const params = h("div", { style: "display:grid;gap:.5rem" }, aS.el, dS.el, rS.el, pairT);
  const formula = h("div", { style: "font-size:1rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Sequence", kindChips.el), ...ui.section("Parameters", params), ...ui.section("Terms", nS.el),
    ...ui.section("Sum", formula), readout)));

  const term = k => [S.a + (k - 1) * S.d, S.a * S.r ** (k - 1), k * k, 1 / k][S.kind]; // k = 1..n

  function draw(ctx, w, hgt) {
    const n = S.n, terms = Array.from({ length: n }, (_, i) => term(i + 1));
    let run = 0; const sums = terms.map(t => run += t);
    const lo = Math.min(0, ...terms, ...sums), hi = Math.max(0.5, ...terms, ...sums), pad = 34, bw = (w - pad * 2) / n;
    const Y = v => hgt - pad - (v - lo) / (hi - lo || 1) * (hgt - pad * 2);
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(w - pad, Y(0)); ctx.stroke();
    terms.forEach((t, i) => {
      const x = pad + i * bw;
      ctx.fillStyle = S.pairs && S.kind === 0 && i >= Math.ceil(n / 2) ? C.fillAmber : C.fillBlue;
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1;
      ctx.fillRect(x + 1, Math.min(Y(t), Y(0)), bw - 2, Math.abs(Y(t) - Y(0))); ctx.strokeRect(x + 1, Math.min(Y(t), Y(0)), bw - 2, Math.abs(Y(t) - Y(0)));
      if (bw > 22 && n <= 20) { ctx.fillStyle = C.ink; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(fmt(t, 2), x + bw / 2, t >= 0 ? Y(t) - 4 : Y(t) + 12); }
    });
    ctx.textAlign = "left";
    ctx.strokeStyle = C.red; ctx.lineWidth = 2.2; ctx.beginPath();
    sums.forEach((s, i) => { const x = pad + (i + .5) * bw; i ? ctx.lineTo(x, Y(s)) : ctx.moveTo(x, Y(s)); }); ctx.stroke();
    sums.forEach((s, i) => { ctx.beginPath(); ctx.arc(pad + (i + .5) * bw, Y(s), 3, 0, 7); ctx.fillStyle = C.red; ctx.fill(); });
    if (S.kind === 1 && Math.abs(S.r) < 1) { const L = S.a / (1 - S.r); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.green; ctx.beginPath(); ctx.moveTo(pad, Y(L)); ctx.lineTo(w - pad, Y(L)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.green; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(`limit ${fmt(L, 3)}`, w - pad - 70, Y(L) - 6); }
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("bars: terms aₖ   ·   red: partial sums Sₖ", pad, 18);
  }
  const st = stage(stageEl, draw);

  function sync() {
    aS.el.hidden = S.kind > 1; dS.el.hidden = S.kind !== 0; rS.el.hidden = S.kind !== 1; pairT.hidden = S.kind !== 0;
    params.previousElementSibling.hidden = params.hidden = S.kind > 1;
    const n = S.n; let sum = 0; for (let k = 1; k <= n; k++) sum += term(k);
    const f = v => fmt(v, 4).replace("−", "-");
    const forms = [
      `\\sum_{k=1}^{${n}} \\big(${f(S.a)} + (k-1)\\cdot ${f(S.d)}\\big) = \\frac{n}{2}\\big(2a + (n-1)d\\big) = \\frac{${n}}{2}\\big(${f(2 * S.a)} + ${f((n - 1) * S.d)}\\big) = ${f(sum)}`,
      Math.abs(S.r - 1) < 1e-9 ? `\\sum_{k=1}^{${n}} ${f(S.a)} = ${f(sum)}` : `\\sum_{k=1}^{${n}} ${f(S.a)}\\,(${f(S.r)})^{k-1} = a\\,\\frac{1 - r^n}{1 - r} = ${f(sum)}`,
      `\\sum_{k=1}^{${n}} k^2 = \\frac{n(n+1)(2n+1)}{6} = ${f(sum)}`,
      `\\sum_{k=1}^{${n}} \\frac1k = H_{${n}} \\approx ${f(sum)} \\quad(\\approx \\ln n + 0.577)`,
    ];
    tex(formula, forms[S.kind], true);
    const notes = [
      S.pairs ? `Pair the first and last terms: each pair sums to a₁ + aₙ = ${fmt(term(1) + term(n), 3)}, and there are n/2 = ${fmt(n / 2, 1)} pairs.` : `Each term adds d = ${fmt(S.d)}. Partial sums grow like n² (a parabola).`,
      Math.abs(S.r) < 1 ? `|r| < 1: the terms shrink and the sum converges to a/(1 − r) = ${fmt(S.a / (1 - S.r), 4)}.` : `|r| ≥ 1: the terms don't shrink, so the infinite sum diverges.`,
      `Squares grow like n³/3. Check: ${n}³/3 ≈ ${fmt(n ** 3 / 3, 1)}.`,
      `The terms → 0 but the sum still diverges, just very slowly (like ln n).`,
    ];
    readout.innerHTML = `<div><span class="k">a${sub(n)}</span> = ${fmt(term(n), 4)}  <span class="k">S${sub(n)}</span> = ${fmt(sum, 4)}</div><div class="k">${notes[S.kind]}</div>`;
    st.redraw();
  }
  const sub = k => String(k).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);
  sync();
});
