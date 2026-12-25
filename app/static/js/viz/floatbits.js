/* Floating point: the 64 bits of a double, and two plots of rounding error (finite differences and cancellation). */
CM.register("floatbits", root => {
  const { h, stage, colors, plot, ui } = CM;
  const C = colors();
  const S = { mode: 0, x: 0.1 };
  const dv = new DataView(new ArrayBuffer(8));
  const bitsOf = x => { dv.setFloat64(0, x); return Array.from({ length: 64 }, (_, i) => (dv.getUint8(i >> 3) >> (7 - (i & 7))) & 1); };
  const fromBits = b => { for (let k = 0; k < 8; k++) dv.setUint8(k, b.slice(8 * k, 8 * k + 8).reduce((a, c) => a * 2 + c, 0)); return dv.getFloat64(0); };
  const ulp = x => { if (!isFinite(x)) return NaN; dv.setFloat64(0, Math.abs(x)); const hi = dv.getBigUint64(0); dv.setBigUint64(0, hi + 1n); return dv.getFloat64(0) - Math.abs(x); };

  const bitsBox = h("div", { class: "fb-box" }), plotHost = h("div", { class: "fb-plot" });
  const stageEl = h("div", { class: "viz-stage wide fb-stage" }, bitsBox, plotHost);
  const modes = ui.chips([{ label: "Bits of a double" }, { label: "Finite differences" }, { label: "Cancellation" }], i => { S.mode = i; sync(); });
  const input = h("input", { type: "text", class: "fa-input", value: "0.1", spellcheck: "false", "aria-label": "number",
    oninput: () => { const v = Number(input.value); if (input.value.trim() && !Number.isNaN(v)) { S.x = v; sync(); } } });
  const presets = ui.chips(["0.1", "1", "1/3", "2^53", "1e-310", "−0"].map(l => ({ label: l })), i => {
    S.x = [0.1, 1, 1 / 3, 2 ** 53, 1e-310, -0][i]; input.value = ["0.1", "1", String(1 / 3), "9007199254740992", "1e-310", "-0"][i]; sync(); });
  const bitPanel = h("div", {}, ...ui.section("Number", input, presets.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), bitPanel, readout)));

  function bitsView() {
    const b = bitsOf(S.x), sign = b[0], e = parseInt(b.slice(1, 12).join(""), 2), frac = b.slice(12);
    const cell = (bit, i, cls) => h("button", { class: `fb-bit ${cls}`, type: "button", title: `bit ${63 - i}`,
      onclick: () => { const nb = b.slice(); nb[i] ^= 1; S.x = fromBits(nb); input.value = String(S.x); sync(); } }, String(bit));
    const kind = e === 2047 ? (frac.some(Boolean) ? "NaN" : "infinity") : e === 0 ? (frac.some(Boolean) ? "subnormal" : "zero") : "normal";
    const formula = kind === "normal" ? `(−1)^${sign} × 1.f × 2^(${e} − 1023) = (−1)^${sign} × 1.f × 2^${e - 1023}`
      : kind === "subnormal" ? `(−1)^${sign} × 0.f × 2^−1022 (subnormal: no hidden 1)` : kind;
    bitsBox.replaceChildren(
      h("div", { class: "fb-title" }, "IEEE 754 double: 1 sign bit, 11 exponent bits, 52 fraction bits. Click a bit to flip it."),
      h("div", { class: "fb-row" }, cell(sign, 0, "s"), h("span", { class: "fb-gap" }), ...b.slice(1, 12).map((x, k) => cell(x, k + 1, "e")),
        h("span", { class: "fb-gap" }), ...frac.slice(0, 20).map((x, k) => cell(x, k + 12, "f"))),
      h("div", { class: "fb-row fb-row2" }, ...frac.slice(20).map((x, k) => cell(x, k + 32, "f"))),
      h("div", { class: "fb-key" }, h("span", { class: "fb-bit s" }, "sign"), h("span", { class: "fb-bit e" }, `exponent ${e}`), h("span", { class: "fb-bit f" }, "fraction f")),
      h("div", { class: "fb-formula" }, formula));
    const exactStr = isFinite(S.x) && S.x !== 0 ? S.x.toPrecision(21).replace(/0+e/, "e").replace(/(\.\d*?)0+$/, "$1") : String(S.x);
    const u = ulp(S.x);
    readout.innerHTML = `<div><span class="k">stored value</span> ${Object.is(S.x, -0) ? "−0" : exactStr}</div>` +
      `<div><span class="k">gap to next double</span> ${isFinite(u) ? u.toExponential(3) : "—"}</div>` +
      `<div><span class="k">relative gap</span> ${isFinite(u) && S.x ? (u / Math.abs(S.x)).toExponential(3) : "—"}</div>` +
      `<div class="k">ε (machine epsilon) = 2^−52 ≈ 2.22e−16: the gap after 1. Relative rounding error is at most ε/2.</div>`;
  }

  // Reference value of (1 − cos x)/x²: its Taylor series for small x (error below 1e−18 when x ≤ 0.1), else the stable formula.
  const ref = x => x <= 0.1 ? 0.5 - x * x / 24 + x ** 4 / 720 - x ** 6 / 40320 + x ** 8 / 3628800 : 2 * Math.sin(x / 2) ** 2 / (x * x);
  function plotView(ctx, w, hgt) {
    const fd = S.mode === 1;
    const P = plot(ctx, w, hgt, { xr: [-16.5, 0.5], yr: [-17, 1] });
    P.grid({ labels: false });
    const xs = Array.from({ length: 321 }, (_, k) => -16 + k * 0.05);
    const series = fd
      ? [{ c: C.blue, f: L => { const hh = 10 ** L; return Math.abs((Math.sin(1 + hh) - Math.sin(1)) / hh - Math.cos(1)) / Math.cos(1); }, lab: "forward difference (sin(1+h) − sin 1)/h" },
         { c: C.amber, f: L => { const hh = 10 ** L; return Math.abs((Math.sin(1 + hh) - Math.sin(1 - hh)) / (2 * hh) - Math.cos(1)) / Math.cos(1); }, lab: "central difference" }]
      : [{ c: C.red, f: L => { const x = 10 ** L; return Math.abs((1 - Math.cos(x)) / (x * x) - ref(x)) / ref(x); }, lab: "naive (1 − cos x)/x²" },
         { c: C.green, f: L => { const x = 10 ** L, t = 2 * Math.sin(x / 2) ** 2 / (x * x); return Math.abs(t - ref(x)) / ref(x); }, lab: "rewritten 2 sin²(x/2)/x²" }];
    for (const s of series) {
      ctx.strokeStyle = s.c; ctx.lineWidth = 2; ctx.beginPath(); let on = false;
      for (const L of xs) {
        const e = s.f(L), y = Math.max(-16.8, Math.log10(Math.max(e, 1e-18)));
        if (!isFinite(y)) { on = false; continue; }
        on ? ctx.lineTo(P.sx(L), P.sy(Math.min(0.9, y))) : ctx.moveTo(P.sx(L), P.sy(Math.min(0.9, y))); on = true;
      }
      ctx.stroke();
    }
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.mono}`; ctx.textAlign = "center";
    for (let L = -16; L <= 0; L += 2) ctx.fillText(`1e${L}`, P.sx(L), P.sy(-17) - 4);
    ctx.textAlign = "right";
    for (let E = -16; E <= 0; E += 4) ctx.fillText(`1e${E}`, P.sx(-16.5) + 34, P.sy(E) + 4);
    ctx.textAlign = "left"; ctx.font = `italic 13px ${C.serif}`;
    const ly = hgt - 92;
    series.forEach((s, k) => { ctx.fillStyle = s.c; ctx.fillText("— " + s.lab, 48, ly + 18 * k); });
    ctx.fillStyle = C.ink3; ctx.fillText(fd ? "relative error against step h (log scales)" : "relative error against x (log scales)", 48, ly + 18 * 2);
    if (fd) { ctx.strokeStyle = C.ink3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(P.sx(-8), P.sy(1)); ctx.lineTo(P.sx(-8), P.sy(-17)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillText("h ≈ √ε ≈ 1e−8", P.sx(-8) + 6, P.sy(-13)); }
  }

  const st = stage(plotHost, plotView);
  function sync() {
    bitPanel.style.display = S.mode === 0 ? "" : "none";
    bitsBox.style.display = S.mode === 0 ? "" : "none"; plotHost.style.display = S.mode === 0 ? "none" : "";
    if (S.mode === 0) { bitsView(); return; }
    st.redraw();
    readout.innerHTML = S.mode === 1
      ? `<div class="k">Right side: truncation error, falling like h (forward) or h² (central). Left side: rounding error ≈ ε/h, from subtracting two nearly equal numbers. The best h balances them.</div>`
      : `<div class="k">For small x, cos x ≈ 1, so 1 − cos x cancels and leaves only rounding noise: the naive formula is worse than useless below x ≈ 1e−8. The rewritten formula does no subtraction and stays accurate.</div>`;
  }
  sync();
});
