/* Second-order ODEs: m x'' + γ x' + k x = 0 as a damped spring. Roots of the characteristic equation decide the motion. */
CM.register("oscillator", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const S = { m: 1, c: 0.4, k: 4, x0: 1, v0: 0, t: 0, playing: true, raf: 0, last: 0 };

  const stageEl = h("div", { class: "viz-stage wide" });
  const mk = (label, key, min, max, step) => ui.slider({ label, min, max, step, value: S[key], onInput: v => { S[key] = v; S.t = 0; sync(); } });
  const mS = mk("m", "m", 0.2, 3, 0.1), cS = mk("γ", "c", 0, 6, 0.05), kS = mk("k", "k", 0.2, 10, 0.1), xS = mk("x_0", "x0", -1.5, 1.5, 0.1), vS = mk("v_0", "v0", -4, 4, 0.1);
  const presets = ui.chips([{ label: "Under-damped" }, { label: "Critical" }, { label: "Over-damped" }, { label: "No damping" }], i => {
    S.m = 1; S.k = 4; S.c = [0.4, 4, 7, 0][i]; S.t = 0; [mS, cS, kS].forEach((s, j) => s.set([S.m, S.c, S.k][j])); sync();
  });
  const play = h("button", { class: "btn small", type: "button", onclick: () => { S.playing = !S.playing; play.textContent = S.playing ? "❚❚ Pause" : "▶ Play"; if (S.playing) loop(); } }, "❚❚ Pause");
  const formula = h("div", { style: "font-size:.98rem;line-height:1.9" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mass, damping, stiffness", mS.el, cS.el, kS.el, presets.el),
    ...ui.section("Initial conditions", xS.el, vS.el, play),
    ...ui.section("Characteristic equation", formula), readout)));

  // Closed-form solution x(t) for each case.
  function solver() {
    const { m, c, k, x0, v0 } = S, a = c / (2 * m), disc = c * c - 4 * m * k;
    if (Math.abs(disc) < 1e-9) { const B = v0 + a * x0; return { kind: "critical", r: [-a], f: t => (x0 + B * t) * Math.exp(-a * t) }; }
    if (disc > 0) {
      const s = Math.sqrt(disc) / (2 * m), r1 = -a + s, r2 = -a - s, A = (v0 - r2 * x0) / (r1 - r2), B = x0 - A;
      return { kind: "over", r: [r1, r2], f: t => A * Math.exp(r1 * t) + B * Math.exp(r2 * t) };
    }
    const wd = Math.sqrt(-disc) / (2 * m), B = (v0 + a * x0) / wd;
    return { kind: a === 0 ? "none" : "under", r: [-a, wd], f: t => Math.exp(-a * t) * (x0 * Math.cos(wd * t) + B * Math.sin(wd * t)) };
  }

  const T = 12;
  function draw(ctx, w, hgt) {
    const sol = solver(), springW = Math.min(150, w * 0.22), gx0 = springW + 30, cy = hgt / 2, amp = hgt * 0.32;
    const X = t => gx0 + (t / T) * (w - gx0 - 16), Y = v => cy - v / 1.6 * amp;
    // axes
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, cy); ctx.lineTo(w - 10, cy); ctx.moveTo(gx0, 12); ctx.lineTo(gx0, hgt - 12); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.serif}`; for (let t = 2; t <= T; t += 2) ctx.fillText(`t=${t}`, X(t) - 10, cy + 16);
    // envelope for under-damped
    if (sol.kind === "under") { const a = S.c / (2 * S.m), E = Math.hypot(S.x0, (S.v0 + a * S.x0) / sol.r[1]); ctx.setLineDash([3, 4]); ctx.strokeStyle = C.ink3; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const t = T * i / 200; i ? ctx.lineTo(X(t), Y(E * Math.exp(-a * t))) : ctx.moveTo(X(t), Y(E * Math.exp(-a * t))); } ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= 200; i++) { const t = T * i / 200; i ? ctx.lineTo(X(t), Y(-E * Math.exp(-a * t))) : ctx.moveTo(X(t), Y(-E * Math.exp(-a * t))); } ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let i = 0; i <= 400; i++) { const t = T * i / 400, v = Math.max(-3, Math.min(3, sol.f(t))); i ? ctx.lineTo(X(t), Y(v)) : ctx.moveTo(X(t), Y(v)); }
    ctx.stroke();
    const tt = S.t % T, xv = sol.f(tt);
    ctx.beginPath(); ctx.arc(X(tt), Y(Math.max(-3, Math.min(3, xv))), 5, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    // spring + mass (vertical)
    const sx = springW / 2 + 10, top = 14, massY = Y(Math.max(-1.6, Math.min(1.6, xv))), coils = 12;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 40, top); ctx.lineTo(sx + 40, top); ctx.stroke();
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx, top);
    for (let i = 1; i <= coils; i++) ctx.lineTo(sx + (i % 2 ? 14 : -14), top + (massY - 22 - top) * i / (coils + 1));
    ctx.lineTo(sx, massY - 22); ctx.stroke();
    const sz = 20 + 10 * Math.sqrt(S.m);
    ctx.fillStyle = C.fillBlue; ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.fillRect(sx - sz / 2, massY - 22, sz, sz); ctx.strokeRect(sx - sz / 2, massY - 22, sz, sz);
    ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText("m", sx, massY - 22 + sz / 2 + 4); ctx.textAlign = "left";
    ctx.strokeStyle = C.ink3; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(sx - 30, cy); ctx.lineTo(gx0, cy); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = C.red; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(sx + sz / 2, massY - 22 + sz / 2); ctx.lineTo(X(tt), Y(Math.max(-3, Math.min(3, xv)))); ctx.stroke(); ctx.setLineDash([]);
  }
  const st = stage(stageEl, draw);
  function loop() {
    cancelAnimationFrame(S.raf);
    S.last = performance.now();
    const step = now => { if (!S.playing || !root.isConnected) return; S.t += (now - S.last) / 1000; S.last = now; st.redraw(); S.raf = requestAnimationFrame(step); };
    S.raf = requestAnimationFrame(step);
  }

  function sync() {
    const sol = solver(), { m, c, k } = S, disc = c * c - 4 * m * k, f = v => fmt(v, 3).replace("−", "-");
    const rootsTex = sol.kind === "under" || sol.kind === "none" ? `r = ${f(sol.r[0])} \\pm ${f(sol.r[1])}i` : sol.kind === "critical" ? `r = ${f(sol.r[0])} \\text{ (repeated)}` : `r_1 = ${f(sol.r[0])},\\; r_2 = ${f(sol.r[1])}`;
    const gen = sol.kind === "under" || sol.kind === "none" ? `x(t) = ${sol.kind === "none" ? "" : `e^{${f(sol.r[0])}t}`}\\big(A\\cos ${f(sol.r[1])}t \\\\ & \\qquad + B\\sin ${f(sol.r[1])}t\\big)` : sol.kind === "critical" ? `x(t) = (A + Bt)\\,e^{${f(sol.r[0])}t}` : `x(t) = Ae^{${f(sol.r[0])}t} \\\\ & \\qquad + Be^{${f(sol.r[1])}t}`;
    const co = v => (Math.abs(v - 1) < 1e-9 ? "" : f(v));
    tex(formula, `\\begin{aligned} & ${co(m)}r^2 ${c ? `+ ${co(c)}r` : ""} + ${f(k)} = 0 \\\\ & \\Delta = \\gamma^2 - 4mk = ${f(disc)} \\\\ & ${rootsTex} \\\\ & ${gen} \\end{aligned}`, true);
    const name = { under: "Under-damped (Δ < 0): complex roots, so it oscillates inside a decaying envelope.", critical: "Critically damped (Δ = 0): the fastest return to rest without overshooting.", over: "Over-damped (Δ > 0): two real negative roots, a slow creep back with no oscillation.", none: "Undamped (c = 0): pure imaginary roots, so it oscillates forever." }[sol.kind];
    readout.innerHTML = `<div>${name}</div>` + (sol.kind === "under" || sol.kind === "none" ? `<div class="k">ω = ${fmt(sol.r[1], 3)} rad/s, period ${fmt(2 * Math.PI / sol.r[1], 3)} s (natural ω₀ = √(k/m) = ${fmt(Math.sqrt(k / m), 3)})</div>` : "");
    st.redraw();
  }
  sync(); loop();
});
