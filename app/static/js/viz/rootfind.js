/* Root finding: race bisection, Newton and secant on the same function, and watch log|error| fall linearly, superlinearly or quadratically. */
CM.register("rootfind", root => {
  const { h, stage, colors, tex, plot, ui } = CM;
  const C = colors();
  const FNS = [
    { tex: "x^2 - 2", f: x => x * x - 2, d: x => 2 * x, root: Math.SQRT2, a: 0, b: 2, x0: 2, xr: [-0.3, 2.4], yr: [-2.6, 3.4] },
    { tex: "\\cos x - x", f: x => Math.cos(x) - x, d: x => -Math.sin(x) - 1, root: 0.7390851332151607, a: 0, b: 1.5, x0: 1.5, xr: [-0.3, 1.8], yr: [-2, 1.4] },
    { tex: "x^3 - 2x - 5", f: x => x ** 3 - 2 * x - 5, d: x => 3 * x * x - 2, root: 2.0945514815423265, a: 1, b: 3, x0: 3, xr: [0.6, 3.3], yr: [-8, 20] },
    { tex: "(x - 1)^2", f: x => (x - 1) ** 2 * (x + 1), d: x => 2 * (x - 1) * (x + 1) + (x - 1) ** 2, root: 1, a: 0, b: 2.5, x0: 2.5, xr: [-0.3, 2.8], yr: [-0.8, 4.5], label: "(x - 1)^2(x + 1)", double: true },
  ];
  const METHODS = [{ label: "Bisection", c: "blue" }, { label: "Newton", c: "red" }, { label: "Secant", c: "green" }];
  const S = { i: 0, m: 1, k: 3, x0: 2 };
  let fn = FNS[0];

  function iterate(m, N = 40) {
    const { f, d } = fn, out = [];
    if (m === 0) {
      let a = fn.a, b = fn.b;
      for (let k = 0; k < N; k++) { const c = (a + b) / 2; out.push({ x: c, a, b }); if (f(a) * f(c) <= 0) b = c; else a = c; }
    } else if (m === 1) {
      let x = S.x0;
      for (let k = 0; k < N; k++) { out.push({ x }); const dx = d(x); if (!dx) break; const nx = x - f(x) / dx; if (!isFinite(nx)) break; x = nx; }
    } else {
      let p = fn.a, x = S.x0;
      out.push({ x: p });
      for (let k = 0; k < N; k++) { out.push({ x, p }); const den = f(x) - f(p); if (!den) break; const nx = x - f(x) * (x - p) / den; if (!isFinite(nx)) break; p = x; x = nx; }
    }
    return out;
  }

  const stageEl = h("div", { class: "viz-stage wide" });
  const title = h("div", { style: "font-size:1.1rem" });
  const fChips = ui.chips(FNS.map(f => ({ tex: f.label || f.tex })), i => { S.i = i; fn = FNS[i]; S.x0 = fn.x0; x0S.input.min = fn.xr[0]; x0S.input.max = fn.xr[1]; x0S.set(S.x0); sync(); });
  const mChips = ui.chips(METHODS, i => { S.m = i; sync(); }, S.m);
  const kS = ui.slider({ label: "step", min: 0, max: 12, step: 1, value: S.k, format: v => String(v), onInput: v => { S.k = v; sync(); } });
  const x0S = ui.slider({ label: "x₀", min: -0.3, max: 2.4, step: 0.05, value: S.x0, format: v => v.toFixed(2), onInput: v => { S.x0 = v; sync(); } });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Equation f(x) = 0", title, fChips.el), ...ui.section("Show method", mChips.el, kS.el),
    ...ui.section("Start (Newton, secant)", x0S.el), readout)));

  function draw(ctx, w, hgt) {
    const split = w > 560, lw = split ? w * 0.56 : w, lh = split ? hgt : hgt * 0.56;
    // left: the function and the chosen method's construction
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, lw, lh); ctx.clip();
    const P = plot(ctx, lw, lh, { xr: fn.xr, yr: fn.yr });
    P.grid(); P.curve(fn.f, C.ink, 2.2);
    const it = iterate(S.m), col = C[METHODS[S.m].c], k = Math.min(S.k, it.length - 1), cur = it[k];
    if (S.m === 0) {
      ctx.fillStyle = C.fillBlue; ctx.fillRect(P.sx(cur.a), 0, P.sx(cur.b) - P.sx(cur.a), lh);
      P.line(cur.a, fn.yr[0], cur.a, fn.yr[1], col, 1, [4, 4]); P.line(cur.b, fn.yr[0], cur.b, fn.yr[1], col, 1, [4, 4]);
    } else if (S.m === 1) {
      const x = cur.x, y = fn.f(x), s = fn.d(x), nx = x - y / s;
      P.line(x, 0, x, y, C.ink3, 1, [3, 3]);
      if (isFinite(nx)) P.line(x, y, nx, 0, col, 1.8);
      P.dot(x, y, col, 4);
    } else if (cur.p !== undefined) {
      const x = cur.x, p = cur.p, nx = x - fn.f(x) * (x - p) / (fn.f(x) - fn.f(p));
      P.line(p, fn.f(p), x, fn.f(x), col, 1.8); if (isFinite(nx)) P.line(x, fn.f(x), nx, 0, col, 1.8, [4, 4]);
      P.dot(p, fn.f(p), col, 4); P.dot(x, fn.f(x), col, 4);
    }
    it.slice(0, k + 1).forEach((s, j) => P.dot(s.x, 0, j === k ? col : C.ink3, j === k ? 5 : 2.5));
    P.dot(fn.root, 0, C.amber, 3);
    ctx.restore();
    // right (or bottom): log10 |error| against step, all three methods
    ctx.save(); const ox = split ? lw : 0, oy = split ? 0 : lh; ctx.translate(ox, oy);
    const rw = split ? w - lw : w, rh = split ? hgt : hgt - lh;
    ctx.beginPath(); ctx.rect(0, 0, rw, rh); ctx.clip();
    const Q = plot(ctx, rw, rh, { xr: [-1, 13], yr: [-17, 1.5] });
    Q.grid({ labels: false });
    ctx.strokeStyle = C.rule; ctx.beginPath(); ctx.moveTo(0.5, 0); ctx.lineTo(0.5, rh); ctx.stroke();
    METHODS.forEach((M, m) => {
      const pts = iterate(m).slice(0, 13).map((s, j) => [j, Math.max(-16.5, Math.log10(Math.abs(s.x - fn.root) || 1e-17))]);
      ctx.strokeStyle = C[M.c]; ctx.lineWidth = m === S.m ? 2.6 : 1.4; ctx.beginPath();
      pts.forEach(([j, e], q) => q ? ctx.lineTo(Q.sx(j), Q.sy(e)) : ctx.moveTo(Q.sx(j), Q.sy(e))); ctx.stroke();
      pts.forEach(([j, e]) => Q.dot(j, e, C[M.c], m === S.m && j === k ? 5 : 2.2));
    });
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`;
    for (let E = 0; E >= -16; E -= 4) ctx.fillText(`1e${E}`, 6, Q.sy(E) + 4);
    ctx.font = `italic 12px ${C.serif}`; ctx.fillText("log |error| against step", 40, 16);
    METHODS.forEach((M, m) => { ctx.fillStyle = C[M.c]; ctx.fillText(M.label, rw - 76, 18 + 16 * m); });
    ctx.restore();
  }
  const st = stage(stageEl, draw);

  function sync() {
    tex(title, `f(x) = ${fn.label || fn.tex}`);
    const it = iterate(S.m), k = Math.min(S.k, it.length - 1);
    const rows = it.slice(Math.max(0, k - 4), k + 1).map((s, j) => `<div><span class="k">x${Math.max(0, k - 4) + j}</span> ${s.x.toPrecision(15)}  <span class="k">err</span> ${Math.abs(s.x - fn.root).toExponential(1)}</div>`).join("");
    const note = fn.double ? "Double root at x = 1: Newton and secant slow to linear convergence (Newton's error halves each step). Bisection fails: f doesn't change sign on [0, 2.5], so there is no bracket." :
      S.m === 0 ? "Bisection halves the bracket every step: one more correct bit each time. Slow but guaranteed." :
      S.m === 1 ? "Newton roughly doubles the number of correct digits each step once it's close (quadratic)." :
      "The secant method needs no derivative; its order is the golden ratio ≈ 1.618.";
    readout.innerHTML = rows + `<div class="k" style="margin-top:.3rem">${note}</div>`;
    st.redraw();
  }
  x0S.set(S.x0); sync();
});
