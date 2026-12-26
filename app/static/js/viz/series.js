/* Sequences & series: partial sums that do (or don't) settle, and Taylor polynomials. */
CM.register("series", root => {
  const { h, stage, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const fact = n => { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; };

  const SERIES = [
    { tex: "\\sum_{n=0}^{\\infty} \\left(\\tfrac12\\right)^n", a: n => 0.5 ** n, start: 0, limit: 2, limTex: "2", verdict: "Geometric with r = ½: converges to 1/(1 − r) = 2." },
    { tex: "\\sum_{n=1}^{\\infty} \\tfrac{1}{n}", a: n => 1 / n, start: 1, limit: null, verdict: "Harmonic series: terms → 0 but the sum diverges (slowly, like ln N)." },
    { tex: "\\sum_{n=1}^{\\infty} \\tfrac{1}{n^2}", a: n => 1 / (n * n), start: 1, limit: Math.PI ** 2 / 6, limTex: "\\pi^2/6", verdict: "p-series with p = 2 > 1: converges (to π²/6, the Basel problem)." },
    { tex: "\\sum_{n=1}^{\\infty} \\tfrac{(-1)^{n+1}}{n}", a: n => (n % 2 ? 1 : -1) / n, start: 1, limit: Math.LN2, limTex: "\\ln 2", verdict: "Alternating harmonic: converges (to ln 2) by the alternating series test." },
    { tex: "\\sum_{n=0}^{\\infty} \\tfrac{1}{n!}", a: n => 1 / fact(n), start: 0, limit: Math.E, limTex: "e", verdict: "Converges very fast (ratio test: ratio → 0) to e." },
    { tex: "\\sum_{n=0}^{\\infty} (-1)^n", a: n => (n % 2 ? -1 : 1), start: 0, limit: null, verdict: "Partial sums bounce 1, 0, 1, 0, …: diverges. Terms don't → 0 (divergence test)." },
  ];
  const TAYLOR = [
    { tex: "\\sin x", f: Math.sin, c: k => k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / fact(k) : 0, xr: [-9, 9], yr: [-3, 3], R: Infinity, M: () => 1, Mtex: "1" },
    { tex: "\\cos x", f: Math.cos, c: k => k % 2 ? 0 : ((k / 2) % 2 ? -1 : 1) / fact(k), xr: [-9, 9], yr: [-3, 3], R: Infinity, M: () => 1, Mtex: "1" },
    { tex: "e^x", f: Math.exp, c: k => 1 / fact(k), xr: [-5, 3.5], yr: [-2, 12], R: Infinity, M: x => Math.exp(Math.max(0, x)), Mtex: "e^{\\max(0, x)}" },
    { tex: "\\ln(1+x)", f: x => x > -1 ? Math.log(1 + x) : NaN, c: k => k === 0 ? 0 : (k % 2 ? 1 : -1) / k, xr: [-1.8, 2.8], yr: [-3, 2.2], R: 1 },
    { tex: "\\tfrac{1}{1-x}", f: x => 1 / (1 - x), c: () => 1, xr: [-2.5, 2.5], yr: [-4, 6], R: 1 },
  ];
  const S = { mode: 0, si: 0, N: 10, ti: 0, n: 3, band: true };

  const stageEl = h("div", { class: "viz-stage wide" });
  const modeChips = ui.chips([{ label: "Partial sums" }, { label: "Taylor polynomials" }], i => { S.mode = i; layout(); sync(); });
  // Partial-sum controls
  const sTitle = h("div", { style: "font-size:1.05rem" });
  const sChips = ui.chips(SERIES.map((s, i) => ({ tex: ["(\\tfrac12)^n", "\\tfrac1n", "\\tfrac1{n^2}", "\\tfrac{(-1)^{n+1}}{n}", "\\tfrac1{n!}", "(-1)^n"][i] })), i => { S.si = i; sync(); });
  const NS = ui.slider({ label: "N", min: 1, max: 60, step: 1, value: S.N, format: v => String(v), onInput: v => { S.N = v; sync(); } });
  const verdict = h("p", { style: "margin:0;font-style:italic;font-size:.92rem;color:var(--ink-body)" });
  // Taylor controls
  const tTitle = h("div", { style: "font-size:1.05rem" });
  const tChips = ui.chips(TAYLOR.map(t => ({ tex: t.tex })), i => { S.ti = i; sync(); });
  const nS = ui.slider({ label: "n", min: 0, max: 24, step: 1, value: S.n, format: v => String(v), onInput: v => { S.n = v; sync(); } });
  const poly = h("div", { style: "font-size:.95rem;overflow-x:auto" });
  const bandT = ui.toggle("Lagrange error band", S.band, v => { S.band = v; sync(); });
  const bandNote = h("div", { style: "font-size:.9rem" });
  const readout = h("div", { class: "viz-readout" });

  const sumBox = h("div", { style: "display:contents" }, ...ui.section("Series", sChips.el, sTitle), ...ui.section("Number of terms", NS.el), verdict);
  const taylorBox = h("div", { style: "display:contents" }, ...ui.section("Function", tChips.el, tTitle), ...ui.section("Degree", nS.el), poly, bandT.el || bandT, bandNote);
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), sumBox, taylorBox, readout)));
  const layout = () => { [...sumBox.children].forEach(c => c.hidden = S.mode !== 0); [...taylorBox.children].forEach(c => c.hidden = S.mode !== 1); };

  const partials = () => {
    const s = SERIES[S.si], out = []; let acc = 0;
    for (let k = 0; k < S.N; k++) { const t = s.a(s.start + k); acc += t; out.push([t, acc]); }
    return out;
  };
  const taylorAt = (x, n) => { const T = TAYLOR[S.ti]; let s = 0; for (let k = n; k >= 0; k--) s = s * x + T.c(k); return s; };

  function drawSums(ctx, w, hgt) {
    const s = SERIES[S.si], ps = partials();
    const vals = ps.flatMap(([t, a]) => [t, a]).concat(s.limit ?? []);
    const ymax = Math.max(1.2, ...vals) * 1.12, ymin = Math.min(0, ...vals) * 1.15 - 0.15;
    const P = plot(ctx, w, hgt, { xr: [-0.8, S.N + 0.8], yr: [ymin, ymax] });
    P.grid();
    // term bars
    ps.forEach(([t], k) => {
      ctx.fillStyle = t >= 0 ? C.fillAmber : C.fillRed;
      ctx.fillRect(P.sx(k + 1 - 0.32), P.sy(Math.max(t, 0)), P.sx(0.64) - P.sx(0), Math.abs(P.sy(t) - P.sy(0)));
    });
    if (s.limit !== null) {
      P.line(-0.8, s.limit, S.N + 0.8, s.limit, C.green, 1.4, [6, 4]);
      P.text(`limit ${fmt(s.limit, 4)}`, S.N + 0.8, s.limit, C.green, { align: "right", dy: -6, font: `italic 13px ${C.serif}` });
    }
    ctx.beginPath(); ps.forEach(([, a], k) => k ? ctx.lineTo(P.sx(k + 1), P.sy(a)) : ctx.moveTo(P.sx(k + 1), P.sy(a)));
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.stroke();
    ps.forEach(([, a], k) => P.dot(k + 1, a, C.blue, S.N > 30 ? 2 : 3.5));
    P.text("bars: terms · line: partial sums", S.N / 2, ymax, C.ink3, { align: "center", dy: 18, font: `italic 13px ${C.serif}` });
  }

  function drawTaylor(ctx, w, hgt) {
    const T = TAYLOR[S.ti], P = plot(ctx, w, hgt, { xr: T.xr, yr: T.yr });
    if (isFinite(T.R)) { ctx.fillStyle = C.fillBlue; ctx.fillRect(P.sx(-T.R), 0, P.sx(T.R) - P.sx(-T.R), hgt); }
    P.grid();
    const bound = x => T.M(x) * Math.abs(x) ** (S.n + 1) / fact(S.n + 1);
    if (T.M && S.band) {   // Taylor's theorem: f lies within T_n ± M|x|^(n+1)/(n+1)!
      ctx.fillStyle = C.fillRed; ctx.beginPath();
      const N = 240, xs = [...Array(N + 1)].map((_, i) => T.xr[0] + (T.xr[1] - T.xr[0]) * i / N);
      const clamp = y => Math.max(T.yr[0] - 1, Math.min(T.yr[1] + 1, y));
      xs.forEach((x, i) => { const y = P.sy(clamp(taylorAt(x, S.n) + bound(x))); i ? ctx.lineTo(P.sx(x), y) : ctx.moveTo(P.sx(x), y); });
      [...xs].reverse().forEach(x => ctx.lineTo(P.sx(x), P.sy(clamp(taylorAt(x, S.n) - bound(x)))));
      ctx.closePath(); ctx.fill();
    }
    P.curve(T.f, C.ink, 2.6);
    P.curve(x => taylorAt(x, S.n), C.red, 2, [7, 4]);
    if (isFinite(T.R)) P.text("radius of convergence", T.R, T.yr[1], C.blue, { dx: 6, dy: 18, font: `italic 13px ${C.serif}` });
  }
  const st = stage(stageEl, (ctx, w, hgt) => (S.mode ? drawTaylor : drawSums)(ctx, w, hgt));

  function polyTex(n) {
    const T = TAYLOR[S.ti], terms = [];
    for (let k = 0; k <= n && terms.length < 6; k++) {
      const c = T.c(k); if (!c) continue;
      const sign = c < 0 ? "-" : terms.length ? "+" : "";
      const r = fracTex(Math.abs(c), k);
      terms.push(`${sign} ${r}`);
    }
    return `T_{${n}}(x) = ${terms.join(" ") || "0"}${n > 0 && countNonzero(n) > 6 ? " + \\cdots" : ""}`;
  }
  const countNonzero = n => { let c = 0; for (let k = 0; k <= n; k++) if (TAYLOR[S.ti].c(k)) c++; return c; };
  /** Coefficients here are all ±1/d, so print them as fractions over the denominator. */
  function fracTex(a, k) {
    const xp = k === 0 ? "" : k === 1 ? "x" : `x^{${k}}`, d = Math.round(1 / a);
    if (d >= 1 && Math.abs(1 / d - a) < 1e-12) return d === 1 ? (xp || "1") : `\\tfrac{${xp || 1}}{${d}}`;
    return `${fmt(a, 6)}${xp}`;
  }

  function sync() {
    layout();
    if (S.mode === 0) {
      const s = SERIES[S.si], ps = partials(), SN = ps[ps.length - 1][1];
      tex(sTitle, s.tex + (s.limit !== null ? ` = ${s.limTex}` : ""));
      verdict.textContent = s.verdict;
      readout.innerHTML = `<div><span class="k">S_${S.N}</span> = ${fmt(SN, 6)}</div>` +
        (s.limit !== null ? `<div><span class="k">limit − S_N</span> = ${fmt(s.limit - SN, 6)}</div>` : `<div class="k">No finite limit.</div>`);
    } else {
      const T = TAYLOR[S.ti];
      tex(tTitle, `f(x) = ${T.tex}` + (isFinite(T.R) ? `,\\;\\; R = ${T.R}` : `,\\;\\; R = \\infty`));
      tex(poly, polyTex(S.n));
      const x = T.R === 1 ? 0.5 : 2;
      readout.innerHTML = `<div><span class="k">f(${x})</span> = ${fmt(T.f(x), 6)}</div><div><span class="k">T_${S.n}(${x})</span> = ${fmt(taylorAt(x, S.n), 6)}</div>` +
        `<div><span class="k">error</span> ${fmt(Math.abs(T.f(x) - taylorAt(x, S.n)), 6)}</div>` +
        (T.M ? `<div><span class="k">Lagrange bound</span> M·|x|^${S.n + 1}/${S.n + 1}! = ${fmt(T.M(x) * Math.abs(x) ** (S.n + 1) / fact(S.n + 1), 6)}</div>` : "");
      bandT.el ? (bandT.el.hidden = !T.M) : (bandT.hidden = !T.M);
      if (T.M) tex(bandNote, `|f(x) - T_{${S.n}}(x)| \\le \\dfrac{M\\,|x|^{${S.n + 1}}}{${S.n + 1}!},\\;\\; M = ${T.Mtex}`); else bandNote.textContent = "No simple bound on all derivatives here: the error depends on the radius of convergence.";
    }
    st.redraw();
  }
  sync();
});
