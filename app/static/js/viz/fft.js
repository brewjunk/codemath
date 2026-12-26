/* DFT & FFT: an 8-point radix-2 butterfly diagram you can step through, and the spectrum of a sampled signal. Convention: omega = e^{2 pi i / n}. */
CM.register("fft", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const N = 8, LOG = 3;
  const cx = (re, im = 0) => ({ re, im });
  const add = (a, b) => cx(a.re + b.re, a.im + b.im), sub = (a, b) => cx(a.re - b.re, a.im - b.im);
  const mul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const unit = (k, n) => cx(Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n));
  const r2 = v => Math.abs(v) < 5e-10 ? 0 : Math.round(v * 100) / 100;
  const cstr = z => { const a = r2(z.re), b = r2(z.im); if (!b) return String(a); const bs = Math.abs(b) === 1 ? "" : String(Math.abs(b)); if (!a) return (b < 0 ? "−" : "") + bs + "i"; return `${a}${b < 0 ? "−" : "+"}${bs}i`; };
  const rev = j => parseInt(j.toString(2).padStart(LOG, "0").split("").reverse().join(""), 2);
  const INPUTS = [
    { label: "Impulse", a: [1, 0, 0, 0, 0, 0, 0, 0] },
    { label: "Constant", a: [1, 1, 1, 1, 1, 1, 1, 1] },
    { label: "Alternating", a: [1, -1, 1, -1, 1, -1, 1, -1] },
    { label: "Square wave", a: [1, 1, 1, 1, 0, 0, 0, 0] },
    { label: "Ramp", a: [0, 1, 2, 3, 4, 5, 6, 7] },
  ];
  // All butterflies in order: stage s = 1..3 (block size m = 2^s), block start k, offset j.
  const BUTTERFLIES = [];
  for (let s = 1; s <= LOG; s++) { const m = 1 << s; for (let k = 0; k < N; k += m) for (let j = 0; j < m / 2; j++) BUTTERFLIES.push({ s, m, top: k + j, bot: k + j + m / 2, j }); }

  const S = { mode: 0, inp: 3, done: 0, f1: 3, f2: 7, amp2: 0.5 };
  function columns() {   // cols[0] = bit-reversed input; cols[s] = values after stage s (only butterflies done so far)
    const a = INPUTS[S.inp].a, cols = [a.map((_, i) => cx(a[rev(i)]))];
    let cur = cols[0].slice(), n = 0;
    for (let s = 1; s <= LOG; s++) {
      const next = cur.slice(), filled = new Array(N).fill(false);
      for (const b of BUTTERFLIES.filter(b => b.s === s)) {
        if (n >= S.done) break;
        const t = mul(unit(b.j, b.m), cur[b.bot]);
        next[b.top] = add(cur[b.top], t); next[b.bot] = sub(cur[b.top], t); filled[b.top] = filled[b.bot] = true; n++;
      }
      cols.push(next.map((v, i) => filled[i] ? v : null));
      if (filled.every(Boolean)) cur = next; else break;
    }
    return cols;
  }

  const stageEl = h("div", { class: "viz-stage wide" });
  const modeC = ui.chips([{ label: "Butterfly diagram" }, { label: "Spectrum of a signal" }], i => { S.mode = i; sync(); });
  const inC = ui.chips(INPUTS.map(x => ({ label: x.label })), i => { S.inp = i; S.done = 0; sync(); }, S.inp);
  const btn = (label, fn) => h("button", { class: "btn small", type: "button", onclick: fn }, label);
  const buttons = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
    btn("Next butterfly", () => { S.done = Math.min(BUTTERFLIES.length, S.done + 1); sync(); }),
    btn("Finish stage", () => { const s = S.done < BUTTERFLIES.length ? BUTTERFLIES[S.done].s : LOG; S.done = BUTTERFLIES.filter(b => b.s <= s).length; sync(); }),
    btn("Run all", () => { S.done = BUTTERFLIES.length; sync(); }),
    btn("Reset", () => { S.done = 0; sync(); }));
  const f1S = ui.slider({ label: "f_1", min: 0, max: 15, step: 1, value: S.f1, format: v => String(v), onInput: v => { S.f1 = v; sync(); } });
  const f2S = ui.slider({ label: "f_2", min: 0, max: 15, step: 1, value: S.f2, format: v => String(v), onInput: v => { S.f2 = v; sync(); } });
  const aS = ui.slider({ label: "A_2", min: 0, max: 1, step: 0.05, value: S.amp2, format: v => fmt(v, 2), onInput: v => { S.amp2 = v; sync(); } });
  const bflyBox = h("div", {}, ...ui.section("Input", inC.el, buttons));
  const specBox = h("div", {}, ...ui.section("Signal", f1S.el, f2S.el, aS.el));
  const formula = h("div", { style: "font-size:1rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), bflyBox, specBox, formula, readout)));

  function drawButterfly(ctx, w, hgt) {
    const cols = columns(), cur = BUTTERFLIES[S.done] || null, last = S.done ? BUTTERFLIES[S.done - 1] : null;
    const top = 34, rowH = (hgt - top - 16) / N, X = c => 18 + c * (w - 60) / LOG, Y = r => top + (r + 0.5) * rowH;
    ctx.font = `11px ${C.mono}`; ctx.textAlign = "center"; ctx.fillStyle = C.ink3;
    ["input", "stage 1", "stage 2", "â"].forEach((t, c) => { ctx.textAlign = c === 0 ? "left" : c === LOG ? "right" : "center"; ctx.fillText(t, c === 0 ? 4 : c === LOG ? X(c) : X(c), 16); });
    for (const b of BUTTERFLIES) {   // wires
      const x0 = X(b.s - 1), x1 = X(b.s), isLast = last === b, isCur = cur === b, doneB = BUTTERFLIES.indexOf(b) < S.done;
      ctx.strokeStyle = isLast ? C.red : isCur ? C.amber : doneB ? C.ink : C.rule; ctx.lineWidth = isLast || isCur ? 2.4 : 1;
      ctx.beginPath(); ctx.moveTo(x0, Y(b.top)); ctx.lineTo(x1, Y(b.top)); ctx.moveTo(x0, Y(b.bot)); ctx.lineTo(x1, Y(b.bot));
      ctx.moveTo(x0, Y(b.top)); ctx.lineTo(x1, Y(b.bot)); ctx.moveTo(x0, Y(b.bot)); ctx.lineTo(x1, Y(b.top)); ctx.stroke();
      if ((isLast || isCur) && b.j >= 0) { ctx.fillStyle = isLast ? C.red : C.amber; ctx.font = `italic 12px ${C.serif}`; ctx.textAlign = "left"; ctx.fillText(`× ω${sup(b.m)}${"⁰¹²³"[b.j]}`, x0 + 6, Y(b.bot) + 14); }
    }
    cols.forEach((col, c) => col.forEach((v, r) => {
      const x = X(c), y = Y(r);
      ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fillStyle = v ? C.ink : C.rule; ctx.fill();
      if (v) { ctx.font = `${w < 500 ? 10 : 11}px ${C.mono}`; ctx.textAlign = c === LOG ? "right" : "left"; ctx.fillStyle = C.paper;
        const t = cstr(v), tw = ctx.measureText(t).width, tx = c === LOG ? x + 0 : x + 5; ctx.fillRect(c === LOG ? tx - tw - 6 : tx - 1, y - 16, tw + 2, 12);
        ctx.fillStyle = c === LOG ? C.blue : C.ink; ctx.fillText(t, c === LOG ? x - 6 : x + 5, y - 6); }
      if (c === 0) { ctx.font = `10px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.textAlign = "right"; ctx.fillText(`a${sub2(rev(r))}`, x - 5, y + 13); }
      if (c === LOG && v) { ctx.font = `10px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.textAlign = "right"; ctx.fillText(`â${sub2(r)}`, x - 6, y + 13); }
    }));
    ctx.textAlign = "left";
  }
  const sup = m => ({ 2: "₂", 4: "₄", 8: "₈" })[m];
  const sub2 = k => "₀₁₂₃₄₅₆₇"[k];

  function signal() { const n = 32, a = []; for (let j = 0; j < n; j++) a.push(Math.cos(2 * Math.PI * S.f1 * j / n) + S.amp2 * Math.cos(2 * Math.PI * S.f2 * j / n)); return a; }
  function dft(a) { const n = a.length; return a.map((_, k) => { let z = cx(0); a.forEach((v, j) => { z = add(z, mul(cx(v), unit(j * k, n))); }); return z; }); }
  function drawSpectrum(ctx, w, hgt) {
    const a = signal(), A = dft(a), n = a.length, half = hgt / 2, padL = 26, bw = (w - padL - 10) / n;
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(padL, half * 0.5); ctx.lineTo(w - 6, half * 0.5); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("samples aⱼ (j = 0…31)", padL, 16); ctx.fillText("|âₖ|  (k = 0…31)", padL, half + 22);
    const amp = 1 + S.amp2, sy = v => half * 0.5 - v / amp * half * 0.36;
    ctx.strokeStyle = C.rule; ctx.beginPath(); for (let x = 0; x <= 200; x++) { const t = x / 200 * n, v = Math.cos(2 * Math.PI * S.f1 * t / n) + S.amp2 * Math.cos(2 * Math.PI * S.f2 * t / n), px = padL + (t + 0.5) * bw; x ? ctx.lineTo(px, sy(v)) : ctx.moveTo(px, sy(v)); } ctx.stroke();
    a.forEach((v, j) => { const px = padL + (j + 0.5) * bw; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, sy(0)); ctx.lineTo(px, sy(v)); ctx.stroke(); ctx.beginPath(); ctx.arc(px, sy(v), 2.6, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); });
    const base = hgt - 22, maxM = n, sh = (hgt - half - 40);
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(padL, base); ctx.lineTo(w - 6, base); ctx.stroke();
    A.forEach((z, k) => { const m = Math.hypot(z.re, z.im), x = padL + k * bw + 1, bh = m / maxM * sh; ctx.fillStyle = k > n / 2 ? C.fillAmber : C.fillBlue; ctx.fillRect(x, base - bh, bw - 2, bh); ctx.strokeStyle = k > n / 2 ? C.amber : C.blue; ctx.strokeRect(x, base - bh, bw - 2, bh);
      if (k % 4 === 0 || m > 1) { ctx.fillStyle = C.ink3; ctx.font = `9px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(k), x + bw / 2 - 1, base + 11); } });
    ctx.textAlign = "left";
    return A;
  }

  const st = stage(stageEl, (ctx, w, hgt) => { S.mode === 0 ? drawButterfly(ctx, w, hgt) : drawSpectrum(ctx, w, hgt); });
  function sync() {
    bflyBox.style.display = S.mode === 0 ? "" : "none"; specBox.style.display = S.mode === 1 ? "" : "none";
    if (S.mode === 0) {
      tex(formula, "\\begin{aligned}u' &= u + \\omega_m^{j}\\,t\\\\ t' &= u - \\omega_m^{j}\\,t\\end{aligned}\\qquad \\omega_m = e^{2\\pi i/m}");
      const b = S.done ? BUTTERFLIES[S.done - 1] : null, total = BUTTERFLIES.length;
      readout.innerHTML = (b ? `<div><span class="k">last butterfly</span> stage ${b.s}: rows ${b.top} and ${b.bot}, twiddle ω<sub>${b.m}</sub><sup>${b.j}</sup> = ${cstr(unit(b.j, b.m))}</div>`
                                : `<div><span class="k">ready</span> the input sits in bit-reversed order: a₀ a₄ a₂ a₆ a₁ a₅ a₃ a₇</div>`) +
        `<div><span class="k">progress</span> ${S.done} of ${total} butterflies · each stage has N/2 = 4, and there are log₂ 8 = 3 stages</div>` +
        `<div class="k">${S.done === total ? "Done: the last column is the DFT â, about 12 complex multiplications instead of the 64 a direct sum needs." : "Each butterfly multiplies one value by a root of unity, then adds and subtracts."}</div>`;
    } else {
      const A = dft(signal()), peaks = A.map((z, k) => [k, Math.hypot(z.re, z.im)]).filter(p => p[1] > 0.5).map(p => `${p[0]} (${fmt(p[1], 3)})`);
      tex(formula, `a_j = \\cos\\tfrac{2\\pi\\,${S.f1}\\,j}{32} + ${fmt(S.amp2, 2)}\\cos\\tfrac{2\\pi\\,${S.f2}\\,j}{32}`);
      readout.innerHTML = `<div><span class="k">peaks at k</span> ${peaks.join(", ") || "none"}</div>` +
        `<div class="k">A cosine at frequency f shows up at k = f and its mirror k = 32 − f (amber), each with height 32·A/2 (32·A at k = 0); if f₁ = f₂ the two heights add. The DFT splits a signal into its frequencies.</div>`;
    }
    st.redraw();
  }
  sync();
});
