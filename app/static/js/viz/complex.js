/* Complex numbers on the Argand plane. opts.mode: "arith" | "polar" | "roots". */
CM.register("complex", (root, opts = {}) => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const MODES = ["arith", "polar", "roots"];
  const S = {
    mode: Math.max(0, MODES.indexOf(opts.mode || "arith")),
    z: opts.mode === "polar" ? [1, 0.5] : [2, 1], w: [1, 2], op: 0, n: 5, rootN: 6, target: [1, 0], snap: true,
  };
  const OPS = [{ tex: "z + w" }, { tex: "z - w" }, { tex: "z \\cdot w" }, { tex: "z / w" }, { tex: "\\bar z" }];

  // ---------- complex helpers ----------
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return d < 1e-12 ? [NaN, NaN] : [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const abs = a => Math.hypot(a[0], a[1]), arg = a => Math.atan2(a[1], a[0]);
  const polar = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
  const cpow = (a, n) => polar(abs(a) ** n, arg(a) * n);
  const ctex = a => {
    if (!isFinite(a[0])) return "\\text{undefined}";
    const re = Math.abs(a[0]) < 5e-4 ? 0 : a[0], im = Math.abs(a[1]) < 5e-4 ? 0 : a[1];
    const f = v => fmt(v, 3).replace("−", "-");
    if (!im) return f(re);
    const ip = Math.abs(im) === 1 ? "" : f(Math.abs(im));
    return re ? `${f(re)} ${im < 0 ? "-" : "+"} ${ip}i` : `${im < 0 ? "-" : ""}${ip}i`;
  };
  const angTex = t => {
    const k = t / Math.PI, fr = [[0, "0"], [1 / 6, "\\tfrac{\\pi}{6}"], [1 / 4, "\\tfrac{\\pi}{4}"], [1 / 3, "\\tfrac{\\pi}{3}"], [1 / 2, "\\tfrac{\\pi}{2}"], [2 / 3, "\\tfrac{2\\pi}{3}"], [3 / 4, "\\tfrac{3\\pi}{4}"], [5 / 6, "\\tfrac{5\\pi}{6}"], [1, "\\pi"]];
    for (const [v, s] of fr) { if (Math.abs(Math.abs(k) - v) < 1e-6) return (k < 0 && v ? "-" : "") + s; }
    return fmt(t, 3).replace("−", "-");
  };

  // ---------- layout ----------
  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the points"));
  const modeChips = ui.chips([{ label: "Arithmetic" }, { label: "Polar & powers" }, { label: "Roots" }], i => { S.mode = i; sync(); }, S.mode);
  const opChips = ui.chips(OPS, i => { S.op = i; sync(); });
  const nS = ui.slider({ label: "n", min: 1, max: 12, step: 1, value: S.n, onInput: v => { S.n = v; sync(); } });
  const rS = ui.slider({ label: "n", min: 2, max: 12, step: 1, value: S.rootN, onInput: v => { S.rootN = v; sync(); } });
  const unity = h("button", { class: "btn small", type: "button", onclick: () => { S.target = [1, 0]; sync(); } }, "Roots of unity (w = 1)");
  const boxes = [
    h("div", { style: "display:grid;gap:.5rem" }, opChips.el),
    h("div", { style: "display:grid;gap:.5rem" }, h("div", { class: "k", style: "font-size:.85rem" }, "Powers z, z², …, zⁿ"), nS.el),
    h("div", { style: "display:grid;gap:.5rem" }, h("div", { class: "k", style: "font-size:.85rem" }, "Solve zⁿ = w"), rS.el, unity),
  ];
  const formula = h("div", { style: "font-size:1.02rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Controls", ...boxes),
    ...ui.section("Algebra", formula),
    ...ui.section("Options", ui.toggle("Snap to grid", true, v => { S.snap = v; })),
    readout)));

  let P = null;
  function arrow(ctx, a, col, wd = 2.5, from = [0, 0]) {
    const x1 = P.sx(from[0]), y1 = P.sy(from[1]), x2 = P.sx(a[0]), y2 = P.sy(a[1]);
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3 || !isFinite(L)) return;
    const ang = Math.atan2(y2 - y1, x2 - x1), hd = Math.min(11, L * .4);
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = wd;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(ang) * hd * .8, y2 - Math.sin(ang) * hd * .8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hd * Math.cos(ang - .42), y2 - hd * Math.sin(ang - .42)); ctx.lineTo(x2 - hd * Math.cos(ang + .42), y2 - hd * Math.sin(ang + .42)); ctx.fill();
  }
  const lbl = (a, s, col, dx = 8, dy = -8) => isFinite(a[0]) && P.text(s, a[0], a[1], col, { dx, dy, font: `italic bold 15px ${C.serif}` });
  const circle = (r, col, dash = [], wd = 1) => { ctx0.strokeStyle = col; ctx0.lineWidth = wd; ctx0.setLineDash(dash); ctx0.beginPath(); ctx0.arc(P.sx(0), P.sy(0), Math.abs(P.sx(r) - P.sx(0)), 0, 7); ctx0.stroke(); ctx0.setLineDash([]); };
  const arcAt = (r, t, col) => { ctx0.strokeStyle = col; ctx0.lineWidth = 2; ctx0.beginPath(); ctx0.arc(P.sx(0), P.sy(0), r, 0, -t, t > 0); ctx0.stroke(); };
  let ctx0 = null;

  function draw(ctx, w, hgt) {
    ctx0 = ctx;
    const span = S.mode === 2 ? 2.2 : 5.5, aspect = hgt / w;
    P = plot(ctx, w, hgt, { xr: [-span, span], yr: [-span * aspect, span * aspect] });
    P.grid();
    P.text("Re", span, 0, C.ink3, { dx: -22, dy: -8 }); P.text("Im", 0, span * aspect, C.ink3, { dx: 8, dy: 16 });
    const { z, w: ww } = S;
    if (S.mode === 0) {
      let r;
      if (S.op === 0) { r = add(z, ww); arrow(ctx, r, C.ink3, 1.2, z); }
      else if (S.op === 1) { r = sub(z, ww); arrow(ctx, z, C.ink3, 1.2, ww); }
      else if (S.op === 2) { r = mul(z, ww); arcAt(22, arg(z), C.red); arcAt(30, arg(ww), C.green); arcAt(38, arg(r), C.purple); }
      else if (S.op === 3) { r = div(z, ww); }
      else { r = [z[0], -z[1]]; P.line(-20, 0, 20, 0, C.ink3, 1, [3, 4]); }
      if (S.op !== 4) { arrow(ctx, ww, C.green); lbl(ww, "w", C.green); }
      arrow(ctx, r, C.purple, 3.5); lbl(r, OPS[S.op].tex.replace("\\cdot", "·").replace("\\bar z", "z̄").replace(/ /g, ""), C.purple, 8, 18);
    } else if (S.mode === 1) {
      circle(abs(z), C.ink3, [3, 4]);
      arcAt(26, arg(z), C.amber);
      let prev = [1, 0];
      for (let k = 1; k <= S.n; k++) {
        const p = cpow(z, k);
        ctx.globalAlpha = 0.25 + 0.75 * k / S.n;
        P.line(prev[0], prev[1], p[0], p[1], C.purple, 1.2, [2, 3]);
        P.dot(p[0], p[1], C.purple, k === S.n ? 6 : 4);
        if (k > 1 && (k === S.n || S.n <= 6)) P.text("z" + String(k).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]), p[0], p[1], C.purple, { dx: 7, dy: -7, font: `italic 13px ${C.serif}` });
        prev = p;
      }
      ctx.globalAlpha = 1;
      P.dot(1, 0, C.ink3, 3);
    } else {
      const n = S.rootN, T = S.target, R = abs(T) ** (1 / n), t0 = arg(T) / n;
      circle(1, C.ink3, [3, 4]);
      if (Math.abs(R - 1) > 1e-3) circle(R, C.purple, [], 1);
      const roots = Array.from({ length: n }, (_, k) => polar(R, t0 + 2 * Math.PI * k / n));
      ctx.strokeStyle = C.purple; ctx.lineWidth = 1.5; ctx.fillStyle = C.fillBlue; ctx.beginPath();
      roots.forEach((p, k) => k ? ctx.lineTo(P.sx(p[0]), P.sy(p[1])) : ctx.moveTo(P.sx(p[0]), P.sy(p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke();
      roots.forEach((p, k) => { P.dot(p[0], p[1], C.purple, 5.5); P.text("z" + String(k).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]), p[0], p[1], C.purple, { dx: 7, dy: -7, font: `italic 13px ${C.serif}` }); });
      arrow(ctx, T, C.green); lbl(T, "w", C.green);
    }
    if (S.mode !== 2) { arrow(ctx, z, C.red); lbl(z, "z", C.red); }
    // handles
    const hs = S.mode === 0 && S.op !== 4 ? [z, ww] : S.mode === 2 ? [S.target] : [z];
    hs.forEach(p => { ctx.beginPath(); ctx.arc(P.sx(p[0]), P.sy(p[1]), 7, 0, 7); ctx.globalAlpha = .2; ctx.fillStyle = p === S.target || p === ww ? C.green : C.red; ctx.fill(); ctx.globalAlpha = 1; });
  }
  const st = stage(stageEl, draw);
  const snap = v => S.snap ? Math.round(v * (S.mode === 2 ? 4 : 2)) / (S.mode === 2 ? 4 : 2) : Math.round(v * 100) / 100;
  const handle = key => ({
    hit: (x, y) => P && Math.hypot(x - P.sx(S[key][0]), y - P.sy(S[key][1])) < 16,
    move: (x, y) => { S[key] = [snap(P.wx(x)), snap(P.wy(y))]; },
  });
  draggable(st.canvas, () => S.mode === 0 ? (S.op === 4 ? [handle("z")] : [handle("z"), handle("w")]) : S.mode === 1 ? [handle("z")] : [handle("target")], () => sync());

  function sync() {
    boxes.forEach((b, i) => b.hidden = i !== S.mode);
    const { z, w: ww } = S, rz = abs(z), tz = arg(z);
    let f = "", info = "";
    if (S.mode === 0) {
      const r = [add(z, ww), sub(z, ww), mul(z, ww), div(z, ww), [z[0], -z[1]]][S.op];
      const exprs = [
        `(${ctex(z)}) + (${ctex(ww)}) = ${ctex(r)}`,
        `(${ctex(z)}) - (${ctex(ww)}) = ${ctex(r)}`,
        `(${ctex(z)})(${ctex(ww)}) = ${ctex(r)}`,
        `\\dfrac{${ctex(z)}}{${ctex(ww)}} = \\dfrac{(${ctex(z)})(${ctex([ww[0], -ww[1]])})}{${fmt(ww[0] ** 2 + ww[1] ** 2, 3)}} = ${ctex(r)}`,
        `\\overline{${ctex(z)}} = ${ctex(r)}`,
      ];
      f = exprs[S.op];
      info = S.op === 2 ? `<div><span class="k">|zw|</span> = ${fmt(rz, 3)} × ${fmt(abs(ww), 3)} = ${fmt(abs(r), 3)}</div><div><span class="k">arg</span> ${fmt(tz * 180 / Math.PI, 1)}° + ${fmt(arg(ww) * 180 / Math.PI, 1)}° = ${fmt(arg(r) * 180 / Math.PI, 1)}° <span class="k">(mod 360°)</span></div><div class="k">Multiplying multiplies lengths and adds angles.</div>`
        : S.op === 4 ? `<div><span class="k">z·z̄</span> = |z|² = ${fmt(rz * rz, 3)}</div><div class="k">Conjugation reflects in the real axis.</div>`
        : S.op === 3 ? `<div><span class="k">|z/w|</span> = ${fmt(rz / abs(ww), 3)}</div><div class="k">Dividing divides lengths and subtracts angles.</div>`
        : `<div class="k">Add and subtract like vectors: real parts and imaginary parts separately.</div>`;
    } else if (S.mode === 1) {
      const p = cpow(z, S.n);
      f = `\\begin{aligned} z &= ${ctex(z)} = ${fmt(rz, 3)}\\,e^{i\\,${angTex(tz)}} \\\\ z^{${S.n}} &= ${fmt(rz, 3)}^{${S.n}}\\,e^{i\\,${S.n}\\cdot ${angTex(tz)}} = ${ctex(p)}\\end{aligned}`;
      info = `<div><span class="k">r</span> = |z| = ${fmt(rz, 3)}  <span class="k">θ</span> = ${fmt(tz * 180 / Math.PI, 1)}°</div>` +
        `<div class="k">${rz > 1.001 ? "|z| > 1: the powers spiral outwards." : rz < 0.999 ? "|z| < 1: the powers spiral inwards." : "|z| = 1: the powers walk round the unit circle."}</div>`;
    } else {
      const T = S.target, n = S.rootN, R = abs(T) ** (1 / n);
      f = `\\begin{aligned} z^{${n}} &= ${ctex(T)} = ${fmt(abs(T), 3)}\\,e^{i\\,${angTex(arg(T))}} \\\\ z_k &= ${fmt(R, 3)}\\,e^{i(${angTex(arg(T))} + 2\\pi k)/${n}} \\\\ k &= 0, 1, \\dots, ${n - 1} \\end{aligned}`;
      info = abs(T) < 1e-9 ? `<div>z = 0 is the only root (of multiplicity ${n}).</div>` : `<div>${n} roots, evenly spaced ${fmt(360 / n, 1)}° apart on a circle of radius ${fmt(R, 3)}.</div>` +
        (T[0] === 1 && T[1] === 0 ? `<div class="k">These are the ${n}th roots of unity: they sum to 0.</div>` : "");
    }
    tex(formula, f, true);
    readout.innerHTML = info;
    st.redraw();
  }
  sync();
});
