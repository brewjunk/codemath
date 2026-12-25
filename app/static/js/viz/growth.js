/* Asymptotics: compare growth rates on linear or log axes; find the c and n₀ that witness f = O(g); see real running times. */
CM.register("growth", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const lgamma = n => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };
  const FNS = [
    { id: "1", tex: "1", f: () => 1, col: "ink3" }, { id: "log", tex: "\\log_2 n", f: n => Math.log2(Math.max(n, 1)), col: "green" },
    { id: "n", tex: "n", f: n => n, col: "blue" }, { id: "nlog", tex: "n\\log_2 n", f: n => n * Math.log2(Math.max(n, 1)), col: "purple" },
    { id: "n2", tex: "n^2", f: n => n * n, col: "amber" }, { id: "n3", tex: "n^3", f: n => n ** 3, col: "red" },
    { id: "2n", tex: "2^n", f: n => 2 ** n, col: "ink" }, { id: "fact", tex: "n!", f: n => Math.exp(lgamma(Math.round(n))), col: "ink2" },
  ];
  const S = { mode: 0, on: new Set(["log", "n", "nlog", "n2", "2n"]), N: 20, log: false, c: 4, size: 1e6 };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Compare" }, { label: "Big-O witness" }, { label: "Real time" }], i => { S.mode = i; sync(); });
  const fnBox = h("div", { style: "display:flex;gap:.3rem;flex-wrap:wrap" });
  const NS = ui.slider({ label: "n", min: 5, max: 100, step: 1, value: S.N, onInput: v => { S.N = v; sync(); } });
  const logT = ui.toggle("Logarithmic y-axis", false, v => { S.log = v; sync(); });
  const cmpBox = h("div", { style: "display:grid;gap:.5rem" }, fnBox, NS.el, logT);
  const cS = ui.slider({ label: "c", min: 1, max: 12, step: 0.1, value: S.c, onInput: v => { S.c = v; sync(); } });
  const sizeS = ui.slider({ label: "\\log_{10} n", min: 1, max: 9, step: 1, value: 6, onInput: v => { S.size = 10 ** v; sync(); } });
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Functions", cmpBox), ...ui.section("Constant", cS.el), ...ui.section("Input size", sizeS.el),
    ...ui.section("Definition", formula), readout)));

  const fBig = n => 3 * n * n + 10 * n + 40, gBig = n => n * n;
  function n0(c) { let last = null; for (let n = 1; n <= 200; n++) if (fBig(n) > c * gBig(n)) last = n; return last === null ? 1 : last + 1 <= 200 ? last + 1 : null; }

  function draw(ctx, w, hgt) {
    const pad = 44;
    if (S.mode === 2) {
      // table of times at 1e9 ops/second
      const n = S.size, rows = FNS.slice(1).map(F => [F.tex, F.id === "fact" ? (n > 170 ? Infinity : F.f(n)) : F.id === "2n" ? (n > 1023 ? Infinity : 2 ** n) : F.f(n)]);
      ctx.font = `600 13px ${C.mono}`; ctx.fillStyle = C.ink; ctx.fillText(`n = ${n.toLocaleString()}   at 10⁹ operations per second`, pad, 36);
      rows.forEach(([t, ops], k) => {
        const y = 70 + k * Math.min(48, (hgt - 90) / rows.length), sec = ops / 1e9;
        ctx.fillStyle = C.ink2; ctx.font = `14px ${C.serif}`; ctx.fillText(t.replace("\\log_2", "log").replace("^2", "²").replace("^3", "³").replace("^n", "ⁿ").replace("\\", ""), pad, y);
        const bw = w - pad * 2 - 220, frac = isFinite(sec) ? Math.min(1, Math.log10(1 + sec * 1e9) / 25) : 1;
        ctx.fillStyle = sec > 3.15e7 ? C.fillRed : sec > 1 ? C.fillAmber : C.fillBlue; ctx.fillRect(pad + 110, y - 12, bw * frac, 16);
        ctx.fillStyle = C.ink; ctx.font = `13px ${C.mono}`; ctx.fillText(human(sec), pad + 120 + bw, y);
      });
      return;
    }
    const N = S.mode === 1 ? 30 : S.N, active = S.mode === 1 ? [] : FNS.filter(F => S.on.has(F.id));
    let ymax = S.mode === 1 ? fBig(N) * 1.05 : Math.max(...active.map(F => F.f(N)), 2);
    if (!S.log && S.mode === 0) ymax = Math.min(ymax, Math.max(...active.filter(F => F.id !== "2n" && F.id !== "fact").map(F => F.f(N)), 10) * 1.6 || ymax);
    const ly = v => Math.log10(Math.max(v, 1e-9));
    const X = n => pad + (n / N) * (w - pad * 2), Y = v => S.log && S.mode === 0 ? hgt - pad - (ly(v) / ly(ymax)) * (hgt - pad * 2) : hgt - pad - (v / ymax) * (hgt - pad * 2);
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, pad / 2); ctx.lineTo(pad, hgt - pad); ctx.lineTo(w - pad / 2, hgt - pad); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; for (let k = 0; k <= 5; k++) { const n = Math.round(N * k / 5); ctx.fillText(String(n), X(n) - 6, hgt - pad + 15); }
    ctx.save(); ctx.beginPath(); ctx.rect(pad, 0, w, hgt - pad); ctx.clip();
    const plotF = (f, col, wd, dash = []) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash); ctx.beginPath(); let started = false; for (let i = 0; i <= 300; i++) { const n = Math.max(1, N * i / 300), v = f(n), y = Y(v); if (!isFinite(y)) continue; if (!started) { ctx.moveTo(X(n), Math.max(-10, y)); started = true; } else ctx.lineTo(X(n), Math.max(-10, y)); } ctx.stroke(); ctx.setLineDash([]); };
    if (S.mode === 0) {
      active.forEach(F => { plotF(F.f, C[F.col], 2.4); });
      ctx.restore();
      active.forEach(F => { const v = F.f(N), y = Y(v); ctx.fillStyle = C[F.col]; ctx.font = `italic 600 13px ${C.serif}`; ctx.fillText(F.tex.replace("\\log_2 ", "log ").replace("n\\log_2 n", "n log n").replace("^2", "²").replace("^3", "³").replace("^n", "ⁿ"), w - pad - 50, Math.max(14, Math.min(hgt - pad - 4, y))); });
    } else {
      const k = n0(S.c);
      if (k !== null) { ctx.fillStyle = C.fillBlue; ctx.globalAlpha = .5; ctx.fillRect(X(k), 0, w, hgt - pad); ctx.globalAlpha = 1; }
      plotF(fBig, C.red, 2.6); plotF(n => S.c * gBig(n), C.blue, 2.6, [6, 4]);
      ctx.restore();
      if (k !== null && k <= N) { ctx.strokeStyle = C.ink; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(k), pad / 2); ctx.lineTo(X(k), hgt - pad); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(`n₀ = ${k}`, X(k) + 6, pad); }
      ctx.fillStyle = C.red; ctx.font = `italic 600 13px ${C.serif}`; ctx.fillText("f(n) = 3n² + 10n + 40", pad + 10, pad / 2 + 12);
      ctx.fillStyle = C.blue; ctx.fillText(`c·g(n) = ${fmt(S.c, 2)}n²`, pad + 10, pad / 2 + 30);
    }
  }
  const human = s => !isFinite(s) ? "longer than the universe" : s < 1e-6 ? `${fmt(s * 1e9, 3)} ns` : s < 1e-3 ? `${fmt(s * 1e6, 3)} µs` : s < 1 ? `${fmt(s * 1e3, 3)} ms` : s < 60 ? `${fmt(s, 3)} s` : s < 3600 ? `${fmt(s / 60, 3)} min` : s < 86400 ? `${fmt(s / 3600, 3)} hours` : s < 3.15e7 ? `${fmt(s / 86400, 3)} days` : s < 3.15e16 ? `${fmt(s / 3.15e7, 3)} years` : "longer than the universe";
  const st = stage(stageEl, draw);

  function sync() {
    cmpBox.hidden = cmpBox.previousElementSibling.hidden = S.mode !== 0;
    cS.el.hidden = cS.el.previousElementSibling.hidden = S.mode !== 1;
    sizeS.el.hidden = sizeS.el.previousElementSibling.hidden = S.mode !== 2;
    fnBox.innerHTML = "";
    FNS.forEach(F => { const b = h("button", { type: "button", class: `chip${S.on.has(F.id) ? " on" : ""}`, onclick: () => { S.on.has(F.id) ? S.on.delete(F.id) : S.on.add(F.id); sync(); } }); tex(b, F.tex); fnBox.append(b); });
    if (S.mode === 1) {
      const k = n0(S.c);
      tex(formula, `f = O(g) \\iff \\exists c, n_0:\\ \\forall n \\ge n_0,\\ f(n) \\le c\\,g(n)`, true);
      readout.innerHTML = k === null ? `<div style="color:var(--v-red)">c = ${fmt(S.c, 2)} is too small: 3n² eventually beats ${fmt(S.c, 2)}n² for every n.</div><div class="k">Any c > 3 works, with a big enough n₀.</div>`
        : `<div><span class="k">witness</span> c = ${fmt(S.c, 2)}, n₀ = ${k} (shaded: f ≤ c·g from here on)</div><div class="k">The lower-order terms 10n + 40 only matter for small n. A bigger c gives a smaller n₀. So f = O(n²), and in fact Θ(n²).</div>`;
    } else if (S.mode === 0) {
      tex(formula, `1 \\ll \\log n \\ll n \\ll n\\log n \\ll n^2 \\ll n^3 \\ll 2^n \\ll n!`);
      readout.innerHTML = `<div class="k">Switch on the log axis: polynomials become nearly straight, while 2ⁿ and n! curve steeply upwards. The ranking never changes for large n, whatever the constants.</div>`;
    } else {
      tex(formula, `\\text{time} \\approx \\frac{\\text{operations}}{10^9\\ \\text{per second}}`, true);
      readout.innerHTML = `<div class="k">Algorithms that are polynomial (especially n log n or better) scale. Exponential ones are hopeless beyond n ≈ 40–60, however fast the computer.</div>`;
    }
    st.redraw();
  }
  sync();
});
