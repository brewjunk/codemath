/* Improper integrals: push the endpoint towards ∞ (or towards the bad point) and watch the area level off or run away. */
CM.register("improper", root => {
  const { h, stage, tween, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const simpson = (f, a, b, n = 400) => {
    const hh = (b - a) / n; let s = f(a) + f(b);
    for (let k = 1; k < n; k++) s += f(a + k * hh) * (k % 2 ? 4 : 2);
    return s * hh / 3;
  };
  // kind "inf": ∫_lo^b with b = end(t) → ∞.  kind "bad": ∫_a^hi with a = end(t) → the singularity.
  const CASES = [
    { tex: () => `\\int_1^{\\infty} x^{-${fmt(S.p, 2)}}\\,dx`, chip: "x^{-p}", kind: "inf", lo: 1, xr: [0, 12], yr: [-0.15, 1.25],
      f: x => x ** -S.p, end: t => 10 ** (3 * t), val: b => Math.abs(S.p - 1) < 1e-9 ? Math.log(b) : (b ** (1 - S.p) - 1) / (1 - S.p),
      lim: () => S.p > 1 ? 1 / (S.p - 1) : Infinity },
    { tex: () => "\\int_0^{\\infty} e^{-x}\\,dx", chip: "e^{-x}", kind: "inf", lo: 0, xr: [-0.5, 8], yr: [-0.15, 1.25],
      f: x => Math.exp(-x), end: t => 10 ** (3 * t) - 1, val: b => 1 - Math.exp(-b), lim: () => 1 },
    { tex: () => "\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx", chip: "e^{-x^2}", kind: "sym", xr: [-4.2, 4.2], yr: [-0.15, 1.25],
      f: x => Math.exp(-x * x), end: t => 4 * t, val: b => b <= 0 ? 0 : simpson(x => Math.exp(-x * x), -b, b), lim: () => Math.sqrt(Math.PI) },
    { tex: () => "\\int_0^{1} \\frac{1}{\\sqrt x}\\,dx", chip: "\\tfrac{1}{\\sqrt x}", kind: "bad", hi: 1, xr: [-0.1, 1.3], yr: [-0.4, 6],
      f: x => 1 / Math.sqrt(x), end: t => 10 ** (-4 * t), val: a => 2 - 2 * Math.sqrt(a), lim: () => 2 },
    { tex: () => "\\int_0^{1} \\frac{1}{x^2}\\,dx", chip: "\\tfrac{1}{x^2}", kind: "bad", hi: 1, xr: [-0.1, 1.3], yr: [-0.4, 6],
      f: x => 1 / (x * x), end: t => 10 ** (-4 * t), val: a => 1 / a - 1, lim: () => Infinity },
  ];
  const S = { i: 0, p: 2, t: 0.25 };
  let stop = null;
  const cs = () => CASES[S.i];

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Left: the area so far. Right: its value as the endpoint runs away"));
  const title = h("div", { style: "font-size:1.1rem" });
  const fChips = ui.chips(CASES.map(c => ({ tex: c.chip })), i => { stop?.(); S.i = i; pBox.style.display = i === 0 ? "" : "none"; sync(); });
  const pS = ui.slider({ label: "p", min: 0.5, max: 3, step: 0.1, value: S.p, onInput: v => { S.p = v; sync(); } });
  const pBox = h("div", {}, pS.el);
  const tS = ui.slider({ label: "go", min: 0, max: 1, step: 0.005, value: S.t, format: v => `${Math.round(v * 100)}%`, onInput: v => { stop?.(); S.t = v; sync(); } });
  const run = h("button", { class: "btn small", type: "button", onclick: () => {
    stop?.(); stop = tween([0], [1], 3000, ([v]) => { S.t = v; tS.set(v); sync(); });
  } }, "▶ Run the endpoint out");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Integral", title, fChips.el, pBox), ...ui.section("Endpoint", tS.el, run), readout)));

  function panel(ctx, x, w, hgt, fn) {
    ctx.save(); ctx.translate(x, 0); ctx.beginPath(); ctx.rect(0, 0, w, hgt); ctx.clip(); fn(); ctx.restore();
  }
  function draw(ctx, w, hgt) {
    const c = cs(), e = c.end(S.t), split = Math.round(w * 0.58);
    panel(ctx, 0, split - 8, hgt, () => {
      const P = plot(ctx, split - 8, hgt, { xr: c.xr, yr: c.yr });
      P.grid();
      const [from, to] = c.kind === "inf" ? [c.lo, e] : c.kind === "sym" ? [-e, e] : [e, c.hi];
      const a = Math.max(from, c.xr[0]), b = Math.min(to, c.xr[1]);
      if (b > a) {
        ctx.beginPath(); ctx.moveTo(P.sx(a), P.sy(0));
        for (let k = 0; k <= 240; k++) { const xx = a + (b - a) * k / 240; ctx.lineTo(P.sx(xx), P.sy(Math.min(c.f(xx), c.yr[1] * 2))); }
        ctx.lineTo(P.sx(b), P.sy(0)); ctx.closePath(); ctx.fillStyle = C.fillBlue; ctx.fill();
      }
      P.curve(c.f, C.ink, 2.4, [], c.kind === "bad" ? 1e-4 : c.xr[0]);
      const mark = c.kind === "bad" ? from : to;
      if (mark <= c.xr[1]) {
        P.line(mark, 0, mark, Math.min(c.f(mark), c.yr[1]), C.amber, 2);
        P.text(c.kind === "bad" ? `a = ${fmt(mark, 4)}` : `b = ${fmt(mark, 3)}`, mark, c.yr[1] * 0.92, C.amber, { dx: c.kind === "bad" ? 6 : -4, align: c.kind === "bad" ? "left" : "right" });
      } else P.text(`b = ${fmt(mark, 0)} →`, c.xr[1], c.yr[1] * 0.92, C.amber, { dx: -6, align: "right" });
    });
    panel(ctx, split + 8, w - split - 8, hgt, () => {
      const L = c.lim(), vmax = isFinite(L) ? L * 1.35 : Math.min(Math.max(c.val(c.end(1)), 3), 12) * 1.1;
      const P = plot(ctx, w - split - 8, hgt, { xr: [-0.04, 1.04], yr: [-vmax * 0.08, vmax] });
      P.grid({ labels: false });
      P.text(c.kind === "bad" ? "a → 0 →" : "b → ∞ →", 1.0, 0, C.ink3, { align: "right", dy: -6, font: `italic 13px ${C.serif}` });
      if (isFinite(L)) { P.line(-0.04, L, 1.04, L, C.green, 1.6, [6, 4]); P.text(`limit ${fmt(L, 4)}`, 1.02, L, C.green, { align: "right", dy: -6 }); }
      P.curve(t => Math.min(c.val(c.end(t)), vmax * 3), C.blue, 2.4, [], 0, 1);
      P.dot(S.t, Math.min(c.val(e), vmax), C.blue, 5);
      P.text("value so far", 0.04, vmax * 0.93, C.ink3, { font: `italic 13px ${C.serif}` });
    });
    ctx.strokeStyle = C.rule ?? C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(split, 8); ctx.lineTo(split, hgt - 8); ctx.stroke();
  }
  const st = stage(stageEl, draw);

  function sync() {
    const c = cs(), e = c.end(S.t), v = c.val(e), L = c.lim();
    tex(title, c.tex());
    readout.innerHTML =
      `<div><span class="k">so far</span> ${fmt(v, 5)}</div>` +
      `<div><span class="k">limit</span> ${isFinite(L) ? fmt(L, 5) + " (converges)" : "∞ (diverges)"}</div>` +
      (S.i === 0 ? `<div class="k">p ${S.p > 1 ? "> 1: the tail thins out fast enough" : "≤ 1: the tail is too fat"}</div>` : "");
    st.redraw();
  }
  sync();
});
