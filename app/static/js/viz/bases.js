/* Number systems: flip bits to see unsigned, two's complement and hex; or inspect an IEEE-754 float. */
CM.register("bases", root => {
  const { h, ui } = CM;
  const S = { mode: 0, width: 8, bits: [0, 0, 1, 0, 1, 0, 1, 0], fbits: null };

  const stageEl = h("div", { class: "viz-stage", style: "overflow:auto;padding:1.25rem;display:grid;gap:1.1rem;align-content:center" });
  const modeChips = ui.chips([{ label: "Integers" }, { label: "Floating point" }], i => { S.mode = i; sync(); });
  const widthChips = ui.chips([{ label: "4 bits" }, { label: "8 bits" }, { label: "16 bits" }], i => {
    const w = [4, 8, 16][i], v = value(false) & ((1 << w) - 1); S.width = w; setFrom(v); sync();
  }, 1);
  const decIn = h("input", { type: "text", value: "42", spellcheck: "false", "aria-label": "Decimal value", style: "width:100%;font-family:var(--mono);font-size:1rem;padding:.4rem .5rem" });
  decIn.addEventListener("input", () => {
    if (S.mode === 0) { const v = parseInt(decIn.value, 10); if (!isNaN(v)) { setFrom(v); sync(false); } }
    else { const v = parseFloat(decIn.value); if (!isNaN(v) || /nan/i.test(decIn.value)) { S.fbits = floatBits(isNaN(v) ? NaN : v); sync(false); } }
  });
  const ops = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
    ...[["+1", () => setFrom(value(false) + 1)], ["−1", () => setFrom(value(false) - 1)], ["NOT", () => S.bits = S.bits.map(b => 1 - b)],
      ["Negate", () => setFrom(-value(true))], ["≪ 1", () => setFrom(value(false) << 1)], ["≫ 1", () => S.bits = [S.bits[0], ...S.bits.slice(0, -1)]]]
      .map(([l, f]) => h("button", { class: "btn small", type: "button", onclick: () => { f(); sync(); } }, l)));
  const intBox = h("div", { style: "display:grid;gap:.5rem" }, widthChips.el, ops);
  const fPresets = ui.chips(["0.1", "1", "-2.5", "1e38", "1e-45", "Infinity", "NaN"].map(label => ({ label })), i => {
    decIn.value = ["0.1", "1", "-2.5", "1e38", "1e-45", "Infinity", "NaN"][i]; S.fbits = floatBits(parseFloat(decIn.value)); sync(false);
  });
  const fltBox = h("div", { style: "display:grid;gap:.5rem" }, fPresets.el);
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Type a number", decIn), ...ui.section("Integer width", intBox),
    ...ui.section("Try", fltBox), readout)));

  // ---- integers (bits[0] is the most significant) ----
  function setFrom(v) { const w = S.width, m = 2 ** w; v = ((v % m) + m) % m; S.bits = Array.from({ length: w }, (_, i) => Math.floor(v / 2 ** (w - 1 - i)) % 2); }
  function value(signed) { const u = S.bits.reduce((a, b) => a * 2 + b, 0); return signed && S.bits[0] ? u - 2 ** S.width : u; }
  // ---- floats ----
  function floatBits(x) { const dv = new DataView(new ArrayBuffer(4)); dv.setFloat32(0, x); const u = dv.getUint32(0); return Array.from({ length: 32 }, (_, i) => (u >>> (31 - i)) & 1); }
  function bitsFloat(b) { const dv = new DataView(new ArrayBuffer(4)); dv.setUint32(0, b.reduce((a, x) => a * 2 + x, 0)); return dv.getFloat32(0); }
  S.fbits = floatBits(0.1);

  const cell = (b, i, cls, onclick) => h("button", { class: `bit${b ? " on" : ""} ${cls}`, type: "button", title: `bit ${i}`, onclick }, String(b));
  function sync(updateInput = true) {
    intBox.hidden = intBox.previousElementSibling.hidden = S.mode !== 0;
    fltBox.hidden = fltBox.previousElementSibling.hidden = S.mode !== 1;
    stageEl.innerHTML = "";
    if (S.mode === 0) {
      const w = S.width, u = value(false), sv = value(true);
      if (updateInput) decIn.value = String(sv);
      const weights = h("div", { class: "bits-row", style: "justify-content:center" }, ...S.bits.map((_, i) => h("span", { class: "bit-w" }, i === 0 ? `−2${sup(w - 1)}` : `2${sup(w - 1 - i)}`)));
      const row = h("div", { class: "bits-row", style: "justify-content:center" }, ...S.bits.map((b, i) => cell(b, w - 1 - i, i === 0 ? "sign" : "", () => { S.bits[i] ^= 1; sync(); })));
      const hex = u.toString(16).toUpperCase().padStart(w / 4, "0"), nibbles = [];
      for (let i = 0; i < w; i += 4) nibbles.push(S.bits.slice(i, i + 4).join(""));
      stageEl.append(weights, row,
        h("div", { class: "bits-row", style: "justify-content:center;gap:1.2rem;font-family:var(--mono)" }, ...nibbles.map((nb, k) => h("span", { style: "text-align:center" }, h("div", { class: "k" }, nb), h("div", { style: "font-size:1.4rem;font-weight:700" }, hex[k])))),
        h("div", { style: "text-align:center;font-family:var(--serif);font-size:1.05rem" },
          `Unsigned ${u}  ·  Two's complement ${sv}  ·  0x${hex}  ·  0o${u.toString(8)}`));
      const on = S.bits.map((b, i) => b ? 2 ** (w - 1 - i) : 0).filter(Boolean);
      readout.innerHTML = `<div><span class="k">unsigned</span> ${on.length ? on.join(" + ") : "0"} = ${u}</div>` +
        `<div><span class="k">signed range</span> −${2 ** (w - 1)} … ${2 ** (w - 1) - 1}  <span class="k">unsigned range</span> 0 … ${2 ** w - 1}</div>` +
        (S.bits[0] ? `<div class="k">Top bit set: as signed it's ${u} − 2${sup(w)} = ${sv}.</div>` : `<div class="k">Top bit clear: signed and unsigned agree.</div>`) +
        `<div class="k">Negate = NOT then +1. Try “+1” at ${2 ** (w - 1) - 1} to see overflow.</div>`;
    } else {
      const b = S.fbits, x = bitsFloat(b), sign = b[0], expBits = b.slice(1, 9), man = b.slice(9);
      const E = expBits.reduce((a, v) => a * 2 + v, 0), M = man.reduce((a, v, i) => a + v * 2 ** -(i + 1), 0);
      if (updateInput && document.activeElement !== decIn) decIn.value = String(x);
      const row = h("div", { class: "bits-row f32", style: "justify-content:center" }, ...b.map((v, i) => cell(v, 31 - i, i === 0 ? "sign" : i < 9 ? "exp" : "man", () => { S.fbits[i] ^= 1; sync(); })));
      const kind = E === 255 ? (M ? "NaN" : "±Infinity") : E === 0 ? (M ? "subnormal" : "zero") : "normal";
      const formula = kind === "normal" ? `(−1)^${sign} × 1.${man.join("").replace(/0+$/, "") || "0"}₂ × 2^(${E} − 127) = (−1)^${sign} × ${(1 + M).toPrecision(8)} × 2^${E - 127}`
        : kind === "subnormal" ? `(−1)^${sign} × 0.${man.join("").replace(/0+$/, "")}₂ × 2^−126` : kind;
      stageEl.append(
        h("div", { style: "text-align:center;font:500 .8rem var(--mono)" }, h("span", { class: "bit-key sign" }, "sign (1)"), " ", h("span", { class: "bit-key exp" }, "exponent (8)"), " ", h("span", { class: "bit-key man" }, "mantissa (23)")),
        row,
        h("div", { style: "text-align:center;font-family:var(--mono);font-size:.92rem;line-height:1.7" }, formula),
        h("div", { style: "text-align:center;font-family:var(--serif);font-size:1.15rem" }, `Stored value: ${isNaN(x) ? "NaN" : x.toPrecision(17)}`));
      const typed = parseFloat(decIn.value), err = isFinite(typed) && isFinite(x) ? Math.abs(typed - x) : null;
      readout.innerHTML = `<div><span class="k">kind</span> ${kind}  <span class="k">exponent</span> ${E}${kind === "normal" ? ` (bias 127 → ${E - 127})` : ""}</div>` +
        (err !== null ? `<div><span class="k">rounding error</span> ${err === 0 ? "0 (exact)" : err.toPrecision(3)}</div>` : "") +
        `<div class="k">${typed === 0.1 ? "0.1 has no finite binary expansion, so it can only be approximated." : "Click bits to edit the float directly."}</div>`;
    }
  }
  const sup = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  setFrom(42); sync();
});
