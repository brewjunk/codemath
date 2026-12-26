/* Multiple integrals: 3-D Riemann bars over a rectangle, and a polar grid for the Gaussian integral. */
CM.register("multint", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const FUNS = [
    { tex: "x + y", f: (x, y) => x + y, a: 2, b: 1, exact: 3, etex: "3" },
    { tex: "xy", f: (x, y) => x * y, a: 2, b: 2, exact: 4, etex: "4" },
    { tex: "4 - x^2 - y^2", f: (x, y) => 4 - x * x - y * y, a: 1, b: 1, exact: 10 / 3, etex: "\\tfrac{10}{3}" },
    { tex: "1 + \\sin\\pi x\\,\\sin\\pi y", f: (x, y) => 1 + Math.sin(Math.PI * x) * Math.sin(Math.PI * y), a: 1, b: 1, exact: 1 + 4 / Math.PI ** 2, etex: "1 + \\tfrac{4}{\\pi^2}" },
  ];
  const S = { mode: 0, i: 0, n: 4, nr: 6, nt: 12, R: 2 };

  const stageEl = h("div", { class: "viz-stage" });
  const modeC = ui.chips([{ label: "Riemann bars" }, { label: "Polar grid" }], i => { S.mode = i; sync(); });
  const funC = ui.chips(FUNS.map(f => ({ tex: f.tex })), i => { S.i = i; sync(); });
  const nS = ui.slider({ label: "n", min: 1, max: 16, step: 1, value: S.n, format: v => `${v} × ${v}`, onInput: v => { S.n = v; sync(); } });
  const nrS = ui.slider({ label: "\\text{rings}", min: 1, max: 24, step: 1, value: S.nr, format: v => String(v), onInput: v => { S.nr = v; sync(); } });
  const ntS = ui.slider({ label: "\\text{sectors}", min: 3, max: 48, step: 1, value: S.nt, format: v => String(v), onInput: v => { S.nt = v; sync(); } });
  const RS = ui.slider({ label: "R", min: 0.5, max: 4, step: 0.1, value: S.R, format: v => v.toFixed(1), onInput: v => { S.R = v; sync(); } });
  const rectBox = h("div", {}, ...ui.section("Integrand", funC.el), ...ui.section("Grid", nS.el));
  const polBox = h("div", {}, ...ui.section("Polar grid on the disc r ≤ R", nrS.el, ntS.el, RS.el));
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeC.el), rectBox, polBox, formula, readout)));

  function riemann() {
    const F = FUNS[S.i], n = S.n, dx = F.a / n, dy = F.b / n; let s = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += F.f((i + .5) * dx, (j + .5) * dy) * dx * dy;
    return s;
  }
  function polar() {
    const dr = S.R / S.nr, dt = 2 * Math.PI / S.nt; let s = 0;
    for (let i = 0; i < S.nr; i++) { const r = (i + .5) * dr; s += Math.exp(-r * r) * r * dr * dt * S.nt; }
    return s;
  }

  function drawBars(ctx, w, hgt) {
    const F = FUNS[S.i], n = S.n, dx = F.a / n, dy = F.b / n;
    let zmax = 0; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) zmax = Math.max(zmax, F.f(F.a * i / 24, F.b * j / 24));
    const c30 = Math.cos(Math.PI / 6), s30 = 0.5;
    const span = (F.a + F.b) * c30, s = Math.min((w * (w < 520 ? 0.72 : 0.86)) / span, (hgt * 0.45) / ((F.a + F.b) * s30));
    const floorH = (F.a + F.b) * s30 * s, sz = Math.min(hgt * 0.42, hgt - 70 - floorH) / zmax;
    const ox = w / 2 - (F.a - F.b) * c30 * s / 2, oy = 36 + zmax * sz;   // the back corner's tallest point sits just under the caption
    const P = (x, y, z) => [ox + (x - y) * c30 * s, oy + (x + y) * s30 * s - z * sz];
    const poly = (pts, fill, stroke) => { ctx.beginPath(); pts.forEach(([X, Y], k) => k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 0.8; ctx.stroke(); };
    // floor
    poly([P(0, 0, 0), P(F.a, 0, 0), P(F.a, F.b, 0), P(0, F.b, 0)], "rgba(0,0,0,0.03)", C.rule);
    // f along the back walls (drawn first: the bars stand in front of it)
    ctx.strokeStyle = C.red; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let k = 0; k <= 60; k++) { const [X, Y] = P(F.a * k / 60, 0, F.f(F.a * k / 60, 0)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
    ctx.beginPath(); for (let k = 0; k <= 60; k++) { const [X, Y] = P(0, F.b * k / 60, F.f(0, F.b * k / 60)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
    const cells = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push([i, j]);
    cells.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    for (const [i, j] of cells) {
      const x0 = i * dx, x1 = x0 + dx, y0 = j * dy, y1 = y0 + dy, z = F.f(x0 + dx / 2, y0 + dy / 2);
      poly([P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, z), P(x1, y0, z)], "rgba(31,78,140,0.45)", C.blue);   // +x face
      poly([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z)], "rgba(31,78,140,0.30)", C.blue);   // +y face
      poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], "rgba(31,78,140,0.14)", C.blue);   // top
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    const [ax, ay] = P(F.a, 0, 0), [bx, by] = P(0, F.b, 0);
    ctx.fillText(`x = ${F.a}`, ax + 6, ay + 4); ctx.textAlign = "right"; ctx.fillText(`y = ${F.b}`, bx - 6, by + 4); ctx.textAlign = "left";
    ctx.fillText(w < 520 ? "bar = f(midpoint) × ΔA · red: f on the back edges" : "each bar: height f(midpoint) × base ΔA. red: f along the back edges", 10, 18);
  }

  function drawPolar(ctx, w, hgt) {
    const R = S.R, sc = Math.min(w, hgt) * 0.44 / Math.max(R, 2), cx = w / 2, cy = hgt / 2 + 6, dr = R / S.nr, dt = 2 * Math.PI / S.nt;
    for (let i = 0; i < S.nr; i++) {
      const r0 = i * dr, r1 = r0 + dr, v = Math.exp(-(((r0 + r1) / 2) ** 2));
      for (let k = 0; k < S.nt; k++) {
        const t0 = k * dt, t1 = t0 + dt;
        ctx.beginPath(); ctx.arc(cx, cy, r1 * sc, -t0, -t1, true); ctx.arc(cx, cy, r0 * sc, -t1, -t0, false); ctx.closePath();
        ctx.fillStyle = `rgba(31,78,140,${0.05 + 0.55 * v})`; ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    // one highlighted cell, to show its area r Δr Δθ
    const i = Math.max(0, S.nr - 2), r0 = i * dr, r1 = r0 + dr, t0 = 0, t1 = dt;
    ctx.beginPath(); ctx.arc(cx, cy, r1 * sc, -t0, -t1, true); ctx.arc(cx, cy, r0 * sc, -t1, -t0, false); ctx.closePath();
    ctx.strokeStyle = C.red; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R * sc - 10, cy); ctx.lineTo(cx + R * sc + 10, cy); ctx.moveTo(cx, cy - R * sc - 10); ctx.lineTo(cx, cy + R * sc + 10); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    ctx.fillText(w < 520 ? "red cell: area ≈ r Δr Δθ" : "shade: e^(−r²) at each cell's centre. red: one cell, area ≈ r Δr Δθ", 10, 18);
  }

  const st = stage(stageEl, (ctx, w, hgt) => (S.mode ? drawPolar : drawBars)(ctx, w, hgt));

  function sync() {
    rectBox.style.display = S.mode ? "none" : ""; polBox.style.display = S.mode ? "" : "none";
    if (!S.mode) {
      const F = FUNS[S.i], s = riemann(), err = s - F.exact;
      tex(formula, `\\int_0^{${F.a}}\\!\\!\\int_0^{${F.b}} \\left(${F.tex}\\right)dy\\,dx = ${F.etex}`, true);
      readout.innerHTML = `<div><span class="k">midpoint sum</span> ${fmt(s, 6)}</div><div><span class="k">exact</span> ${fmt(F.exact, 6)}</div>` +
        `<div><span class="k">error</span> ${fmt(err, 3)}${Math.abs(err) < 1e-12 ? " (exact: the midpoint rule is exact for linear and bilinear f)" : ""}</div>` +
        `<div class="k">Fubini: integrate in y first (one slice at a time), then add the slices up in x.</div>`;
    } else {
      const s = polar(), ex = Math.PI * (1 - Math.exp(-S.R * S.R));
      tex(formula, `\\begin{aligned} &\\iint_{r \\le R} e^{-(x^2+y^2)}\\,dA \\\\ &= \\int_0^{2\\pi}\\!\\!\\int_0^R e^{-r^2}\\,r\\,dr\\,d\\theta \\\\ &= \\pi\\left(1 - e^{-R^2}\\right) \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">polar sum</span> ${fmt(s, 6)}</div><div><span class="k">exact</span> ${fmt(ex, 6)}</div>` +
        `<div><span class="k">as R → ∞</span> π ≈ 3.141593, so ∫e^(−x²)dx = √π</div>` +
        `<div class="k">Outer cells are bigger: a cell's area grows with r, which is the Jacobian factor in dA = r dr dθ.</div>`;
    }
    st.redraw();
  }
  sync();
});
