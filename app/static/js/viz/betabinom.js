/* Bayesian inference: a Beta prior on a coin's bias, updated flip by flip into a Beta posterior, with credible interval and predictive probability. */
CM.register("betabinom", root => {
  const { h, stage, fmt, colors, plot, ui } = CM;
  const C = colors();
  const PRIORS = [
    { label: "Uniform Beta(1, 1)", a: 1, b: 1 }, { label: "Probably fair Beta(10, 10)", a: 10, b: 10 },
    { label: "Expect heads Beta(8, 2)", a: 8, b: 2 }, { label: "Jeffreys Beta(½, ½)", a: 0.5, b: 0.5 },
  ];
  const S = { a: 1, b: 1, p: 0.7, heads: 0, tails: 0, seq: [], showLik: true };

  const stageEl = h("div", { class: "viz-stage wide" });
  const priorC = ui.chips(PRIORS.map(p => ({ label: p.label })), i => { S.a = PRIORS[i].a; S.b = PRIORS[i].b; aS.set(S.a); bS.set(S.b); sync(); });
  const aS = ui.slider({ label: "\\alpha", min: 0.5, max: 30, step: 0.5, value: S.a, format: v => fmt(v, 2), onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "\\beta", min: 0.5, max: 30, step: 0.5, value: S.b, format: v => fmt(v, 2), onInput: v => { S.b = v; sync(); } });
  const pS = ui.slider({ label: "\\text{true } p", min: 0.05, max: 0.95, step: 0.05, value: S.p, format: v => v.toFixed(2), onInput: v => { S.p = v; } });
  const flip = n => { for (let i = 0; i < n; i++) { const hd = Math.random() < S.p; hd ? S.heads++ : S.tails++; S.seq.push(hd ? "H" : "T"); } sync(); };
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const likT = ui.toggle("Show the likelihood", true, v => { S.showLik = v; sync(); });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Prior belief about p", priorC.el, aS.el, bS.el),
    ...ui.section("Data", pS.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
      btn("Flip 1", () => flip(1), "btn small primary"), btn("Flip 10", () => flip(10)), btn("Flip 100", () => flip(100)),
      btn("Reset data", () => { S.heads = S.tails = 0; S.seq = []; sync(); })), h("div", { style: "margin-top:.5rem" }, likT)),
    readout)));

  // log Γ by Lanczos; Beta density on (0, 1)
  function lgamma(z) {
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61503916999185, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
    const t = z + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  const lbeta = (a, b) => lgamma(a) + lgamma(b) - lgamma(a + b);
  const dens = (x, a, b) => (x <= 0 || x >= 1 ? NaN : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lbeta(a, b)));
  // Regularised incomplete beta I_x(a, b) by the continued fraction (Numerical Recipes betacf), and quantiles by bisection.
  function betacf(x, a, b) {
    const TINY = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1);
    d = 1 / (Math.abs(d) < TINY ? TINY : d); let hh = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
      d = 1 + aa * d; d = 1 / (Math.abs(d) < TINY ? TINY : d); c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; hh *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
      d = 1 + aa * d; d = 1 / (Math.abs(d) < TINY ? TINY : d); c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      const del = d * c; hh *= del; if (Math.abs(del - 1) < 1e-14) break;
    }
    return hh;
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const front = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - lbeta(a, b));
    return x < (a + 1) / (a + b + 2) ? front * betacf(x, a, b) / a : 1 - front * betacf(1 - x, b, a) / b;
  }
  function quantiles(a, b, qs) {
    return qs.map(q => { let lo = 0, hi = 1; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; ibeta(m, a, b) < q ? lo = m : hi = m; } return (lo + hi) / 2; });
  }


  function draw(ctx, w, hgt) {
    const A = S.a + S.heads, B = S.b + S.tails, n = S.heads + S.tails;
    let ymax = 0;
    for (let i = 1; i < 200; i++) { const x = i / 200; ymax = Math.max(ymax, dens(x, A, B) || 0, dens(x, S.a, S.b) || 0); }
    ymax = Math.min(ymax * 1.12, 40) || 3;
    const P = plot(ctx, w, hgt, { xr: [-0.04, 1.04], yr: [-ymax * 0.06, ymax], pad: 26 });
    P.grid({ labels: false });
    const [lo, hi] = quantiles(A, B, [0.025, 0.975]);
    ctx.fillStyle = C.fillBlue; ctx.beginPath(); ctx.moveTo(P.sx(lo), P.sy(0));
    for (let i = 0; i <= 120; i++) { const x = lo + (hi - lo) * i / 120; ctx.lineTo(P.sx(x), P.sy(Math.min(dens(x, A, B) || 0, ymax))); }
    ctx.lineTo(P.sx(hi), P.sy(0)); ctx.closePath(); ctx.fill();
    if (S.showLik && n > 0) {   // likelihood p^h (1-p)^t rescaled to the same area (it's Beta(h+1, t+1))
      P.curve(x => Math.min(dens(x, S.heads + 1, S.tails + 1), ymax * 1.05), C.amber, 1.6, [2, 3], 0.001, 0.999);
    }
    P.curve(x => Math.min(dens(x, S.a, S.b), ymax * 1.05), C.ink3, 1.8, [7, 5], 0.001, 0.999);
    P.curve(x => Math.min(dens(x, A, B), ymax * 1.05), C.blue, 2.8, [], 0.001, 0.999);
    P.line(S.p, 0, S.p, ymax, C.red, 1.4, [4, 4]);
    P.text("true p", S.p, ymax, C.red, { align: "center", dy: 14, font: `italic 12px ${C.serif}` });
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center";
    for (let k = 0; k <= 10; k += 2) ctx.fillText((k / 10).toFixed(1), P.sx(k / 10), P.sy(0) + 14);
    ctx.textAlign = "left"; ctx.font = `italic 12px ${C.serif}`;
    const cap = "dashed grey: prior · amber dots: likelihood (normalised) · blue: posterior, shaded 95% credible interval";
    const tw = ctx.measureText(cap).width; ctx.fillStyle = C.paper; ctx.fillRect(6, 5, tw + 10, 18); ctx.fillStyle = C.ink3; ctx.fillText(cap, 10, 18);
  }
  const st = stage(stageEl, draw);

  function sync() {
    const A = S.a + S.heads, B = S.b + S.tails, n = S.heads + S.tails;
    const [lo, hi] = quantiles(A, B, [0.025, 0.975]), mean = A / (A + B), map = A > 1 && B > 1 ? (A - 1) / (A + B - 2) : null;
    const recent = S.seq.slice(-24).join("");
    readout.innerHTML = `<div><span class="k">data</span> ${S.heads} heads, ${S.tails} tails${recent ? ` · ${S.seq.length > 24 ? "…" : ""}${recent}` : ""}</div>` +
      `<div><span class="k">posterior</span> Beta(${fmt(S.a, 2)} + ${S.heads}, ${fmt(S.b, 2)} + ${S.tails}) = Beta(${fmt(A, 3)}, ${fmt(B, 3)})</div>` +
      `<div><span class="k">mean</span> ${fmt(mean, 4)}${map !== null ? ` · <span class="k">MAP</span> ${fmt(map, 4)}` : ""}${n ? ` · <span class="k">MLE</span> h/n = ${fmt(S.heads / n, 4)}` : ""}</div>` +
      `<div><span class="k">95% credible interval</span> [${fmt(lo, 3)}, ${fmt(hi, 3)}]</div>` +
      `<div><span class="k">P(next flip is heads)</span> = α/(α + β) = ${fmt(mean, 4)}</div>` +
      `<div class="k">${n === 0 ? "No data yet: the posterior is the prior." : n < 20 ? "With little data, the prior matters a lot. Try a strong wrong prior and keep flipping." : "With lots of data the posterior narrows around the truth, whatever the (reasonable) prior."}</div>`;
    st.redraw();
  }
  sync();
});
