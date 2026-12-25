/* Rings & fields: Z_n multiplication tables (units vs zero divisors), the field GF(8) as polynomials mod x^3 + x + 1, and AES-style GF(2^8) multiplication step by step. */
CM.register("fields", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const S = { mode: 0, n: 10, a: 0x57, b: 0x83, sel: null };
  const hex = v => v.toString(16).padStart(2, "0");
  const polyTex = (v, x = "x") => { const t = []; for (let i = 15; i >= 0; i--) if (v >> i & 1) t.push(i === 0 ? "1" : i === 1 ? x : `${x}^{${i}}`); return t.join(" + ") || "0"; };
  const clmul = (a, b) => { let r = 0; for (let i = 0; i < 16; i++) if (b >> i & 1) r ^= a << i; return r; };
  const reduce = (v, m, deg) => { const steps = []; for (let i = 15; i >= deg; i--) if (v >> i & 1) { steps.push([i, v]); v ^= m << (i - deg); } return { v, steps }; };
  const gf8 = (a, b) => reduce(clmul(a, b), 0b1011, 3).v;

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ tex: "\\mathbb Z_n" }, { tex: "\\mathrm{GF}(8)" }, { tex: "\\mathrm{GF}(2^8)" }], i => { S.mode = i; S.sel = null; sync(); });
  const nS = ui.slider({ label: "n", min: 2, max: 16, step: 1, value: S.n, onInput: v => { S.n = v; S.sel = null; sync(); } });
  const aS = ui.slider({ label: "a", min: 0, max: 255, step: 1, value: S.a, format: v => "0x" + hex(v), onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: 0, max: 255, step: 1, value: S.b, format: v => "0x" + hex(v), onInput: v => { S.b = v; sync(); } });
  const presets = ui.chips([{ label: "57 · 83 (FIPS-197)" }, { label: "02 · 87 (xtime)" }, { label: "53 · CA (inverses)" }], i => { [[0x57, 0x83], [0x02, 0x87], [0x53, 0xca]][i].forEach((v, k) => { S[k ? "b" : "a"] = v; (k ? bS : aS).set(v); }); sync(); });
  const nBox = h("div", {}, nS.el), byteBox = h("div", { style: "display:grid;gap:.4rem" }, aS.el, bS.el, presets.el);
  const formula = h("div", { style: "font-size:.92rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Structure", modeChips.el), ...ui.section("Modulus", nBox), ...ui.section("Bytes", byteBox), ...ui.section("Maths", formula), readout)));

  let L = null;
  function table(ctx, w, hgt, els, op, label, kind) {
    const n = els.length, cell = Math.min((w - 30) / (n + 1), (hgt - 40) / (n + 1), 44), ox = (w - cell * (n + 1)) / 2, oy = 12;
    L = { cell, ox, oy, n };
    ctx.textAlign = "center"; ctx.font = `600 ${Math.max(9, Math.round(cell * (kind === "poly" ? .22 : .34)))}px ${C.mono}`;
    ctx.fillStyle = C.ink; ctx.fillText("×", ox + cell / 2, oy + cell * .62);
    const unit = a => els.some(b => op(a, b) === 1), zd = a => a !== 0 && els.some(b => b !== 0 && op(a, b) === 0);
    els.forEach((x, i) => [[ox + (i + 1) * cell, oy], [ox, oy + (i + 1) * cell]].forEach(([X, Y]) => {
      ctx.fillStyle = S.sel === x ? C.ink : unit(x) ? C.fillBlue : zd(x) ? C.fillRed : C.paper; ctx.fillRect(X + 1, Y + 1, cell - 2, cell - 2);
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.strokeRect(X + 1, Y + 1, cell - 2, cell - 2);
      ctx.fillStyle = S.sel === x ? C.paper : C.ink; ctx.fillText(label(x), X + cell / 2, Y + cell * .6);
    }));
    ctx.font = `${Math.max(9, Math.round(cell * (kind === "poly" ? .22 : .32)))}px ${C.mono}`;
    els.forEach((a, i) => els.forEach((b, j) => {
      const X = ox + (j + 1) * cell, Y = oy + (i + 1) * cell, r = op(a, b), inRow = S.sel === null || S.sel === a;
      ctx.globalAlpha = inRow ? 1 : .3;
      ctx.fillStyle = r === 1 ? C.fillAmber : r === 0 && a && b ? C.fillRed : C.paper; ctx.fillRect(X + 1, Y + 1, cell - 2, cell - 2);
      ctx.strokeStyle = C.rule; ctx.strokeRect(X + 1, Y + 1, cell - 2, cell - 2);
      ctx.fillStyle = r === 1 ? C.amber : r === 0 && a && b ? C.red : C.ink2; ctx.fillText(label(r), X + cell / 2, Y + cell * .6);
      ctx.globalAlpha = 1;
    }));
    ctx.textAlign = "left"; ctx.font = `italic 12px ${C.serif}`; ctx.fillStyle = C.ink3;
    ctx.fillText("blue: units (have an inverse) · amber: products equal to 1 · red: zero divisors", ox, oy + (n + 1) * cell + 18);
  }

  function draw(ctx, w, hgt) {
    L = null;
    if (S.mode === 0) { const els = [...Array(S.n).keys()]; return table(ctx, w, hgt, els, (a, b) => a * b % S.n, String, "num"); }
    if (S.mode === 1) { const lab = v => v === 0 ? "0" : [[2, "x²"], [1, "x"], [0, "1"]].filter(([i]) => v >> i & 1).map(t => t[1]).join("+"); return table(ctx, w, hgt, [...Array(8).keys()], gf8, lab, "poly"); }
    // GF(2^8) long multiplication, carry-less, then reduction mod the AES polynomial
    const m = 0x11b, prod = clmul(S.a, S.b), red = reduce(prod, m, 8);
    const bits = 16, bw = Math.min(26, (w - 120) / bits), ox = w - 20 - bits * bw, rowH = Math.min(22, (hgt - 40) / (12 + red.steps.length * 2));
    let y = 24;
    const row = (v, label, col, from = 0, to = 15, bold) => {
      ctx.font = `italic 12px ${C.serif}`; ctx.fillStyle = C.ink3; ctx.fillText(label, 10, y + rowH * .65);
      for (let i = 15; i >= 0; i--) {
        const x = ox + (15 - i) * bw, on = v >> i & 1;
        if (i > to || i < from) continue;
        ctx.fillStyle = on ? col : C.rule; ctx.font = `${bold ? "600 " : ""}${Math.round(rowH * .62)}px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(on ? "1" : "0", x + bw / 2, y + rowH * .7); ctx.textAlign = "left";
      }
      y += rowH;
    };
    const rule = () => { ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox, y + 2); ctx.lineTo(ox + bits * bw, y + 2); ctx.stroke(); y += 6; };
    row(S.a, `a = 0x${hex(S.a)}`, C.blue, 0, 7, true); row(S.b, `b = 0x${hex(S.b)}`, C.green, 0, 7, true); rule();
    let shown = 0;
    for (let i = 0; i < 8; i++) if (S.b >> i & 1) { if (shown < 8) row(S.a << i, `a·x^${i}`, C.ink2, i, i + 7); shown++; }
    rule(); row(prod, "XOR (no carries)", C.ink, 0, 15, true);
    red.steps.forEach(([i]) => { row(m << (i - 8), `⊕ m·x^${i - 8}`, C.red, i - 8, i); });
    if (red.steps.length) { rule(); }
    row(red.v, `result 0x${hex(red.v)}`, C.purple, 0, 7, true);
    ctx.fillStyle = C.ink3; ctx.font = `italic 11px ${C.serif}`; ctx.fillText("m(x) = x⁸ + x⁴ + x³ + x + 1 (0x11b), the AES polynomial", 10, hgt - 8);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    if (!L) return;
    const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const c = Math.floor((x - L.ox) / L.cell), rr = Math.floor((y - L.oy) / L.cell);
    const k = c === 0 ? rr : rr === 0 ? c : -1;
    if (k >= 1 && k <= L.n) { S.sel = S.sel === k - 1 ? null : k - 1; sync(); }
  });

  function sync() {
    nBox.hidden = nBox.previousElementSibling.hidden = S.mode !== 0;
    byteBox.hidden = byteBox.previousElementSibling.hidden = S.mode !== 2;
    if (S.mode === 0) {
      const n = S.n, units = [...Array(n).keys()].filter(a => a && gcd(a, n) === 1), prime = units.length === n - 1;
      const sel = S.sel, inv = sel !== null ? [...Array(n).keys()].find(b => sel * b % n === 1) : undefined;
      tex(formula, sel === null ? `\\mathbb Z_{${n}}^{*} = \\{${units.join(", ")}\\},\\ \\ \\varphi(${n}) = ${units.length}` :
        inv !== undefined ? `${sel}^{-1} \\equiv ${inv} \\pmod{${n}}` : `\\gcd(${sel}, ${n}) = ${gcd(sel, n)} \\ne 1 \\Rightarrow \\text{no inverse}`, true);
      readout.innerHTML = prime ? `<div><b>ℤ${n} is a field</b>: ${n} is prime, so every nonzero element has an inverse.</div>` :
        `<div><b>ℤ${n} is a ring but not a field</b>: ${n} is composite, so the red elements are zero divisors (a·b = 0 with a, b ≠ 0) and have no inverse.</div><div class="k">Click a row label to find its inverse.</div>`;
    } else if (S.mode === 1) {
      tex(formula, `\\mathrm{GF}(8) = \\mathbb Z_2[x]/(x^3 + x + 1)`, true);
      readout.innerHTML = `<div>Elements are polynomials of degree &lt; 3 over ℤ₂. Add by XOR, multiply then reduce using x³ = x + 1.</div><div class="k">Every nonzero row contains a 1: this is a field with 8 elements, though 8 isn't prime. (ℤ₈ is not a field: compare it in the ℤₙ view.)</div>`;
    } else {
      const prod = clmul(S.a, S.b), r = reduce(prod, 0x11b, 8).v;
      tex(formula, `\\begin{aligned} a &= ${polyTex(S.a)} \\\\ b &= ${polyTex(S.b)} \\\\ ab &\\equiv ${polyTex(r)} \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">0x${hex(S.a)} · 0x${hex(S.b)} =</span> <b>0x${hex(r)}</b>${r === 1 ? " (they are inverses)" : ""}</div><div class="k">Bytes are polynomials over ℤ₂: addition is XOR, and multiplication is carry-less, reduced mod an irreducible degree-8 polynomial. AES's MixColumns and S-box are built on this field.</div>`;
    }
    st.redraw();
  }
  sync();
});
