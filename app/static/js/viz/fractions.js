/* Arithmetic & fractions: fraction bars for + and −, an area model for ×, "how many fit" for ÷,
   and a step-by-step order-of-operations evaluator. */
CM.register("fractions", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
  const ftex = ([n, d]) => d === 1 ? `${n}` : `${n < 0 ? "-" : ""}\\tfrac{${Math.abs(n)}}{${d}}`;

  const OPS = ["+", "−", "×", "÷"];
  const PRESETS = [
    { e: "20 − 3 × (4 − 1)² ÷ 9", steps: [
      ["20 − 3 × 3² ÷ 9", "Brackets first: 4 − 1 = 3"],
      ["20 − 3 × 9 ÷ 9", "Indices: 3² = 9"],
      ["20 − 27 ÷ 9", "× and ÷ left to right: 3 × 9 = 27"],
      ["20 − 3", "…then 27 ÷ 9 = 3"],
      ["17", "Finally subtract"]] },
    { e: "12 ÷ 3 × 2", steps: [
      ["4 × 2", "÷ and × have equal rank: go left to right, so 12 ÷ 3 first"],
      ["8", "Not 12 ÷ 6 = 2"]] },
    { e: "−2² + (−2)²", steps: [
      ["−4 + (−2)²", "The power binds tighter than the minus: −2² = −(2²)"],
      ["−4 + 4", "The bracket makes the base −2: (−2)² = 4"],
      ["0", "Add"]] },
    { e: "2 + 3 × (8 − 2 × 3)", steps: [
      ["2 + 3 × (8 − 6)", "Inside the bracket, × before −"],
      ["2 + 3 × 2", "Finish the bracket"],
      ["2 + 6", "× before +"],
      ["8", "Add"]] },
  ];
  const S = { mode: 0, a: 2, b: 3, c: 3, d: 4, p: 0, k: 0 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Change the fractions with the sliders"));
  const sum = h("div", { style: "font-size:1.05rem;min-height:2.6em" });
  const note = h("div", { class: "viz-readout" });
  const sl = (key, label, min) => ui.slider({ label, min, max: 12, step: 1, value: S[key], format: v => String(v), onInput: v => { S[key] = v; clamp(); sync(); } });
  const aS = sl("a", "a", 1), bS = sl("b", "b", 2), cS = sl("c", "c", 1), dS = sl("d", "d", 2);
  function clamp() {
    if (S.a > S.b) { S.a = S.b; aS.set(S.a); }
    if (S.c > S.d) { S.c = S.d; cS.set(S.c); }
  }
  const fracBox = h("div", {}, ...ui.section("Fractions a/b and c/d", aS.el, bS.el, cS.el, dS.el));
  const stepBtn = h("button", { class: "btn small", type: "button", onclick: () => { const st = PRESETS[S.p].steps; if (S.k < st.length) S.k++; sync(); } }, "Next step");
  const resetBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.k = 0; sync(); } }, "Start again");
  const presets = ui.chips(PRESETS.map((_, i) => ({ label: `Example ${i + 1}` })), i => { S.p = i; S.k = 0; sync(); });
  const orderBox = h("div", {}, ...ui.section("Expression", presets.el, h("div", { style: "display:flex;gap:.5rem;margin-top:.6rem" }, stepBtn, resetBtn)));
  const modes = ui.chips([...OPS.map(o => ({ label: `a/b ${o} c/d` })), { label: "Order of operations" }], i => { S.mode = i; S.k = 0; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modes.el), fracBox, orderBox, sum, note)));

  // ---- drawing ----
  function bar(ctx, x, y, U, parts, cells, color, { from = 0, label = "", hollowTo = 0, overlay = false } = {}) {
    // `cells` coloured cells of width U/parts starting at cell `from`; outline whole units up to hollowTo cells
    const cw = U / parts, H = 30;
    const total = Math.max(hollowTo, from + cells);
    ctx.lineWidth = 1;
    for (let i = 0; i < total; i++) {
      const filled = i >= from && i < from + cells;
      if (overlay && !filled) continue;
      ctx.fillStyle = filled ? color : C.paper;
      ctx.globalAlpha = filled ? 0.75 : 1;
      ctx.fillRect(x + i * cw, y, cw, H); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.ink3; ctx.strokeRect(x + i * cw + .5, y + .5, cw, H);
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    for (let u = 0; u * parts <= total; u++) { ctx.beginPath(); ctx.moveTo(x + u * U, y - 4); ctx.lineTo(x + u * U, y + H + 4); ctx.stroke(); }
    if (label) { ctx.fillStyle = C.ink; ctx.font = `italic 15px ${C.serif}`; ctx.fillText(label, x, y - 9); }
  }
  function draw(ctx, w, hgt) {
    const pad = 36;
    if (S.mode === 4) return drawOrder(ctx, w, hgt);
    const { a, b, c, d } = S;
    if (S.mode === 2) {  // area model
      const side = Math.min(w - 2 * pad, hgt - 2 * pad - 30), x0 = (w - side) / 2, y0 = pad + 20;
      for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) {
        const inA = i < a, inC = j < c;
        ctx.fillStyle = inA && inC ? C.purple : inA ? C.blue : inC ? C.red : C.paper;
        ctx.globalAlpha = inA && inC ? 0.8 : inA || inC ? 0.25 : 1;
        ctx.fillRect(x0 + i * side / b, y0 + j * side / d, side / b, side / d); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.strokeRect(x0 + i * side / b + .5, y0 + j * side / d + .5, side / b, side / d);
      }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, side, side);
      ctx.fillStyle = C.ink; ctx.font = `italic 15px ${C.serif}`;
      ctx.fillText(`${a}/${b} of the width`, x0, y0 - 10);
      ctx.save(); ctx.translate(x0 - 12, y0 + side); ctx.rotate(-Math.PI / 2); ctx.fillText(`${c}/${d} of the height`, 0, 0); ctx.restore();
      ctx.fillText(`overlap: ${a * c} of ${b * d} cells`, x0, y0 + side + 24);
      return;
    }
    const U = (w - 2 * pad) / 2.05, x = pad;
    const L = lcm(b, d), A = a * L / b, Cc = c * L / d;
    let y = pad + 26;
    bar(ctx, x, y, U, b, a, C.blue, { label: `${a}/${b}`, hollowTo: b }); y += 74;
    if (S.mode === 3) {  // how many c/d fit in a/b
      const q = (a / b) / (c / d), whole = Math.floor(q + 1e-9);
      bar(ctx, x, y, U, d, c, C.red, { label: `${c}/${d}`, hollowTo: d }); y += 74;
      const segW = U * c / d;
      ctx.fillStyle = C.ink; ctx.font = `italic 15px ${C.serif}`; ctx.fillText(`copies of ${c}/${d} laid along ${a}/${b}`, x, y - 9);
      ctx.fillStyle = C.blue; ctx.globalAlpha = .18; ctx.fillRect(x, y, U * a / b, 30); ctx.globalAlpha = 1;
      for (let k = 0; k * segW < U * a / b - 1e-6 && k < 40; k++) {
        const wSeg = Math.min(segW, U * a / b - k * segW);
        ctx.fillStyle = C.red; ctx.globalAlpha = wSeg < segW - 1e-6 ? 0.3 : 0.7; ctx.fillRect(x + k * segW + 1, y + 1, wSeg - 2, 28); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(x + k * segW + .5, y + .5, segW, 29);
      }
      ctx.fillStyle = C.ink; ctx.fillText(whole === q ? `exactly ${whole} copies fit` : `${whole} whole copies, plus part of one more`, x, y + 56);
      return;
    }
    bar(ctx, x, y, U, d, c, C.red, { label: `${c}/${d}`, hollowTo: d }); y += 74;
    ctx.fillStyle = C.ink; ctx.font = `italic 15px ${C.serif}`;
    if (S.mode === 0) {
      bar(ctx, x, y, U, L, A, C.blue, { label: `recut both into ${L}ths`, hollowTo: Math.max(L, A + Cc) });
      bar(ctx, x, y, U, L, Cc, C.red, { from: A, overlay: true });
    } else {
      const r = A - Cc;
      bar(ctx, x, y, U, L, A, C.blue, { label: `recut into ${L}ths, then take away ${Cc}`, hollowTo: L });
      const from = Math.max(0, r), n = Math.min(Cc, A);
      ctx.strokeStyle = C.red; ctx.lineWidth = 2;
      for (let i = from; i < from + n; i++) { const cx = x + i * U / L; ctx.beginPath(); ctx.moveTo(cx + 3, y + 3); ctx.lineTo(cx + U / L - 3, y + 27); ctx.stroke(); }
      if (r < 0) ctx.fillText(`${c}/${d} is bigger, so the answer is negative`, x, y + 56);
    }
  }
  function drawOrder(ctx, w, hgt) {
    const P = PRESETS[S.p], lines = [P.e, ...P.steps.slice(0, S.k).map(s => s[0])];
    ctx.textAlign = "center";
    const y0 = 70, gap = Math.min(64, (hgt - 120) / 6);
    lines.forEach((ln, i) => {
      const last = i === lines.length - 1;
      ctx.fillStyle = last ? C.ink : C.ink3;
      ctx.font = `${last ? "" : "italic "}${last ? 30 : 22}px ${C.serif}`;
      ctx.fillText(i ? `= ${ln}` : ln, w / 2, y0 + i * gap);
      if (i) { ctx.font = `italic 13px ${C.serif}`; ctx.fillStyle = C.blue; ctx.fillText(P.steps[i - 1][1], w / 2, y0 + i * gap - gap * 0.52); }
    });
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);

  function sync() {
    const m = S.mode, { a, b, c, d } = S;
    fracBox.style.display = m === 4 ? "none" : "";
    orderBox.style.display = m === 4 ? "" : "none";
    stageEl.querySelector(".viz-hint").textContent = m === 4 ? "Press Next step" : "Change the fractions with the sliders";
    presets.select(S.p);
    if (m === 4) {
      const P = PRESETS[S.p];
      tex(sum, S.k === P.steps.length ? `\\text{Answer: } ${P.steps.at(-1)[0].replace("−", "-")}` : `\\text{Step ${S.k} of ${P.steps.length}}`);
      note.innerHTML = `<div>Brackets → indices → × ÷ (left to right) → + − (left to right)</div>`;
    } else {
      const L = lcm(b, d);
      let s;
      if (m === 0) s = `\\tfrac{${a}}{${b}} + \\tfrac{${c}}{${d}} = \\tfrac{${a * L / b}}{${L}} + \\tfrac{${c * L / d}}{${L}} = ${ftex(fr(a * L / b + c * L / d, L))}`;
      if (m === 1) s = `\\tfrac{${a}}{${b}} - \\tfrac{${c}}{${d}} = \\tfrac{${a * L / b}}{${L}} - \\tfrac{${c * L / d}}{${L}} = ${ftex(fr(a * L / b - c * L / d, L))}`;
      if (m === 2) s = `\\tfrac{${a}}{${b}} \\times \\tfrac{${c}}{${d}} = \\tfrac{${a * c}}{${b * d}} = ${ftex(fr(a * c, b * d))}`;
      if (m === 3) s = `\\tfrac{${a}}{${b}} \\div \\tfrac{${c}}{${d}} = \\tfrac{${a}}{${b}} \\times \\tfrac{${d}}{${c}} = ${ftex(fr(a * d, b * c))}`;
      tex(sum, s);
      note.innerHTML = [
        `<div>Common denominator: lcm(${b}, ${d}) = ${L}</div><div class="k">a/b + c/d = (ad + bc)/bd also works; it just may need simplifying</div>`,
        `<div>Common denominator: lcm(${b}, ${d}) = ${L}</div><div class="k">Subtract the numerators, keep the denominator</div>`,
        `<div>Tops × tops, bottoms × bottoms</div><div class="k">${a} × ${c} shaded cells out of ${b} × ${d}</div>`,
        `<div>Dividing = multiplying by the reciprocal</div><div class="k">How many ${c}/${d}'s fit into ${a}/${b}?</div>`,
      ][m];
    }
    st.redraw();
  }
  sync();
});
