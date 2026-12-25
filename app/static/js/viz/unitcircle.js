/* Trigonometry: drag a point round the unit circle and watch sine and cosine unwind into waves. */
CM.register("unitcircle", root => {
  const { h, stage, draggable, tween, fmt, colors, tex, ui } = CM;
  const C = colors();
  const S = { t: Math.PI / 6, showTan: false, spin: null, mode: 0, fn: 0, v: 0.5 };
  const SPECIAL = [[0, "0"], [Math.PI / 6, "\\tfrac{\\pi}{6}"], [Math.PI / 4, "\\tfrac{\\pi}{4}"], [Math.PI / 3, "\\tfrac{\\pi}{3}"], [Math.PI / 2, "\\tfrac{\\pi}{2}"],
    [2 * Math.PI / 3, "\\tfrac{2\\pi}{3}"], [3 * Math.PI / 4, "\\tfrac{3\\pi}{4}"], [5 * Math.PI / 6, "\\tfrac{5\\pi}{6}"], [Math.PI, "\\pi"],
    [7 * Math.PI / 6, "\\tfrac{7\\pi}{6}"], [5 * Math.PI / 4, "\\tfrac{5\\pi}{4}"], [4 * Math.PI / 3, "\\tfrac{4\\pi}{3}"], [3 * Math.PI / 2, "\\tfrac{3\\pi}{2}"],
    [5 * Math.PI / 3, "\\tfrac{5\\pi}{3}"], [7 * Math.PI / 4, "\\tfrac{7\\pi}{4}"], [11 * Math.PI / 6, "\\tfrac{11\\pi}{6}"]];
  // Exact sin for each special angle, in the same order as SPECIAL (0, 30, 45, 60, 90, …, 330 degrees).
  const H = "\\tfrac12", R2 = "\\tfrac{\\sqrt2}{2}", R3 = "\\tfrac{\\sqrt3}{2}";
  const EXACT_SIN = ["0", H, R2, R3, "1", R3, R2, H, "0", "-" + H, "-" + R2, "-" + R3, "-1", "-" + R3, "-" + R2, "-" + H];

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Drag the point round the circle"));
  const angle = h("div", { style: "font-size:1.1rem" });
  const values = h("div", { style: "font-size:1.05rem;line-height:2" });
  const snap = h("input", { type: "checkbox" }); snap.checked = true;
  const spin = h("button", { class: "btn small", type: "button", onclick: () => {
    S.spin?.(); const from = S.t % (2 * Math.PI);
    S.spin = tween([from], [from + 2 * Math.PI], 4000, ([v]) => { S.t = v; sync(); }, () => { S.t = from; S.spin = null; sync(); });
  } }, "▶ One full turn");
  const FN = ["sin", "cos", "tan"];
  const vS = ui.slider({ label: "v", min: -1, max: 1, step: 0.05, value: S.v, onInput: v => { S.v = v; sync(); } });
  const fnChips = ui.chips(FN.map(f => ({ tex: `\\${f}\\theta = v` })), i => {
    S.fn = i; const lim = i === 2 ? 3 : 1;
    vS.input.min = -lim; vS.input.max = lim; S.v = Math.max(-lim, Math.min(lim, S.v)); vS.set(S.v); sync();
  });
  const invOut = h("div", { style: "font-size:1.02rem;line-height:1.9" });
  const explore = h("div", {}, ...ui.section("Angle θ", angle, h("label", { class: "toggle" }, snap, "Snap to special angles"), spin),
    ...ui.section("Values", values),
    ...ui.section("Show", ui.toggle("tan θ (length on the tangent line)", false, v => { S.showTan = v; sync(); })));
  const inverse = h("div", {}, ...ui.section("Solve", fnChips.el, vS.el), invOut);
  const modes = ui.chips([{ label: "Explore" }, { label: "Inverse trig" }], i => { S.mode = i; S.spin?.(); S.spin = null; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), explore, inverse)));
  // all angles in [0, 2π) with fn(θ) = v, and the principal value (which may be negative)
  function solutions() {
    const v = S.v, tw = 2 * Math.PI, norm = a => ((a % tw) + tw) % tw;
    if (S.fn === 0) { const p = Math.asin(v); return { p, all: [...new Set([norm(p), norm(Math.PI - p)].map(a => +a.toFixed(9)))] }; }
    if (S.fn === 1) { const p = Math.acos(v); return { p, all: [...new Set([norm(p), norm(-p)].map(a => +a.toFixed(9)))] }; }
    const p = Math.atan(v); return { p, all: [norm(p), norm(p + Math.PI)] };
  }

  let geo = null;
  function draw(ctx, w, hgt) {
    // Left: unit circle. Right: the graphs of sin and cos against θ.
    const R = Math.min(hgt * 0.4, w * 0.2), cx = R * 1.3, cy = hgt / 2;
    const gx0 = cx + R * 1.5, gx1 = w - 16, period = gx1 - gx0, px = t => gx0 + (t / (2 * Math.PI)) * period;
    geo = { R, cx, cy };
    if (S.mode === 1) return drawInverse(ctx, w, hgt, R, cx, cy, gx0, gx1, px);
    const t = ((S.t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), c = Math.cos(t), s = Math.sin(t);
    const X = cx + R * c, Y = cy - R * s;
    // Axes
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R * 1.25, cy); ctx.lineTo(gx1, cy); ctx.moveTo(cx, cy - R * 1.25); ctx.lineTo(cx, cy + R * 1.25); ctx.stroke();
    ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(gx0, cy - R); ctx.lineTo(gx1, cy - R); ctx.moveTo(gx0, cy + R); ctx.lineTo(gx1, cy + R); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.serif}`; ctx.textAlign = "center";
    [["π/2", Math.PI / 2], ["π", Math.PI], ["3π/2", 3 * Math.PI / 2], ["2π", 2 * Math.PI]].forEach(([l, v]) => {
      ctx.fillText(l, px(v), cy + 16); ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(px(v), cy - R); ctx.lineTo(px(v), cy + R); ctx.stroke();
    });
    ctx.textAlign = "left";
    // Circle and special-angle ticks
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.fillStyle = C.ink3;
    for (const [a] of SPECIAL) { ctx.beginPath(); ctx.arc(cx + R * Math.cos(a), cy - R * Math.sin(a), 2, 0, 7); ctx.fill(); }
    // Angle arc
    ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.22, 0, -t, true); ctx.stroke();
    // Radius, projections
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X, Y); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X, cy); ctx.stroke();           // cos
    ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(X, cy); ctx.lineTo(X, Y); ctx.stroke();              // sin
    if (S.showTan && Math.abs(c) > 0.02) {
      const ty = cy - R * Math.tan(t);
      ctx.strokeStyle = C.green; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + R, cy); ctx.lineTo(cx + R, ty); ctx.stroke();
      ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R, ty); ctx.stroke(); ctx.setLineDash([]);
    }
    // Graphs
    const wave = (f, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
      for (let k = 0; k <= 200; k++) { const a = 2 * Math.PI * k / 200, x = px(a), y = cy - R * f(a); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    };
    ctx.globalAlpha = .9; wave(Math.sin, C.red); wave(Math.cos, C.blue); ctx.globalAlpha = 1;
    // Link the point to the sine graph
    ctx.strokeStyle = C.red; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(px(t), Y); ctx.stroke(); ctx.setLineDash([]);
    for (const [yv, col] of [[s, C.red], [c, C.blue]]) { ctx.beginPath(); ctx.arc(px(t), cy - R * yv, 4.5, 0, 7); ctx.fillStyle = col; ctx.fill(); }
    ctx.beginPath(); ctx.arc(X, Y, 7, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = `italic 15px ${C.serif}`;
    ctx.fillStyle = C.blue; ctx.fillText("cos θ", cx + R * c / 2 - 16, cy + (s >= 0 ? 18 : -8));
    ctx.fillStyle = C.red; ctx.fillText("sin θ", X + (c >= 0 ? 6 : -44), cy - R * s / 2);
  }
  function drawInverse(ctx, w, hgt, R, cx, cy, gx0, gx1, px) {
    const { p, all } = solutions(), v = S.v, f = [Math.sin, Math.cos, Math.tan][S.fn];
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R * 1.25, cy); ctx.lineTo(gx1, cy); ctx.moveTo(cx, cy - R * 1.25); ctx.lineTo(cx, cy + R * 1.25); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    // the principal range, shaded on the circle
    const rng = [[-Math.PI / 2, Math.PI / 2], [0, Math.PI], [-Math.PI / 2, Math.PI / 2]][S.fn];
    ctx.strokeStyle = C.amber; ctx.globalAlpha = .35; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, R, -rng[1], -rng[0]); ctx.stroke(); ctx.globalAlpha = 1;
    // the line of points with that value
    ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.beginPath();
    if (S.fn === 0) { ctx.moveTo(cx - R * 1.2, cy - R * v); ctx.lineTo(gx1, cy - R * v); }
    else if (S.fn === 1) { ctx.moveTo(cx + R * v, cy - R * 1.2); ctx.lineTo(cx + R * v, cy + R * 1.2); ctx.moveTo(gx0, cy - R * v); ctx.lineTo(gx1, cy - R * v); }
    else { const a = Math.atan(v); ctx.moveTo(cx - R * 1.2 * Math.cos(a), cy + R * 1.2 * Math.sin(a)); ctx.lineTo(cx + R * 1.2 * Math.cos(a), cy - R * 1.2 * Math.sin(a)); }
    ctx.stroke(); ctx.setLineDash([]);
    // graph of the function over one turn, clipped for tan
    ctx.strokeStyle = [C.red, C.blue, C.green][S.fn]; ctx.lineWidth = 2; ctx.beginPath(); let pen = false;
    for (let k = 0; k <= 400; k++) {
      const a = 2 * Math.PI * k / 400, y = f(a) / (S.fn === 2 ? 3 : 1);
      if (Math.abs(y) > 1.25) { pen = false; continue; }
      pen ? ctx.lineTo(px(a), cy - R * y) : ctx.moveTo(px(a), cy - R * y); pen = true;
    }
    ctx.stroke();
    if (S.fn === 2) { ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("tan θ, scaled by 1/3", gx0 + 4, cy - R - 6); }
    for (const a of all) {
      const isP = Math.abs(((a - p) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) < 1e-6;
      const X = cx + R * Math.cos(a), Y = cy - R * Math.sin(a);
      ctx.strokeStyle = isP ? C.ink : C.ink3; ctx.lineWidth = isP ? 2 : 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(X, Y); ctx.stroke();
      ctx.beginPath(); ctx.arc(X, Y, isP ? 7 : 5, 0, 7); ctx.fillStyle = isP ? C.red : C.paper; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.stroke();
      const gy = cy - R * (S.fn === 2 ? v / 3 : v);
      ctx.beginPath(); ctx.arc(px(a), gy, isP ? 6 : 4.5, 0, 7); ctx.fillStyle = isP ? C.red : C.paper; ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.22, 0, -p, p > 0); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `12px ${C.serif}`; ctx.textAlign = "center";
    [["π/2", Math.PI / 2], ["π", Math.PI], ["3π/2", 3 * Math.PI / 2], ["2π", 2 * Math.PI]].forEach(([l, a]) => ctx.fillText(l, px(a), cy + 16));
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => geo ? [{
    hit: (x, y) => Math.abs(Math.hypot(x - geo.cx, y - geo.cy) - geo.R) < 18,
    move: (x, y) => {
      S.spin?.(); S.spin = null;
      let a = Math.atan2(geo.cy - y, x - geo.cx); if (a < 0) a += 2 * Math.PI;
      if (snap.checked) { const best = SPECIAL.map(([v]) => v).concat(2 * Math.PI).reduce((p, v) => Math.abs(v - a) < Math.abs(p - a) ? v : p); if (Math.abs(best - a) < 0.09) a = best % (2 * Math.PI); }
      S.t = a;
    },
  }] : [], () => sync());

  function sync() {
    explore.style.display = S.mode === 0 ? "" : "none"; inverse.style.display = S.mode === 1 ? "" : "none";
    stageEl.querySelector(".viz-hint").textContent = S.mode === 0 ? "Drag the point round the circle" : "Every marked angle has this value; the filled one is the principal value";
    if (S.mode === 1) {
      const { p, all } = solutions(), name = ["\\arcsin", "\\arccos", "\\arctan"][S.fn], range = ["[-\\tfrac\\pi2, \\tfrac\\pi2]", "[0, \\pi]", "(-\\tfrac\\pi2, \\tfrac\\pi2)"][S.fn];
      tex(invOut, `\\begin{aligned}${name}(${fmt(S.v, 2).replace("−", "-")}) &= ${fmt(p, 4).replace("−", "-")} \\text{ rad} = ${fmt(p * 180 / Math.PI, 1).replace("−", "-")}^\\circ\\\\ \\text{range} &= ${range}\\\\ \\text{all in } [0, 2\\pi) &: ${all.map(a => fmt(a, 3)).join(",\\ ")}\\end{aligned}`, true);
      st.redraw(); return;
    }
    const t = ((S.t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), deg = t * 180 / Math.PI;
    const sp = SPECIAL.find(([v]) => Math.abs(v - t) < 1e-9);
    tex(angle, `\\theta = ${sp ? sp[1] : fmt(t, 3)} \\;\\text{rad} = ${fmt(deg, 1)}^\\circ`);
    const k = sp ? SPECIAL.indexOf(sp) : -1;
    const ex = k >= 0 ? [EXACT_SIN[k], EXACT_SIN[(k + 4) % 16]] : null; // cos θ = sin(θ + π/2)
    const tn = Math.abs(Math.cos(t)) < 1e-9 ? "\\text{undefined}" : fmt(Math.tan(t), 4);
    tex(values, `\\begin{aligned}\\textcolor{${C.red}}{\\sin\\theta} &= ${ex ? ex[0] + "\\approx " : ""}${fmt(Math.sin(t), 4)}\\\\ \\textcolor{${C.blue}}{\\cos\\theta} &= ${ex ? ex[1] + "\\approx " : ""}${fmt(Math.cos(t), 4)}\\\\ \\tan\\theta &= ${tn}\\\\ \\sin^2\\theta + \\cos^2\\theta &= 1\\end{aligned}`, true);
    st.redraw();
  }
  sync();
});
