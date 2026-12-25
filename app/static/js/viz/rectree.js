/* Recurrences: the recursion tree for T(n) = a·T(n/b) + n^d with per-level costs (master theorem); linear recurrences and their characteristic roots. */
CM.register("rectree", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const S = { mode: 0, a: 2, b: 2, d: 1, n: 64, c1: 1, c2: 1, x0: 0, x1: 1 };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Divide & conquer" }, { label: "Linear recurrence" }], i => { S.mode = i; sync(); });
  const presets = ui.chips([{ label: "Merge sort" }, { label: "Binary search" }, { label: "Karatsuba" }, { label: "Strassen" }, { label: "Naive mult." }], i => {
    [[2, 2, 1], [1, 2, 0], [3, 2, 1], [7, 2, 2], [4, 2, 1]][i].forEach((v, k) => { S["abd"[k]] = v; [aS, bS, dS][k].set(v); }); sync();
  });
  const aS = ui.slider({ label: "a", min: 1, max: 8, step: 1, value: S.a, onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: 2, max: 4, step: 1, value: S.b, onInput: v => { S.b = v; sync(); } });
  const dS = ui.slider({ label: "d", min: 0, max: 3, step: 0.5, value: S.d, onInput: v => { S.d = v; sync(); } });
  const dcBox = h("div", { style: "display:grid;gap:.4rem" }, presets.el, aS.el, bS.el, dS.el);
  const linPresets = ui.chips([{ label: "Fibonacci" }, { label: "aₙ = 5aₙ₋₁ − 6aₙ₋₂" }, { label: "Repeated root" }, { label: "Hanoi: 2ⁿ − 1" }], i => {
    [[1, 1, 0, 1], [5, -6, 1, 4], [4, -4, 1, 6], [3, -2, 0, 1]][i].forEach((v, k) => { S[["c1", "c2", "x0", "x1"][k]] = v; [c1S, c2S, x0S, x1S][k].set(v); }); sync();
  });
  const c1S = ui.slider({ label: "c_1", min: -4, max: 6, step: 1, value: S.c1, onInput: v => { S.c1 = v; sync(); } });
  const c2S = ui.slider({ label: "c_2", min: -9, max: 6, step: 1, value: S.c2, onInput: v => { S.c2 = v; sync(); } });
  const x0S = ui.slider({ label: "a_0", min: -3, max: 6, step: 1, value: S.x0, onInput: v => { S.x0 = v; sync(); } });
  const x1S = ui.slider({ label: "a_1", min: -3, max: 9, step: 1, value: S.x1, onInput: v => { S.x1 = v; sync(); } });
  const linBox = h("div", { style: "display:grid;gap:.4rem" }, linPresets.el, c1S.el, c2S.el, x0S.el, x1S.el);
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Recurrence", dcBox), ...ui.section("Coefficients", linBox),
    ...ui.section("Solution", formula), readout)));

  function master() {
    const { a, b, d } = S, crit = Math.log(a) / Math.log(b), eps = 1e-9;
    if (d < crit - eps) return { cs: 1, ans: `\\Theta(n^{\\log_{${b}} ${a}}) = \\Theta(n^{${fmt(crit, 3)}})`, why: `d = ${d} < log_b a = ${fmt(crit, 3)}: the leaves dominate (cost grows down the tree).` };
    if (Math.abs(d - crit) < eps) return { cs: 2, ans: d === 0 ? "\\Theta(\\log n)" : d === 1 ? "\\Theta(n\\log n)" : `\\Theta(n^{${d}}\\log n)`, why: `d = log_b a = ${fmt(crit, 3)}: every level costs the same, and there are log_b n levels.` };
    return { cs: 3, ans: `\\Theta(n^{${d}})`, why: `d = ${d} > log_b a = ${fmt(crit, 3)}: the root dominates (cost shrinks down the tree).` };
  }

  function draw(ctx, w, hgt) {
    if (S.mode === 0) {
      const { a, b, d } = S, levels = Math.min(5, Math.floor(Math.log(S.n) / Math.log(b)) + 1), tw = w * 0.66, lh = (hgt - 50) / levels;
      for (let L = 0; L < levels; L++) {
        const count = a ** L, size = S.n / b ** L, y = 30 + L * lh, per = size ** d, levelCost = count * per;
        const shown = Math.min(count, 32), nodeW = Math.min(46, tw / shown - 3);
        for (let k = 0; k < shown; k++) {
          const x = 10 + (k + .5) * tw / shown;
          if (L > 0) { const ps = Math.min(a ** (L - 1), 32), px = 10 + (Math.floor(k * ps / shown) + .5) * tw / ps; ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, y - lh + 13); ctx.lineTo(x, y - 11); ctx.stroke(); }
          ctx.fillStyle = C.fillBlue; ctx.strokeStyle = C.blue; ctx.lineWidth = 1;
          ctx.fillRect(x - nodeW / 2, y - 11, nodeW, 22); ctx.strokeRect(x - nodeW / 2, y - 11, nodeW, 22);
          if (nodeW > 26) { ctx.fillStyle = C.ink; ctx.font = `10px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(fmt(size, 2), x, y + 4); ctx.textAlign = "left"; }
        }
        if (count > shown) { ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.fillText(`(${count} nodes)`, 10, y + 26); }
        // level cost bar
        const maxCost = Math.max(...Array.from({ length: levels }, (_, i) => a ** i * (S.n / b ** i) ** d)), bx = tw + 30, bw = w - bx - 20;
        ctx.fillStyle = C.fillAmber; ctx.fillRect(bx, y - 9, bw * levelCost / maxCost, 18); ctx.strokeStyle = C.amber; ctx.strokeRect(bx, y - 9, bw * levelCost / maxCost, 18);
        ctx.fillStyle = C.ink; ctx.font = `11px ${C.mono}`; ctx.fillText(`${fmt(levelCost, 4)}`, bx + 4, y + 22);
      }
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(`subproblem sizes (n = ${S.n})`, 10, 14); ctx.fillText("cost per level", w * 0.66 + 30, 14);
      return;
    }
    const N = 14, seq = terms(N), pad = 40, max = Math.max(...seq.map(Math.abs), 1), bw = (w - pad * 2) / N;
    const Y = v => hgt / 2 - (Math.sign(v) * Math.log10(1 + Math.abs(v)) / Math.log10(1 + max)) * (hgt / 2 - pad);
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(pad, hgt / 2); ctx.lineTo(w - pad, hgt / 2); ctx.stroke();
    seq.forEach((v, i) => {
      const x = pad + i * bw; ctx.fillStyle = v >= 0 ? C.fillBlue : C.fillRed; ctx.strokeStyle = v >= 0 ? C.blue : C.red;
      ctx.fillRect(x + 2, Math.min(Y(v), hgt / 2), bw - 4, Math.abs(Y(v) - hgt / 2)); ctx.strokeRect(x + 2, Math.min(Y(v), hgt / 2), bw - 4, Math.abs(Y(v) - hgt / 2));
      ctx.fillStyle = C.ink; ctx.font = `10px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(Math.abs(v) < 1e7 ? String(v) : v.toExponential(1), x + bw / 2, v >= 0 ? Y(v) - 5 : Y(v) + 13);
      ctx.fillStyle = C.ink3; ctx.fillText(`a${sub(i)}`, x + bw / 2, hgt - 12); ctx.textAlign = "left";
    });
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("terms (signed log scale)", pad, 18);
  }
  const terms = N => { const t = [S.x0, S.x1]; for (let n = 2; n < N; n++) t.push(S.c1 * t[n - 1] + S.c2 * t[n - 2]); return t; };
  const sub = k => String(k).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);
  const st = stage(stageEl, draw);

  function sync() {
    dcBox.hidden = dcBox.previousElementSibling.hidden = S.mode !== 0;
    linBox.hidden = linBox.previousElementSibling.hidden = S.mode !== 1;
    const f = v => fmt(v, 4).replace("−", "-");
    if (S.mode === 0) {
      const m = master();
      tex(formula, `\\begin{aligned} T(n) &= ${S.a === 1 ? "" : S.a}T(n/${S.b}) + ${S.d === 0 ? "1" : S.d === 1 ? "n" : `n^{${S.d}}`} \\\\ \\Rightarrow T(n) &= ${m.ans} \\end{aligned}`, true);
      readout.innerHTML = `<div><b>Master theorem, case ${m.cs}.</b> ${m.why}</div><div class="k">Level i has aⁱ subproblems of size n/bⁱ, costing aⁱ(n/bⁱ)ᵈ = nᵈ(a/bᵈ)ⁱ in total, a geometric series with ratio a/bᵈ = ${fmt(S.a / S.b ** S.d, 3)}.</div>`;
    } else {
      const { c1, c2 } = S, disc = c1 * c1 + 4 * c2;
      let sol, note;
      if (c2 === 0) { sol = `a_n = ${f(S.x1)}\\cdot ${f(c1)}^{n-1}\\ (n \\ge 1)`; note = "First-order: geometric growth."; }
      else if (disc > 0) {
        const r1 = (c1 + Math.sqrt(disc)) / 2, r2 = (c1 - Math.sqrt(disc)) / 2, B = (S.x1 - r1 * S.x0) / (r2 - r1), A = S.x0 - B;
        sol = `r^2 = ${f(c1)}r + ${f(c2)} \\Rightarrow r = ${f(r1)}, ${f(r2)} \\\\ a_n = ${f(A)}\\,(${f(r1)})^n + ${f(B)}\\,(${f(r2)})^n`;
        note = Math.abs(r1) > Math.abs(r2) ? `For large n, aₙ ≈ ${fmt(A, 3)}·${fmt(r1, 4)}ⁿ: the dominant root wins.` : "";
      } else if (disc === 0) {
        const r = c1 / 2, A = S.x0, B = r ? (S.x1 - r * S.x0) / r : 0;
        sol = `r^2 = ${f(c1)}r + ${f(c2)} \\Rightarrow r = ${f(r)} \\text{ (repeated)} \\\\ a_n = (${f(A)} + ${f(B)}\\,n)(${f(r)})^n`; note = "A repeated root gives the extra factor n.";
      } else { const mod = Math.sqrt(-c2), th = Math.atan2(Math.sqrt(-disc) / 2, c1 / 2); sol = `r = ${f(c1 / 2)} \\pm ${f(Math.sqrt(-disc) / 2)}i,\\ |r| = ${f(mod)} \\\\ a_n = ${f(mod)}^n(A\\cos ${f(th)}n + B\\sin ${f(th)}n)`; note = "Complex roots make the terms oscillate in sign."; }
      tex(formula, `\\begin{gathered} a_n = ${f(c1)}a_{n-1} ${c2 < 0 ? "-" : "+"} ${f(Math.abs(c2))}a_{n-2} \\\\ ${sol} \\end{gathered}`, true);
      readout.innerHTML = `<div><span class="k">terms</span> ${terms(10).join(", ")}, …</div><div class="k">${note} Guess aₙ = rⁿ to get the characteristic equation r² = c₁r + c₂, the same idea as for second-order ODEs.</div>`;
    }
    st.redraw();
  }
  sync();
});
