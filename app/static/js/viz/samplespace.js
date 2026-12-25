/* Probability basics: the 36 outcomes of two dice; pick events A and B and see unions, intersections and complements; simulate rolls. */
CM.register("samplespace", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const EVENTS = [
    { name: "Sum is 7", tex: "\\text{sum} = 7", f: (a, b) => a + b === 7 },
    { name: "Doubles", tex: "\\text{doubles}", f: (a, b) => a === b },
    { name: "At least one 6", tex: "\\text{a } 6", f: (a, b) => a === 6 || b === 6 },
    { name: "Sum ≥ 10", tex: "\\text{sum} \\ge 10", f: (a, b) => a + b >= 10 },
    { name: "First die even", tex: "\\text{1st even}", f: a => a % 2 === 0 },
    { name: "First > second", tex: "\\text{1st} > \\text{2nd}", f: (a, b) => a > b },
  ];
  const S = { A: 0, B: 2, op: 0, rolls: [], showSim: false };

  const stageEl = h("div", { class: "viz-stage" });
  const aChips = ui.chips(EVENTS.map(e => ({ label: e.name })), i => { S.A = i; sync(); }, 0);
  const bChips = ui.chips(EVENTS.map(e => ({ label: e.name })), i => { S.B = i; sync(); }, 2);
  const opChips = ui.chips([{ tex: "A" }, { tex: "B" }, { tex: "A \\cap B" }, { tex: "A \\cup B" }, { tex: "A^c" }, { tex: "A \\mid B" }], i => { S.op = i; sync(); });
  const simBtn = h("button", { class: "btn small primary", type: "button", onclick: () => { for (let k = 0; k < 100; k++) S.rolls.push([1 + (Math.random() * 6 | 0), 1 + (Math.random() * 6 | 0)]); sync(); } }, "Roll 100 times");
  const sim1 = h("button", { class: "btn small", type: "button", onclick: () => { S.rolls.push([1 + (Math.random() * 6 | 0), 1 + (Math.random() * 6 | 0)]); sync(); } }, "Roll once");
  const simReset = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.rolls = []; sync(); } }, "Reset");
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Event A", aChips.el), ...ui.section("Event B", bChips.el), ...ui.section("Show", opChips.el),
    ...ui.section("Probability", formula), ...ui.section("Simulate", h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, sim1, simBtn, simReset)), readout)));

  const inA = (a, b) => EVENTS[S.A].f(a, b), inB = (a, b) => EVENTS[S.B].f(a, b);
  const shown = (a, b) => [inA(a, b), inB(a, b), inA(a, b) && inB(a, b), inA(a, b) || inB(a, b), !inA(a, b), inA(a, b) && inB(a, b)][S.op];
  const pipLayout = { 1: [[.5, .5]], 2: [[.28, .28], [.72, .72]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.28, .28], [.72, .28], [.28, .72], [.72, .72]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.28, .25], [.72, .25], [.28, .5], [.72, .5], [.28, .75], [.72, .75]] };
  function die(ctx, x, y, s, n) { ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.strokeRect(x, y, s, s); ctx.fillStyle = C.ink; pipLayout[n].forEach(([px, py]) => { ctx.beginPath(); ctx.arc(x + px * s, y + py * s, s * .09, 0, 7); ctx.fill(); }); }

  function draw(ctx, w, hgt) {
    const cell = Math.min((w - 80) / 6, (hgt - 90) / 6), ox = (w - cell * 6) / 2 + 16, oy = 70;
    const counts = {}; S.rolls.forEach(([a, b]) => { const k = a * 10 + b; counts[k] = (counts[k] || 0) + 1; });
    for (let i = 1; i <= 6; i++) { die(ctx, ox + (i - 1) * cell + cell * .3, oy - cell * .5 - 6, cell * .4, i); die(ctx, ox - cell * .5 - 10, oy + (i - 1) * cell + cell * .3, cell * .4, i); }
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("second die →", ox, 14); ctx.fillText("first die ↓", 4, 14);
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      const x = ox + (b - 1) * cell, y = oy + (a - 1) * cell, on = shown(a, b), dim = S.op === 5 && !inB(a, b);
      ctx.fillStyle = dim ? C.rule : on ? (S.op === 1 ? C.fillAmber : S.op === 4 ? C.fillRed : C.fillBlue) : C.paper; ctx.globalAlpha = dim ? .35 : 1;
      ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4); ctx.globalAlpha = 1;
      ctx.strokeStyle = inA(a, b) ? C.blue : C.rule; ctx.lineWidth = inA(a, b) ? 2 : 1; ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
      if (inB(a, b)) { ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(x + 6, y + 6, cell - 12, cell - 12); ctx.setLineDash([]); }
      ctx.fillStyle = C.ink2; ctx.font = `${Math.round(cell * .2)}px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(`${a},${b}`, x + cell / 2, y + cell / 2 + 4);
      const c = counts[a * 10 + b]; if (c) { ctx.fillStyle = C.red; ctx.font = `600 ${Math.round(cell * .17)}px ${C.mono}`; ctx.fillText(`×${c}`, x + cell - 14, y + cell - 7); }
      ctx.textAlign = "left";
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    let nA = 0, nB = 0, nAB = 0, nS = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { nA += inA(a, b); nB += inB(a, b); nAB += inA(a, b) && inB(a, b); nS += shown(a, b); }
    const fr = (n, d) => { const g = (x, y) => y ? g(y, x % y) : x, k = g(n, d) || 1; return `\\tfrac{${n / k}}{${d / k}}`; };
    const lines = [`P(A) = ${fr(nA, 36)}`, `P(B) = ${fr(nB, 36)}`, `P(A \\cap B) = ${fr(nAB, 36)}`,
      `P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = \\tfrac{${nA} + ${nB} - ${nAB}}{36} = ${fr(nA + nB - nAB, 36)}`,
      `P(A^c) = 1 - P(A) = ${fr(36 - nA, 36)}`, nB ? `P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{${nAB}}{${nB}}` : "P(B) = 0"];
    tex(formula, lines[S.op], true);
    const indep = nAB * 36 === nA * nB;
    const n = S.rolls.length, hits = S.rolls.filter(([a, b]) => shown(a, b) && (S.op !== 5 || inB(a, b))).length, base = S.op === 5 ? S.rolls.filter(([a, b]) => inB(a, b)).length : n;
    readout.innerHTML = `<div><span class="k">outcomes shown</span> ${nS} of ${S.op === 5 ? nB : 36}</div>` +
      `<div class="k">A and B are ${indep ? "<b>independent</b>: P(A ∩ B) = P(A)·P(B)" : `<b>not independent</b>: P(A ∩ B) = ${fmt(nAB / 36, 3)} ≠ P(A)P(B) = ${fmt(nA * nB / 1296, 3)}`}.</div>` +
      (n ? `<div><span class="k">simulated</span> ${hits}/${base} = ${base ? fmt(hits / base, 3) : "–"} vs exact ${fmt(S.op === 5 ? nAB / (nB || 1) : nS / 36, 3)} <span class="k">(${n} rolls)</span></div>` : `<div class="k">Roll the dice: relative frequencies approach the exact probabilities (the law of large numbers).</div>`);
    st.redraw();
  }
  sync();
});
