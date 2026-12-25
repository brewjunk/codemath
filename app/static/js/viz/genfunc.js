/* Generating functions: see coefficients of classic series, count coin change by multiplying polynomials, and dice-sum distributions. */
CM.register("genfunc", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const D = 30;  // max degree shown
  const mulTrunc = (a, b, deg = D) => { const out = Array(deg + 1).fill(0); a.forEach((x, i) => { if (!x) return; b.forEach((y, j) => { if (i + j <= deg) out[i + j] += x * y; }); }); return out; };
  const SERIES = [
    { tex: "\\frac{1}{1 - x}", gen: () => Array(D + 1).fill(1), seq: "1, 1, 1, \\dots", note: "Geometric series: aₙ = 1." },
    { tex: "\\frac{1}{(1 - x)^2}", gen: () => Array.from({ length: D + 1 }, (_, n) => n + 1), seq: "1, 2, 3, \\dots", note: "Differentiate 1/(1−x): aₙ = n + 1." },
    { tex: "\\frac{1}{1 - 2x}", gen: () => Array.from({ length: D + 1 }, (_, n) => 2 ** n), seq: "1, 2, 4, 8, \\dots", note: "Substitute 2x: aₙ = 2ⁿ." },
    { tex: "\\frac{x}{1 - x - x^2}", gen: () => { const a = [0, 1]; for (let n = 2; n <= D; n++) a.push(a[n - 1] + a[n - 2]); return a; }, seq: "0, 1, 1, 2, 3, 5, \\dots", note: "Fibonacci: the recurrence aₙ = aₙ₋₁ + aₙ₋₂ becomes A(x)(1 − x − x²) = x." },
    { tex: "(1 + x)^{8}", gen: () => { let p = [1]; for (let k = 0; k < 8; k++) p = mulTrunc(p, [1, 1]); return [...p, ...Array(D + 1 - p.length).fill(0)]; }, seq: "\\binom 80, \\binom 81, \\dots", note: "Binomial theorem: aₙ = C(8, n), a row of Pascal's triangle." },
    { tex: "\\frac{1 - 2x}{(1 - x)(1 - 3x)}", gen: () => Array.from({ length: D + 1 }, (_, n) => (3 ** n + 1) / 2), seq: "1, 2, 5, 14, 41, \\dots", note: "Partial fractions give ½·1/(1−x) + ½·1/(1−3x), so aₙ = (3ⁿ + 1)/2." },
  ];
  const COINS = [1, 2, 5, 10, 20];
  const S = { mode: 0, s: 0, coins: [1, 2, 5], target: 12, dice: 2, hover: null };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Series" }, { label: "Making change" }, { label: "Dice sums" }], i => { S.mode = i; sync(); });
  const sChips = ui.chips(SERIES.map(s => ({ tex: s.tex })), i => { S.s = i; sync(); });
  const coinBox = h("div", { style: "display:flex;gap:.3rem;flex-wrap:wrap" });
  const tS = ui.slider({ label: "n", min: 0, max: D, step: 1, value: S.target, onInput: v => { S.target = v; sync(); } });
  const changeBox = h("div", { style: "display:grid;gap:.5rem" }, coinBox, tS.el);
  const dS = ui.slider({ label: "k", min: 1, max: 5, step: 1, value: S.dice, onInput: v => { S.dice = v; sync(); } });
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Generating function", sChips.el), ...ui.section("Coins", changeBox),
    ...ui.section("Number of dice", dS.el), ...ui.section("Algebra", formula), readout)));

  function coeffs() {
    if (S.mode === 0) return SERIES[S.s].gen();
    if (S.mode === 1) return S.coins.reduce((p, c) => mulTrunc(p, Array.from({ length: D + 1 }, (_, i) => i % c === 0 ? 1 : 0)), [1, ...Array(D).fill(0)]);
    let p = [1]; for (let k = 0; k < S.dice; k++) p = mulTrunc(p, [0, 1, 1, 1, 1, 1, 1], 30); return [...p, ...Array(Math.max(0, D + 1 - p.length)).fill(0)];
  }

  function draw(ctx, w, hgt) {
    const a = coeffs(), n = S.mode === 2 ? Math.min(D, 6 * S.dice) + 1 : S.mode === 0 ? 16 : D + 1, pad = 36, bw = (w - pad * 2) / n;
    const max = Math.max(...a.slice(0, n)), logScale = S.mode === 0 && max > 200;
    const Y = v => hgt - pad - (logScale ? Math.log10(1 + v) / Math.log10(1 + max) : v / (max || 1)) * (hgt - pad * 2 - 14);
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(pad, hgt - pad); ctx.lineTo(w - pad, hgt - pad); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const x = pad + i * bw, hl = (S.mode === 1 && i === S.target) || S.hover === i;
      ctx.fillStyle = hl ? C.fillRed : C.fillBlue; ctx.strokeStyle = hl ? C.red : C.blue; ctx.lineWidth = 1;
      ctx.fillRect(x + 1, Y(a[i]), bw - 2, hgt - pad - Y(a[i])); ctx.strokeRect(x + 1, Y(a[i]), bw - 2, hgt - pad - Y(a[i]));
      ctx.fillStyle = C.ink3; ctx.font = `10px ${C.mono}`; ctx.textAlign = "center";
      if (n <= 31 && (i % (n > 20 ? 5 : 1) === 0)) ctx.fillText(String(i), x + bw / 2, hgt - pad + 13);
      if (bw > 16 && a[i] && (a[i] < 1e4)) { ctx.fillStyle = C.ink; ctx.fillText(fmt(a[i], 3), x + bw / 2, Y(a[i]) - 4); }
    }
    ctx.textAlign = "left"; ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(S.mode === 2 ? "coefficient of xˢ = ways to roll a total of s" : S.mode === 1 ? "coefficient of xⁿ = ways to make n" : `coefficients aₙ${logScale ? " (log scale)" : ""}`, pad, 18);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("mousemove", e => { const r = st.canvas.getBoundingClientRect(), n = S.mode === 2 ? Math.min(D, 6 * S.dice) + 1 : S.mode === 0 ? 16 : D + 1, i = Math.floor((e.clientX - r.left - 36) / ((r.width - 72) / n)); S.hover = i >= 0 && i < n ? i : null; sync(); });

  function sync() {
    sChips.el.hidden = sChips.el.previousElementSibling.hidden = S.mode !== 0;
    changeBox.hidden = changeBox.previousElementSibling.hidden = S.mode !== 1;
    dS.el.hidden = dS.el.previousElementSibling.hidden = S.mode !== 2;
    coinBox.innerHTML = "";
    COINS.forEach(c => coinBox.append(h("button", { type: "button", class: `chip${S.coins.includes(c) ? " on" : ""}`, onclick: () => { S.coins = S.coins.includes(c) ? (S.coins.length > 1 ? S.coins.filter(x => x !== c) : S.coins) : [...S.coins, c].sort((x, y) => x - y); sync(); } }, `${c}¢`)));
    const a = coeffs();
    if (S.mode === 0) {
      const sp = SERIES[S.s];
      tex(formula, `\\begin{aligned} ${sp.tex} &= \\sum_{n\\ge0} a_nx^n \\\\ (a_n) &= ${sp.seq} \\end{aligned}`, true);
      readout.innerHTML = `<div class="k">${sp.note}</div>` + (S.hover !== null ? `<div><span class="k">a${sub(S.hover)}</span> ${a[S.hover]}</div>` : "");
    } else if (S.mode === 1) {
      tex(formula, `\\begin{gathered} ${S.coins.map(c => `\\frac{1}{1 - x^{${c}}}`).join(" \\cdot ")} \\\\ [x^{${S.target}}] = ${a[S.target]} \\end{gathered}`, true);
      readout.innerHTML = `<div><span class="k">ways to make ${S.target}¢ from ${S.coins.join("¢, ")}¢</span> ${a[S.target]}</div>` +
        `<div class="k">Each factor 1 + x^c + x^{2c} + … means “use this coin 0, 1, 2, … times”. Multiplying adds up the exponents, so the coefficient of xⁿ counts the combinations.</div>`;
    } else {
      const tot = 6 ** S.dice, s = S.hover ?? Math.round(3.5 * S.dice);
      tex(formula, `(x + x^2 + \\cdots + x^6)^{${S.dice}}`, true);
      readout.innerHTML = `<div><span class="k">total ${s}</span> ${a[s] ?? 0} of ${tot} outcomes = ${fmt((a[s] ?? 0) / tot, 4)}</div><div class="k">Hover a bar. More dice give a more bell-shaped distribution (the central limit theorem).</div>`;
    }
    st.redraw();
  }
  const sub = k => String(k).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);
  sync();
});
