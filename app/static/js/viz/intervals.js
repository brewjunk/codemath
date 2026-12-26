/* Confidence intervals: the bell curve of the sample mean with its middle C% shaded, one draggable sample with its interval, and 100 samples piled under the curve. */
CM.register("intervals", root => {
  const { h, stage, draggable, colors, plot, ui } = CM;
  const C = colors();
  const rngOf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const LEVELS = [0.8, 0.9, 0.95, 0.99];
  const Z = [1.2816, 1.6449, 1.96, 2.5758];
  const NS = [5, 10, 30, 100];
  const T = { 5: [1.533, 2.132, 2.776, 4.604], 10: [1.383, 1.833, 2.262, 3.25], 30: [1.311, 1.699, 2.045, 2.756], 100: [1.29, 1.66, 1.984, 2.626] };
  const METHODS = [{ label: "z, σ known" }, { label: "t, using s" }, { label: "z, using s (wrong)" }];
  const MU = 50, SIGMA = 10, K = 100;
  // x is the sample mean's distance from μ in standard errors, so one picture serves every n
  const S = { L: 2, n: 1, m: 0, seed: 1, x: 1.1, many: false };

  // ---- the curve: Normal when σ is known, Student's t when it is estimated by s ----
  const lgamma = z => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = z, t = z + 5.5; t -= (z + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / z); };
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const tPdf = df => { const k = Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI); return t => k * (1 + t * t / df) ** (-(df + 1) / 2); };
  const N = () => NS[S.n], pdf = () => S.m === 0 ? phi : tPdf(N() - 1);
  const crit = () => S.m === 1 ? T[N()][S.L] : Z[S.L];
  /** Area under f between -c and c (Simpson's rule). */
  const middle = (f, c) => { const n = 200, d = 2 * c / n; let s = f(-c) + f(c); for (let i = 1; i < n; i++) s += f(-c + i * d) * (i % 2 ? 4 : 2); return s * d / 3; };
  const pct = p => `${(p * 100).toFixed(1).replace(/\.0$/, "")}%`;

  const hint = h("div", { class: "viz-hint" }, "Drag the amber sample mean"), stageEl = h("div", { class: "viz-stage wide" }, hint);
  const lChips = ui.chips(LEVELS.map(l => ({ label: `${l * 100}%` })), i => { S.L = i; sync(); }, S.L);
  const nChips = ui.chips(NS.map(n => ({ label: `n = ${n}` })), i => { S.n = i; sync(); }, S.n);
  const mChips = ui.chips(METHODS, i => { S.m = i; sync(); });
  const many = h("button", { class: "btn small primary", type: "button", onclick: () => { if (S.many) S.seed++; S.many = true; sync(); } });
  const clear = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.many = false; sync(); } }, "Clear samples");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Confidence level", lChips.el), ...ui.section("Sample size", nChips.el), ...ui.section("Interval", mChips.el), many, clear, readout)));

  /** 100 samples, each reduced to its distance from μ in standard errors. */
  function samples() {
    const n = N(), r = rngOf(S.seed * 7 + n);
    return Array.from({ length: K }, () => {
      const xs = Array.from({ length: n }, () => MU + SIGMA * normal(r)), m = xs.reduce((a, b) => a + b, 0) / n;
      const s = S.m === 0 ? SIGMA : Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1));
      return (m - MU) / (s / Math.sqrt(n));
    });
  }

  let P = null, dots = [];
  const range = () => Math.max(4.6, crit() + 0.9);
  function draw(ctx, w, hgt) {
    const f = pdf(), c = crit(), R = range(), top = f(0), cover = middle(f, c), narrow = w < 480;
    const H = Math.round(Math.min(hgt * 0.74, hgt - 92));   // the curve above, the sample's interval below
    hint.style.display = narrow ? "none" : "";
    P = plot(ctx, w, H, { xr: [-R, R], yr: [-top * 0.02, top * (S.many ? 1.6 : narrow ? 1.5 : 1.3)] });
    const shade = (a, b, fill) => {
      ctx.beginPath(); ctx.moveTo(P.sx(a), P.sy(0));
      for (let i = 0; i <= 100; i++) { const x = a + (b - a) * i / 100; ctx.lineTo(P.sx(x), P.sy(f(x))); }
      ctx.lineTo(P.sx(b), P.sy(0)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    };
    shade(-c, c, C.fillBlue);
    for (const [a, b] of [[-R, -c], [c, R]]) { shade(a, b, C.fillRed); shade(a, b, C.fillRed); }

    if (S.many) {   // a dot plot with the same area as the curve; columns end exactly at ±c
      const bw = c / Math.round(c / 0.4), dy = 1 / (K * bw), count = {}, edge = Math.floor(R / bw) - 1;
      const rad = Math.min(P.sx(bw) - P.sx(0), P.sy(0) - P.sy(dy)) / 2 - 0.8;
      for (const x of dots) {
        const col = Math.max(-edge - 1, Math.min(edge, Math.floor(x / bw))), k = count[col] = (count[col] || 0) + 1;
        ctx.beginPath(); ctx.arc(P.sx((col + 0.5) * bw), P.sy((k - 0.5) * dy), Math.max(1.5, rad), 0, 7);
        ctx.fillStyle = Math.abs(x) <= c ? C.blue : C.red; ctx.fill();
      }
    }
    if (S.m > 0) P.curve(phi, C.ink3, 1.2, [4, 4]);
    P.curve(f, C.ink, 2.4);
    P.line(-R, 0, R, 0, C.ink, 1.2);
    for (const x of [-c, c]) P.line(x, 0, x, f(x), C.red, 1.6);

    // areas
    const big = `bold ${narrow ? 17 : 22}px ${C.serif}`, small = `bold ${narrow ? 12 : 14}px ${C.serif}`;
    if (!S.many) P.text(pct(cover), 0, top * 0.42, C.blue, { font: big, align: "center" });
    else P.text(`${pct(cover)} in the middle`, 1.5, top * 0.92, C.blue, { font: small });   // beside the dots, not under them
    for (const s of [-1, 1]) P.text(pct((1 - cover) / 2), s * (c + R) / 2, f(c), C.red, { font: small, align: "center", dy: -10 });

    // axis: distance in standard errors, and the value of the sample mean when σ is known
    ctx.textAlign = "center";
    const se = SIGMA / Math.sqrt(N()), every = R > 5 && narrow ? 2 : 1;
    for (let k = -Math.floor(R - 0.2); k <= R - 0.2; k++) {
      P.line(k, 0, k, -top * 0.015, C.ink, 1.2);
      if (k % every) continue;
      ctx.fillStyle = k ? C.ink3 : C.ink; ctx.font = `${k ? "" : "bold "}12px ${C.mono}`;
      ctx.fillText(k ? `${k > 0 ? "+" : "−"}${Math.abs(k)}` : "μ", P.sx(k), H + 13);
      if (S.m === 0 && !(narrow && k % 2)) { ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.fillText((MU + k * se).toFixed(1).replace(/\.0$/, ""), P.sx(k), H + 28); }
    }
    ctx.textAlign = "left"; ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    ctx.fillText(S.m === 0 ? "Where sample means land: a bell curve centred on μ" : `Where (x̄ − μ)/(s/√n) lands: t with ${N() - 1} df (dashed: Normal)`, 12, 20);
    ctx.fillText(narrow ? "Axis: standard errors from μ. Drag the amber dot." : "Axis: distance from μ in standard errors. Blue: the interval catches μ. Red: it misses.", 12, 38);

    // one sample: its mean on the curve, its interval underneath
    const hit = Math.abs(S.x) <= c, col = hit ? C.amber : C.red, y = H + Math.max((hgt - H) * 0.56, 58), X = x => Math.max(4, Math.min(w - 4, P.sx(x)));
    P.line(S.x, 0, S.x, f(S.x), col, 2.4); P.dot(S.x, 0, col, 6);
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(S.x - c), y); ctx.lineTo(X(S.x + c), y); ctx.stroke();
    ctx.lineWidth = 2; for (const e of [-c, c]) { ctx.beginPath(); ctx.moveTo(X(S.x + e), y - 8); ctx.lineTo(X(S.x + e), y + 8); ctx.stroke(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(P.sx(S.x), y, 5, 0, 7); ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(P.sx(0), y - 6); ctx.lineTo(P.sx(0) - 6, y - 17); ctx.lineTo(P.sx(0) + 6, y - 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; ctx.font = `italic 14px ${C.serif}`; ctx.textAlign = "center";
    ctx.fillText(hit ? "this sample's interval contains μ" : "this sample's interval misses μ", Math.max(110, Math.min(w - 110, P.sx(S.x))), y + 24);
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P ? [{ hit: x => Math.abs(x - P.sx(S.x)) < 18, move: x => { const R = range() - 0.1; S.x = Math.max(-R, Math.min(R, P.wx(x))); } }] : [], () => sync());

  function sync() {
    const n = N(), c = crit(), se = SIGMA / Math.sqrt(n), mean = MU + S.x * se;
    S.x = Math.max(-range() + 0.1, Math.min(range() - 0.1, S.x));
    dots = S.many ? samples() : [];
    many.textContent = S.many ? "↻ 100 new samples" : "Take 100 samples";
    clear.style.display = S.many ? "" : "none";
    const hits = dots.filter(x => Math.abs(x) <= c).length;
    readout.innerHTML =
      `<div><span class="k">critical value</span> ${S.m === 1 ? `t* (${n - 1} df)` : "z*"} = ${c}</div>` +
      (S.m === 0 ? `<div><span class="k">SE</span> 10/√${n} = ${se.toFixed(2)}</div><div><span class="k">x̄ ± z*·SE</span> ${mean.toFixed(1)} ± ${(c * se).toFixed(1)}</div>` +
        `<div><span class="k">interval</span> [${(mean - c * se).toFixed(1)}, ${(mean + c * se).toFixed(1)}]</div>` : "") +
      (S.many ? `<div><span class="k">contain μ</span> <b>${hits}</b> of 100 (promised ${LEVELS[S.L] * 100})</div>` : "") +
      `<div class="k">${S.m === 2 ? `The curve is really t, so cutting at z* leaves only ${pct(middle(pdf(), c))} in the middle, not ${LEVELS[S.L] * 100}%. The gap is worst for small n.` :
        S.m === 1 ? "Estimating σ by s gives the curve heavier tails, so t* is larger than z*. The gap vanishes as n grows." :
        "A mean in the blue zone is within z* standard errors of μ, so its interval reaches μ. In the red tails it doesn't."}</div>`;
    st.redraw();
  }
  sync();
});
