/* Trigonometry: drag a point round the unit circle and watch sine and cosine unwind into waves. */
CM.register("unitcircle", root => {
  const { h, stage, draggable, tween, fmt, colors, tex, ui } = CM;
  const C = colors();
  const S = { t: Math.PI / 6, showTan: false, spin: null };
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
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Angle θ", angle, h("label", { class: "toggle" }, snap, "Snap to special angles"), spin),
    ...ui.section("Values", values),
    ...ui.section("Show", ui.toggle("tan θ (length on the tangent line)", false, v => { S.showTan = v; sync(); })))));

  let geo = null;
  function draw(ctx, w, hgt) {
    // Left: unit circle. Right: the graphs of sin and cos against θ.
    const R = Math.min(hgt * 0.4, w * 0.2), cx = R * 1.3, cy = hgt / 2;
    const gx0 = cx + R * 1.5, gx1 = w - 16, period = gx1 - gx0, px = t => gx0 + (t / (2 * Math.PI)) * period;
    geo = { R, cx, cy };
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
