/* Equations & inequalities: a balance that does the same to both sides, an inequality solved onto a
   number line (watch the flip), and |x − a| < r as a band around a. */
CM.register("balance", root => {
  const { h, stage, colors, tex, ui, fmt } = CM;
  const C = colors();
  const EQS = [
    { steps: [["3x + 5", "20", ""], ["3x", "15", "− 5 from both sides"], ["x", "5", "÷ 3 on both sides"]] },
    { steps: [["5 − 2x", "11", ""], ["−2x", "6", "− 5 from both sides"], ["x", "−3", "÷ (−2) on both sides"]] },
    { steps: [["(x + 4)/3", "2x − 7", ""], ["x + 4", "6x − 21", "× 3 on both sides"], ["4", "5x − 21", "− x from both sides"], ["25", "5x", "+ 21 on both sides"], ["5", "x", "÷ 5 on both sides"]] },
    { steps: [["4(x − 2)", "2x + 6", ""], ["4x − 8", "2x + 6", "expand the bracket"], ["2x − 8", "6", "− 2x from both sides"], ["2x", "14", "+ 8 on both sides"], ["x", "7", "÷ 2 on both sides"]] },
  ];
  const RELS = ["<", "≤", ">", "≥"], FLIP = { "<": ">", "≤": "≥", ">": "<", "≥": "≤" };
  const S = { mode: 0, e: 0, k: 0, a: -3, b: 4, c: 10, rel: 2, ca: 3, r: 2, strict: true };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, ""));
  const title = h("div", { style: "font-size:1.05rem;min-height:2.6em" });
  const note = h("div", { class: "viz-readout" });
  const int = v => fmt(v, 0);
  const next = h("button", { class: "btn small", type: "button", onclick: () => { if (S.k < EQS[S.e].steps.length - 1) S.k++; sync(); } }, "Next step");
  const again = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.k = 0; sync(); } }, "Start again");
  const eqChips = ui.chips(EQS.map((_, i) => ({ label: `Equation ${i + 1}` })), i => { S.e = i; S.k = 0; sync(); });
  const aS = ui.slider({ label: "a", min: -5, max: 5, step: 1, value: S.a, format: int, onInput: v => { S.a = v || (S.a > 0 ? -1 : 1); if (!v) aS.set(S.a); sync(); } });
  const bS = ui.slider({ label: "b", min: -9, max: 9, step: 1, value: S.b, format: int, onInput: v => { S.b = v; sync(); } });
  const cS = ui.slider({ label: "c", min: -12, max: 12, step: 1, value: S.c, format: int, onInput: v => { S.c = v; sync(); } });
  const relChips = ui.chips(RELS.map(r => ({ label: r })), i => { S.rel = i; sync(); }, S.rel);
  const caS = ui.slider({ label: "a", min: -5, max: 5, step: 0.5, value: S.ca, onInput: v => { S.ca = v; sync(); } });
  const rS = ui.slider({ label: "r", min: 0.5, max: 5, step: 0.5, value: S.r, onInput: v => { S.r = v; sync(); } });
  const boxes = [
    h("div", {}, ...ui.section("Equation", eqChips.el, h("div", { style: "display:flex;gap:.5rem;margin-top:.6rem" }, next, again))),
    h("div", {}, ...ui.section("ax + b ? c", relChips.el, aS.el, bS.el, cS.el)),
    h("div", {}, ...ui.section("|x − a| < r", caS.el, rS.el, ui.toggle("Strict (<), not ≤", true, v => { S.strict = v; sync(); }))),
  ];
  const modes = ui.chips([{ label: "Balance" }, { label: "Inequality" }, { label: "Absolute value" }], i => { S.mode = i; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), ...boxes, title, note)));

  function numberLine(ctx, w, y, lo, hi, opts) {
    const pad = 30, sx = v => pad + (v - lo) / (hi - lo) * (w - 2 * pad);
    if (opts.shade) {
      for (const [a, b] of opts.shade) {
        ctx.fillStyle = C.blue; ctx.globalAlpha = .3;
        const xa = Math.max(pad - 10, sx(a)), xb = Math.min(w - pad + 10, sx(b));
        ctx.fillRect(xa, y - 9, xb - xa, 18); ctx.globalAlpha = 1;
      }
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pad - 12, y); ctx.lineTo(w - pad + 12, y); ctx.stroke();
    ctx.font = `12px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.textAlign = "center";
    for (let t = Math.ceil(lo); t <= hi; t++) { ctx.beginPath(); ctx.moveTo(sx(t), y - 5); ctx.lineTo(sx(t), y + 5); ctx.stroke(); if (t % 2 === 0 || hi - lo < 14) ctx.fillText(fmt(t, 0), sx(t), y + 24); }
    for (const [v, filled] of opts.dots || []) {
      ctx.beginPath(); ctx.arc(sx(v), y, 7, 0, 7); ctx.fillStyle = filled ? C.blue : C.paper; ctx.fill(); ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.textAlign = "left";
    return sx;
  }
  function draw(ctx, w, hgt) {
    ctx.textAlign = "center";
    if (S.mode === 0) {
      const st = EQS[S.e].steps[S.k], cx = w / 2, by = hgt * 0.52;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, by); ctx.lineTo(cx - 26, by + 70); ctx.lineTo(cx + 26, by + 70); ctx.closePath(); ctx.stroke();  // stand
      ctx.beginPath(); ctx.moveTo(cx - w * 0.36, by); ctx.lineTo(cx + w * 0.36, by); ctx.stroke();  // beam, always level
      for (const [side, txt] of [[-1, st[0]], [1, st[1]]]) {
        const px = cx + side * w * 0.3;
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px - 50, by); ctx.lineTo(px - 70, by - 46); ctx.moveTo(px + 50, by); ctx.lineTo(px + 70, by - 46); ctx.stroke();
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 80, by - 46); ctx.lineTo(px + 80, by - 46); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = `${S.k === EQS[S.e].steps.length - 1 ? "600 " : ""}28px ${C.serif}`; ctx.fillText(txt, px, by - 60);
      }
      ctx.font = `italic 16px ${C.serif}`; ctx.fillStyle = C.blue;
      if (st[2]) ctx.fillText(st[2], cx, by - 130);
      ctx.fillStyle = C.ink3; ctx.font = `italic 14px ${C.serif}`;
      EQS[S.e].steps.slice(0, S.k).forEach((s, i) => ctx.fillText(`${s[0]} = ${s[1]}`, cx, 40 + i * 22));
    } else if (S.mode === 1) {
      const { a, b, c } = S, rel = RELS[S.rel], v = (c - b) / a, flip = a < 0, out = flip ? FLIP[rel] : rel;
      const lo = Math.floor(Math.min(-10, v - 3)), hi = Math.ceil(Math.max(10, v + 3));
      const right = out === ">" || out === "≥", closed = out === "≤" || out === "≥";
      ctx.fillStyle = C.ink; ctx.font = `26px ${C.serif}`;
      ctx.fillText(`${fmt(a, 0)}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} ${rel} ${fmt(c, 0)}`, w / 2, hgt * 0.22);
      ctx.font = `20px ${C.serif}`; ctx.fillStyle = C.ink3;
      ctx.fillText(`${fmt(a, 0)}x ${rel} ${fmt(c - b, 0)}`, w / 2, hgt * 0.22 + 38);
      ctx.fillStyle = flip ? C.red : C.ink; ctx.font = `${flip ? "600 " : ""}26px ${C.serif}`;
      ctx.fillText(`x ${out} ${fmt(v, 2)}`, w / 2, hgt * 0.22 + 80);
      if (flip) { ctx.font = `italic 14px ${C.serif}`; ctx.fillText(`divided by ${fmt(a, 0)} (negative), so ${rel} flipped to ${out}`, w / 2, hgt * 0.22 + 104); }
      numberLine(ctx, w, hgt * 0.68, lo, hi, { shade: [right ? [v, hi + 5] : [lo - 5, v]], dots: [[v, closed]] });
    } else {
      const { ca, r } = S, lo = -10, hi = 10;
      ctx.fillStyle = C.ink; ctx.font = `24px ${C.serif}`;
      const lt = S.strict ? "<" : "≤";
      ctx.fillText(`|x − ${fmt(ca, 1)}| ${lt} ${fmt(r, 1)}`, w / 2, hgt * 0.24);
      ctx.fillText(`${fmt(ca - r, 1)} ${lt} x ${lt} ${fmt(ca + r, 1)}`, w / 2, hgt * 0.24 + 40);
      const sx = numberLine(ctx, w, hgt * 0.62, lo, hi, { shade: [[ca - r, ca + r]], dots: [[ca - r, !S.strict], [ca + r, !S.strict]] });
      const y = hgt * 0.62;
      ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx(ca), y - 34); ctx.lineTo(sx(ca), y + 8); ctx.stroke();
      ctx.fillStyle = C.red; ctx.font = `italic 14px ${C.serif}`; ctx.fillText(`a = ${fmt(ca, 1)}`, sx(ca), y - 40);
      ctx.fillStyle = C.ink3; ctx.fillText(`r`, (sx(ca - r) + sx(ca)) / 2, y - 16); ctx.fillText(`r`, (sx(ca + r) + sx(ca)) / 2, y - 16);
    }
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);

  function sync() {
    boxes.forEach((b, i) => { b.style.display = i === S.mode ? "" : "none"; });
    stageEl.querySelector(".viz-hint").textContent = ["Press Next step: the beam stays level", "Set a below zero to see the flip", "Everything within r of a"][S.mode];
    if (S.mode === 0) {
      const steps = EQS[S.e].steps, last = S.k === steps.length - 1;
      title.textContent = last ? `Solved: ${steps[S.k][0]} = ${steps[S.k][1]}` : `Step ${S.k} of ${steps.length - 1}`;
      note.innerHTML = `<div>Same operation on both sides keeps the balance.</div><div class="k">undo what was done to x, last thing first</div>`;
    } else if (S.mode === 1) {
      const { a, b, c } = S, rel = RELS[S.rel], v = (c - b) / a, out = a < 0 ? FLIP[rel] : rel;
      const right = out === ">" || out === "≥", closed = out === "≤" || out === "≥";
      const vt = Number.isInteger(v) ? String(v) : fmt(v, 2).replace("−", "-");
      tex(title, `\\text{Solution: } ${right ? (closed ? "[" : "(") + vt + ", \\infty)" : "(-\\infty, " + vt + (closed ? "]" : ")")}`);
      note.innerHTML = `<div>± a number: the sign stays.</div><div class="k">× or ÷ a positive: the sign stays</div><div class="k">× or ÷ a negative: the sign flips</div>`;
    } else {
      const { ca, r } = S, l = S.strict ? "(" : "[", rr = S.strict ? ")" : "]";
      tex(title, `\\text{Solution: } ${l}${fmt(ca - r, 1).replace("−", "-")}, ${fmt(ca + r, 1).replace("−", "-")}${rr}`);
      note.innerHTML = `<div>|x − a| is the distance from x to a.</div><div class="k">|x − a| > r is the outside instead: two rays</div><div class="k">limits use exactly this: |x − a| < δ</div>`;
    }
    st.redraw();
  }
  sync();
});
