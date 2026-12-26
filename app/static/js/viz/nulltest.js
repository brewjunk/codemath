/* Hypothesis testing: the null distribution, a draggable test statistic, its p-value, the rejection region, and power. */
CM.register("nulltest", root => {
  const { h, stage, draggable, colors, plot, ui } = CM;
  const C = colors();
  // Normal CDF via erf (Abramowitz–Stegun 7.1.26, error < 1.5e-7)
  const erf = x => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  // χ² with k df: density and upper tail via the regularised incomplete gamma function
  const lgamma = z => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
  const gammaP = (a, x) => {
    if (x <= 0) return 0;
    if (x < a + 1) { let sum = 1 / a, del = sum, ap = a; for (let n = 0; n < 200; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-14) break; } return sum * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, hh = d;
    for (let i = 1; i < 200; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; hh *= del; if (Math.abs(del - 1) < 1e-14) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * hh;
  };
  const chiPdf = (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - lgamma(k / 2));
  const chiSf = (x, k) => 1 - gammaP(k / 2, x / 2);
  const invert = (sf, target, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; sf(m) > target ? lo = m : hi = m; } return (lo + hi) / 2; };

  const ALPHAS = [0.1, 0.05, 0.01];
  const S = { mode: 0, side: 0, a: 1, z: 2.1, alt: false, d: 2.5, k: 5, x: 4.2 };
  const DIE = [8, 12, 9, 11, 6, 14];

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Drag the observed statistic"));
  const modes = ui.chips([{ label: "z-test" }, { label: "χ² test" }], i => { S.mode = i; sync(); });
  const sides = ui.chips([{ label: "two-sided" }, { label: "right tail" }, { label: "left tail" }], i => { S.side = i; sync(); });
  const aChips = ui.chips(ALPHAS.map(a => ({ label: `α = ${a}` })), i => { S.a = i; sync(); }, S.a);
  const altT = ui.toggle("Show an alternative (power)", false, v => { S.alt = v; sync(); });
  const dS = ui.slider({ label: "\\delta", min: 0, max: 4, step: 0.1, value: S.d, format: v => v.toFixed(1), onInput: v => { S.d = v; sync(); } });
  const kS = ui.slider({ label: "\\text{df}", min: 1, max: 10, step: 1, value: S.k, format: v => String(v), onInput: v => { S.k = v; sync(); } });
  const dieBtn = h("button", { class: "btn small", type: "button", onclick: () => { S.k = 5; kS.set(5); S.x = DIE.reduce((s, o) => s + (o - 10) ** 2 / 10, 0); sync(); } }, "Is this die fair? 60 rolls");
  const zPanel = h("div", {}, ...ui.section("Alternative hypothesis", sides.el), ...ui.section("Power", altT, dS.el));
  const cPanel = h("div", {}, ...ui.section("Degrees of freedom", kS.el, dieBtn));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Test", modes.el), ...ui.section("Significance level", aChips.el), zPanel, cPanel, readout)));

  const alpha = () => ALPHAS[S.a];
  const zCrit = () => invert(z => 1 - Phi(z), S.side === 0 ? alpha() / 2 : alpha(), 0, 6);
  const zP = () => S.side === 0 ? 2 * (1 - Phi(Math.abs(S.z))) : S.side === 1 ? 1 - Phi(S.z) : Phi(S.z);
  const inReject = z => { const c = zCrit(); return S.side === 0 ? Math.abs(z) >= c : S.side === 1 ? z >= c : z <= -c; };
  const chiCrit = () => invert(x => chiSf(x, S.k), alpha(), 0, 80);

  let P = null;
  function shade(f, from, to, fill) {
    if (to <= from) return;
    ctx0.beginPath(); ctx0.moveTo(P.sx(from), P.sy(0));
    for (let t = 0; t <= 80; t++) { const x = from + (to - from) * t / 80; ctx0.lineTo(P.sx(x), P.sy(f(x))); }
    ctx0.lineTo(P.sx(to), P.sy(0)); ctx0.closePath(); ctx0.fillStyle = fill; ctx0.fill();
  }
  let ctx0 = null;
  function draw(ctx, w, hgt) {
    ctx0 = ctx;
    if (S.mode === 0) {
      P = plot(ctx, w, hgt, { xr: [-4.2, S.alt ? 7.2 : 4.2], yr: [-0.05, 0.53] });
      P.grid();
      const c = zCrit(), lo = -4.2, hi = S.alt ? 7.2 : 4.2;
      const rej = S.side === 0 ? [[lo, -c], [c, hi]] : S.side === 1 ? [[c, hi]] : [[lo, -c]];
      if (S.alt) { const alt = x => phi(x - S.d); rej.forEach(([a, b]) => shade(alt, a, b, C.fillBlue)); P.curve(alt, C.blue, 2, [6, 4]); }
      rej.forEach(([a, b]) => shade(phi, a, b, C.fillRed));
      const pr = S.side === 0 ? [[lo, -Math.abs(S.z)], [Math.abs(S.z), hi]] : S.side === 1 ? [[S.z, hi]] : [[lo, S.z]];
      pr.forEach(([a, b]) => shade(phi, a, b, C.fillAmber));
      P.curve(phi, C.ink, 2.4);
      rej.forEach(([a, b]) => { const e = Math.abs(a) < Math.abs(b) && a !== lo ? a : b; if (e !== hi && e !== lo) P.line(e, 0, e, 0.44, C.red, 1.2, [4, 4]); });
      P.line(S.z, 0, S.z, 0.42, C.amber, 2.4);
      P.text(`z = ${S.z.toFixed(2)}`, S.z, 0.42, C.amber, { dy: -6, align: "center", font: `bold 14px ${C.serif}` });
      ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
      ctx.fillText("black: null distribution 𝒩(0, 1). Red: rejection region (area α). Amber: p-value.", 12, 20);
      if (S.alt) { ctx.fillStyle = C.blue; ctx.fillText("blue dashed: the statistic's distribution if the effect is δ. Blue shading: power.", 12, 38); }
    } else {
      const k = S.k, top = Math.max(18, chiCrit() * 1.5, S.x * 1.15), ymax = k <= 2 ? 0.55 : chiPdf(Math.max(k - 2, 0.01), k) * 1.4;
      P = plot(ctx, w, hgt, { xr: [-0.6, top], yr: [-ymax * 0.08, ymax] });
      P.grid();
      const f = x => Math.min(ymax * 2, chiPdf(x, k)), c = chiCrit();
      shade(f, c, top, C.fillRed); shade(f, Math.max(S.x, 0.001), top, C.fillAmber);
      P.curve(f, C.ink, 2.4, [], 0.001, top);
      P.line(c, 0, c, ymax * 0.9, C.red, 1.2, [4, 4]);
      P.line(S.x, 0, S.x, ymax * 0.85, C.amber, 2.4);
      P.text(`χ² = ${S.x.toFixed(2)}`, S.x, ymax * 0.85, C.amber, { dy: -6, align: "center", font: `bold 14px ${C.serif}` });
      ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
      ctx.fillText(`χ² distribution with ${k} degrees of freedom. Big values mean the counts are far from expected.`, 12, 20);
    }
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P ? [{ hit: x => Math.abs(x - P.sx(S.mode === 0 ? S.z : S.x)) < 16,
    move: x => { const v = P.wx(x); if (S.mode === 0) S.z = Math.max(-4, Math.min(S.alt ? 7 : 4, v)); else S.x = Math.max(0, v); } }] : [], () => sync());

  function sync() {
    zPanel.style.display = S.mode === 0 ? "" : "none"; cPanel.style.display = S.mode === 1 ? "" : "none";
    if (S.mode === 0) {
      const p = zP(), c = zCrit(), rej = inReject(S.z);
      let power = "";
      if (S.alt) {
        const pw = S.side === 0 ? (1 - Phi(c - S.d)) + Phi(-c - S.d) : S.side === 1 ? 1 - Phi(c - S.d) : Phi(-c - S.d);
        power = `<div><span class="k">power</span> ${pw.toFixed(3)} <span class="k">β (type II)</span> ${(1 - pw).toFixed(3)}</div>`;
      }
      readout.innerHTML = `<div><span class="k">p-value</span> <b>${p < 1e-4 ? p.toExponential(2) : p.toFixed(4)}</b></div>` +
        `<div><span class="k">critical value</span> ${S.side === 0 ? "±" : S.side === 2 ? "−" : ""}${c.toFixed(3)}</div>` +
        `<div>${rej ? "✓ Reject H₀" : "Don't reject H₀"} at α = ${alpha()}</div>` + power +
        `<div class="k">The p-value is the chance, if H₀ is true, of a statistic at least this extreme. Reject when p ≤ α.</div>`;
    } else {
      const p = chiSf(S.x, S.k), c = chiCrit();
      readout.innerHTML = `<div><span class="k">p-value</span> <b>${p.toFixed(4)}</b></div><div><span class="k">critical value</span> ${c.toFixed(3)}</div>` +
        `<div>${S.x >= c ? "✓ Reject H₀" : "Don't reject H₀"} at α = ${alpha()}</div>` +
        `<div class="k">Die preset: counts ${DIE.join(", ")}, expected 10 each. χ² = Σ(O − E)²/E = 4.2 with 6 − 1 = 5 df.</div>`;
    }
    st.redraw();
  }
  sync();
});
