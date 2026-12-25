/* Induction: dominoes, plus picture proofs where the step k → k+1 is literally adding one more layer. */
CM.register("induction", root => {
  const { h, stage, colors, tex, ui, tween } = CM;
  const C = colors();
  const MODES = [
    { label: "Odd numbers", tex: "1 + 3 + \\cdots + (2n-1) = n^2", lhs: n => n * n, step: k => `\\underbrace{k^2}_{\\text{by } P(k)} + (2k+1) = (k+1)^2` },
    { label: "Triangle numbers", tex: "1 + 2 + \\cdots + n = \\tfrac{n(n+1)}{2}", lhs: n => n * (n + 1) / 2, step: k => `\\underbrace{\\tfrac{k(k+1)}{2}}_{\\text{by } P(k)} + (k+1) = \\tfrac{(k+1)(k+2)}{2}` },
    { label: "Powers of 2", tex: "1 + 2 + 4 + \\cdots + 2^{n-1} = 2^n - 1", lhs: n => 2 ** n - 1, step: k => `\\underbrace{2^k - 1}_{\\text{by } P(k)} + 2^k = 2^{k+1} - 1` },
    { label: "Dominoes", tex: "P(1),\\; P(k) \\Rightarrow P(k+1) \\\\ \\implies P(n) \\text{ for all } n", lhs: null, step: () => "" },
  ];
  const S = { mode: 0, n: 4, fall: 0, anim: null, base: true, stepOK: true, gap: 6 }; // gap: where the chain breaks

  const stageEl = h("div", { class: "viz-stage wide" });
  const modeChips = ui.chips(MODES.map(m => ({ label: m.label })), i => { S.mode = i; S.fall = 0; S.anim?.(); sync(); });
  const nS = ui.slider({ label: "n", min: 1, max: 10, step: 1, value: S.n, onInput: v => { S.n = v; S.fall = 0; sync(); } });
  const statement = h("div", { style: "font-size:1rem;overflow-x:auto" });
  const stepTex = h("div", { style: "font-size:.95rem;overflow-x:auto" });
  const push = h("button", { class: "btn small primary", type: "button", onclick: () => knock() }, "▶ Knock the first one over");
  const domBox = h("div", { style: "display:grid;gap:.4rem" },
    ui.toggle("Base case holds (P(1) is pushed)", true, v => { S.base = v; S.fall = 0; sync(); }),
    ui.toggle("Inductive step holds (each knocks the next)", true, v => { S.stepOK = v; S.fall = 0; sync(); }), push);
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.5" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Statement", modeChips.el, statement), ...ui.section("Size", nS.el),
    ...ui.section("Inductive step", stepTex), ...ui.section("Dominoes", domBox), readout)));

  function knock() {
    S.anim?.(); S.fall = 0;
    const gap = S.stepOK ? Infinity : S.gap;
    if (!S.base) { S.fall = 0; sync(); readout.innerHTML = "Nobody pushes the first domino, so nothing falls, however well-spaced the rest are. <b>No base case, no proof.</b>"; return; }
    const target = Math.min(12, gap);
    S.anim = tween([0], [target], 260 * target, ([v]) => { S.fall = v; st.redraw(); }, () => { S.anim = null; sync(); });
  }

  function draw(ctx, w, hgt) {
    const m = S.mode;
    if (m === 3) return drawDominoes(ctx, w, hgt);
    const n = S.n;
    if (m === 0) {
      // n×n square built from L-shaped layers: layer j has 2j−1 cells.
      const cell = Math.min((w - 60) / n, (hgt - 70) / n, 46), ox = (w - cell * n) / 2, oy = (hgt - cell * n) / 2 + 10;
      for (let j = 1; j <= n; j++) {
        // Layer j is an L: row j−1 (columns 0…j−1) plus column j−1 (rows 0…j−2): 2j − 1 cells.
        ctx.fillStyle = j === n ? C.fillAmber : j % 2 ? C.fillBlue : C.fillRed;
        const L = [];
        for (let b = 0; b < j; b++) L.push([b, j - 1]);
        for (let b = 0; b < j - 1; b++) L.push([j - 1, b]);
        for (const [x, y] of L) ctx.fillRect(ox + x * cell + 1, oy + y * cell + 1, cell - 2, cell - 2);
      }
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1;
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) ctx.strokeRect(ox + x * cell + 1, oy + y * cell + 1, cell - 2, cell - 2);
      ctx.fillStyle = C.ink; ctx.font = `13px ${C.serif}`; ctx.textAlign = "center";
      for (let j = 1; j <= n; j++) ctx.fillText(String(2 * j - 1), ox + (j - 0.5) * cell, oy - 8);
      ctx.fillText(`${n} × ${n} = ${n * n}`, w / 2, oy + n * cell + 22); ctx.textAlign = "left";
    } else if (m === 1) {
      // Staircase 1..n plus a rotated copy = n × (n+1) rectangle.
      const cell = Math.min((w - 60) / (n + 1), (hgt - 70) / n, 40), ox = (w - cell * (n + 1)) / 2, oy = (hgt - cell * n) / 2;
      for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) {
        const mine = c <= r; // row r has r+1 cells of the staircase
        ctx.fillStyle = mine ? (r === n - 1 ? C.fillAmber : C.fillBlue) : C.fillRed;
        ctx.globalAlpha = mine ? 1 : 0.55;
        ctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
        ctx.globalAlpha = 1; ctx.strokeStyle = C.ink3; ctx.strokeRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
      }
      ctx.fillStyle = C.ink; ctx.font = `13px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillText(`Two staircases make ${n} × ${n + 1} = ${n * (n + 1)}, so one is ${n * (n + 1) / 2}`, w / 2, oy + n * cell + 22); ctx.textAlign = "left";
    } else {
      // Powers of two as bars; the next bar equals everything before plus one.
      const total = 2 ** n, bw = (w - 80), unit = bw / total, y0 = hgt / 2 - 20;
      let x = 40;
      for (let j = 0; j < n; j++) {
        const len = 2 ** j * unit;
        ctx.fillStyle = j === n - 1 ? C.fillAmber : j % 2 ? C.fillBlue : C.fillRed;
        ctx.fillRect(x, y0, len, 40); ctx.strokeStyle = C.ink3; ctx.strokeRect(x, y0, len, 40);
        if (len > 22) { ctx.fillStyle = C.ink; ctx.font = `12px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(2 ** j), x + len / 2, y0 + 25); }
        x += len;
      }
      ctx.setLineDash([4, 3]); ctx.strokeStyle = C.ink; ctx.strokeRect(x, y0, unit, 40); ctx.setLineDash([]);
      ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.font = `13px ${C.serif}`;
      ctx.fillText(`${2 ** n - 1} + 1 (dashed) = ${2 ** n} = 2^${n}`, w / 2, y0 + 72); ctx.textAlign = "left";
      ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(40, y0 - 14); ctx.lineTo(40 + bw, y0 - 14); ctx.stroke();
      ctx.fillText(`2^${n} cells`, 40 + bw / 2 - 20, y0 - 20);
    }
  }
  function drawDominoes(ctx, w, hgt) {
    const N = 12, gap = (w - 80) / N, dh = Math.min(hgt * 0.42, gap * 2.2), dw = Math.max(8, gap * 0.22), base = hgt * 0.68;
    ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.moveTo(20, base); ctx.lineTo(w - 20, base); ctx.stroke();
    for (let i = 0; i < N; i++) {
      const x = 50 + i * gap, broken = !S.stepOK && i >= S.gap;
      const t = Math.max(0, Math.min(1, S.fall - i));
      const maxAng = i === N - 1 ? Math.PI / 2 : Math.asin(Math.min(1, (gap - dw) / dh)) * 0.98;
      const ang = t * maxAng;
      // gap in the chain: draw the domino too far away
      const xx = broken ? x + gap * 0.35 : x;
      ctx.save(); ctx.translate(xx + dw, base); ctx.rotate(ang);
      ctx.fillStyle = t > 0 ? C.fillAmber : C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5;
      ctx.fillRect(-dw, -dh, dw, dh); ctx.strokeRect(-dw, -dh, dw, dh);
      ctx.restore();
      ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillText(`P(${i + 1})`, xx + dw / 2, base + 20); ctx.textAlign = "left";
    }
    if (S.base) { ctx.fillStyle = C.red; ctx.font = `italic 14px ${C.serif}`; ctx.fillText("push →", 8, base - dh * 0.8); }
  }
  const st = stage(stageEl, draw);

  function sync() {
    const M = MODES[S.mode], n = S.n;
    tex(statement, `\\begin{gathered}P(n){:}\\\\ ${M.tex}\\end{gathered}`, true);
    domBox.hidden = domBox.previousElementSibling.hidden = S.mode !== 3;
    stepTex.hidden = stepTex.previousElementSibling.hidden = S.mode === 3;
    nS.el.hidden = nS.el.previousElementSibling.hidden = S.mode === 3;
    if (S.mode < 3) {
      tex(stepTex, M.step("k"), true);
      readout.innerHTML = `<div><b>Base case</b> n = 1: both sides equal ${M.lhs(1)}. ✓</div>` +
        `<div style="margin-top:.35rem"><b>Inductive step:</b> assume P(k), then add the next term. The new layer (amber) turns the picture for k into the picture for k + 1.</div>` +
        `<div class="k" style="margin-top:.35rem">Now n = ${n}: the total is ${M.lhs(n)}.</div>`;
    } else if (!S.anim) {
      readout.innerHTML = !S.base ? "Base case off: the first domino is never pushed."
        : !S.stepOK ? "Inductive step off: one domino is too far from the next. The chain stops there, and P(n) is only proved up to the gap."
        : "Both parts hold. Push the first domino and every one falls: P(n) is true for all n ≥ 1.";
    }
    st.redraw();
  }
  sync();
});
