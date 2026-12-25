/* Numerical integration: trapezoid, Simpson and Monte Carlo, with a log-log plot of error against n. */
CM.register("quadrature", root => {
  const { h, stage, colors, tex, plot, ui } = CM;
  const C = colors();
  const FNS = [
    { tex: "\\int_0^{\\pi} \\sin x\\,dx = 2", f: Math.sin, a: 0, b: Math.PI, I: 2, xr: [-0.3, 3.5], yr: [-0.25, 1.3] },
    { tex: "\\int_0^{1} e^x\\,dx = e - 1", f: Math.exp, a: 0, b: 1, I: Math.E - 1, xr: [-0.1, 1.1], yr: [-0.3, 3] },
    { tex: "\\int_0^{1} \\frac{4}{1 + x^2}\\,dx = \\pi", f: x => 4 / (1 + x * x), a: 0, b: 1, I: Math.PI, xr: [-0.1, 1.1], yr: [-0.4, 4.4] },
    { tex: "\\int_0^{1} \\sqrt{x}\\,dx = \\tfrac23", f: Math.sqrt, a: 0, b: 1, I: 2 / 3, xr: [-0.1, 1.1], yr: [-0.15, 1.15], rough: true },
  ];
  const METHODS = [{ label: "Trapezoid", c: "blue" }, { label: "Simpson", c: "red" }, { label: "Monte Carlo", c: "green" }];
  const S = { i: 0, m: 0, L: 2, seed: 1 };   // n = 2^L
  let fn = FNS[0];

  // deterministic uniform samples (mulberry32) so the picture and the plot agree
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const trap = n => { const { f, a, b } = fn, hh = (b - a) / n; let s = (f(a) + f(b)) / 2; for (let k = 1; k < n; k++) s += f(a + k * hh); return s * hh; };
  const simp = n => { const { f, a, b } = fn, hh = (b - a) / n; let s = f(a) + f(b); for (let k = 1; k < n; k++) s += f(a + k * hh) * (k % 2 ? 4 : 2); return s * hh / 3; };
  const mcPts = n => { const r = rng(S.seed * 7919 + n); return Array.from({ length: n }, () => fn.a + (fn.b - fn.a) * r()); };
  const mc = n => { const xs = mcPts(n); return (fn.b - fn.a) * xs.reduce((s, x) => s + fn.f(x), 0) / n; };
  const est = (m, n) => [trap, simp, mc][m](n);

  const stageEl = h("div", { class: "viz-stage wide" });
  const title = h("div", { style: "font-size:1.05rem" });
  const fChips = ui.chips(FNS.map((f, i) => ({ label: ["sin x", "eˣ", "4/(1+x²)", "√x"][i] })), i => { S.i = i; fn = FNS[i]; sync(); });
  const mChips = ui.chips(METHODS, i => { S.m = i; sync(); });
  const nS = ui.slider({ label: "n", min: 1, max: 10, step: 1, value: S.L, format: v => String(2 ** v), onInput: v => { S.L = v; sync(); } });
  const reseed = h("button", { class: "btn small", type: "button", onclick: () => { S.seed++; sync(); } }, "↻ New random samples");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Integral", title, fChips.el), ...ui.section("Rule", mChips.el, nS.el, reseed), readout)));

  function draw(ctx, w, hgt) {
    const split = w > 560, lw = split ? w * 0.55 : w, lh = split ? hgt : hgt * 0.55, n = 2 ** S.L, col = C[METHODS[S.m].c];
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, lw, lh); ctx.clip();
    const P = plot(ctx, lw, lh, { xr: fn.xr, yr: fn.yr });
    P.grid();
    const { f, a, b } = fn, hh = (b - a) / n;
    if (S.m === 0 || S.m === 1) {
      const fill = S.m === 0 ? C.fillBlue : C.fillRed;
      for (let k = 0; k < n; k += S.m === 0 ? 1 : 2) {
        const l = a + k * hh, r = l + hh * (S.m === 0 ? 1 : 2);
        ctx.beginPath(); ctx.moveTo(P.sx(l), P.sy(0));
        if (S.m === 0) { ctx.lineTo(P.sx(l), P.sy(f(l))); ctx.lineTo(P.sx(r), P.sy(f(r))); }
        else {  // the parabola through the three points
          const m = (l + r) / 2, y0 = f(l), y1 = f(m), y2 = f(r);
          for (let t = 0; t <= 24; t++) { const x = l + (r - l) * t / 24, u = (x - m) / hh;
            ctx.lineTo(P.sx(x), P.sy(y1 + u * (y2 - y0) / 2 + u * u * (y0 - 2 * y1 + y2) / 2)); }
        }
        ctx.lineTo(P.sx(r), P.sy(0)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = n > 64 ? 0.4 : 1; ctx.stroke();
      }
    } else {
      const xs = mcPts(n), mean = mc(n) / (b - a);
      ctx.fillStyle = C.fillAmber; ctx.fillRect(P.sx(a), P.sy(mean), P.sx(b) - P.sx(a), P.sy(0) - P.sy(mean));
      xs.slice(0, 400).forEach(x => P.dot(x, f(x), col, n > 100 ? 1.8 : 3.2));
      P.line(a, mean, b, mean, C.amber, 1.6, [5, 4]);
    }
    P.curve(f, C.ink, 2.2, [], Math.max(fn.xr[0], fn.rough ? 0 : -Infinity));
    ctx.restore();

    ctx.save(); const ox = split ? lw : 0, oy = split ? 0 : lh; ctx.translate(ox, oy);
    const rw = split ? w - lw : w, rh = split ? hgt : hgt - lh;
    ctx.beginPath(); ctx.rect(0, 0, rw, rh); ctx.clip();
    const Q = plot(ctx, rw, rh, { xr: [-0.6, 10.6], yr: [-16.5, 1] });
    Q.grid({ labels: false });
    ctx.strokeStyle = C.rule; ctx.beginPath(); ctx.moveTo(0.5, 0); ctx.lineTo(0.5, rh); ctx.stroke();
    METHODS.forEach((M, m) => {
      const pts = Array.from({ length: 10 }, (_, k) => k + 1).map(L => [L, Math.max(-16, Math.log10(Math.abs(est(m, 2 ** L) - fn.I) || 1e-17))]);
      ctx.strokeStyle = C[M.c]; ctx.lineWidth = m === S.m ? 2.6 : 1.3; ctx.beginPath();
      pts.forEach(([L, e], q) => q ? ctx.lineTo(Q.sx(L), Q.sy(e)) : ctx.moveTo(Q.sx(L), Q.sy(e))); ctx.stroke();
      pts.forEach(([L, e]) => Q.dot(L, e, C[M.c], m === S.m && L === S.L ? 5.5 : 2.2));
    });
    // Monte Carlo's theoretical standard error (b − a)σ/√n, with σ² = Var f(U) computed by Simpson's rule
    const L2 = (fn.b - fn.a) * (() => { const sq = fn.f; const g = x => sq(x) ** 2, hh = (fn.b - fn.a) / 2000; let t = g(fn.a) + g(fn.b); for (let k = 1; k < 2000; k++) t += g(fn.a + k * hh) * (k % 2 ? 4 : 2); return t * hh / 3; })();
    const sd = Math.sqrt(Math.max(0, L2 - fn.I ** 2));
    ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(Q.sx(1), Q.sy(Math.log10(sd / Math.sqrt(2)))); ctx.lineTo(Q.sx(10), Q.sy(Math.log10(sd / Math.sqrt(1024)))); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`;
    for (let E = 0; E >= -16; E -= 4) ctx.fillText(`1e${E}`, 6, Q.sy(E) + 4);
    ctx.textAlign = "center";
    for (let L = 2; L <= 10; L += 2) ctx.fillText(String(2 ** L), Q.sx(L), rh - 6);
    ctx.textAlign = "left"; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText("|error| against n (log-log)", 40, 16);
    METHODS.forEach((M, m) => { ctx.fillStyle = C[M.c]; ctx.fillText(M.label + ["  slope −2", "  slope −4", "  slope −½ (dashed: σ/√n)"][m], 40, rh - 72 + 16 * m); });
    ctx.restore();
  }
  const st = stage(stageEl, draw);

  function sync() {
    tex(title, fn.tex);
    const n = 2 ** S.L;
    readout.innerHTML = METHODS.map((M, m) => {
      const v = est(m, n);
      return `<div style="${m === S.m ? "font-weight:700" : ""}"><span class="k" style="color:var(--v-${M.c})">${M.label.toLowerCase()}</span> ${v.toFixed(8)} <span class="k">err</span> ${Math.abs(v - fn.I).toExponential(1)}</div>`;
    }).join("") + `<div class="k" style="margin-top:.3rem">${fn.rough ? "√x has an infinite slope at 0, so both rules lose their usual order here: smoothness matters." :
      "Doubling n divides the trapezoid error by 4, Simpson's by 16, and Monte Carlo's only by about √2 (and noisily)."}</div>`;
    st.redraw();
  }
  sync();
});
