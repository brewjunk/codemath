/* Coordinates & straight lines: drag two points; see the rise/run triangle, y = mx + c, distance and
   midpoint. Optionally a second line (perpendicular through the midpoint, or your own) and where they meet. */
CM.register("lines", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { p: [1, 2], q: [4, 6], second: 0, m2: -1, c2: 7, tri: true, dist: true };
  const snap = v => Math.round(v * 2) / 2;

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag either point"));
  const eq = h("div", { style: "font-size:1.1rem;min-height:1.6em" });
  const readout = h("div", { class: "viz-readout" });
  const m2S = ui.slider({ label: "m_2", min: -4, max: 4, step: 0.5, value: S.m2, onInput: v => { S.m2 = v; sync(); } });
  const c2S = ui.slider({ label: "c_2", min: -8, max: 8, step: 0.5, value: S.c2, onInput: v => { S.c2 = v; sync(); } });
  const own = h("div", {}, m2S.el, c2S.el);
  const second = ui.chips([{ label: "None" }, { label: "Perpendicular" }, { label: "Your own line" }], i => { S.second = i; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Line through P and Q", eq),
    ...ui.section("Show", ui.toggle("Rise and run", true, v => { S.tri = v; sync(); }), ui.toggle("Distance and midpoint", true, v => { S.dist = v; sync(); })),
    ...ui.section("Second line", second.el, own), readout)));

  const line = () => {
    const [x1, y1] = S.p, [x2, y2] = S.q;
    if (x1 === x2) return { vertical: true, k: x1 };
    const m = (y2 - y1) / (x2 - x1);
    return { m, c: y1 - m * x1 };
  };
  const other = () => {
    if (S.second === 2) return { m: S.m2, c: S.c2 };
    if (S.second !== 1) return null;
    const L = line(), M = [(S.p[0] + S.q[0]) / 2, (S.p[1] + S.q[1]) / 2];
    if (L.vertical) return { m: 0, c: M[1] };
    if (L.m === 0) return { vertical: true, k: M[0] };
    const m = -1 / L.m;
    return { m, c: M[1] - m * M[0] };
  };
  const meet = (A, B) => {
    if (!A || !B) return null;
    if (A.vertical && B.vertical) return null;
    if (A.vertical) return [A.k, B.m * A.k + B.c];
    if (B.vertical) return [B.k, A.m * B.k + A.c];
    if (Math.abs(A.m - B.m) < 1e-12) return null;
    const x = (B.c - A.c) / (A.m - B.m);
    return [x, A.m * x + A.c];
  };

  let P = null;
  function drawLine(L, color, width, dash = []) {
    if (L.vertical) P.line(L.k, -100, L.k, 100, color, width, dash);
    else P.line(-100, L.m * -100 + L.c, 100, L.m * 100 + L.c, color, width, dash);
  }
  function draw(ctx, w, hgt) {
    const span = 10;
    P = plot(ctx, w, hgt, { xr: [-span, span], yr: [-span * hgt / w, span * hgt / w] });
    P.grid();
    const L = line(), O = other(), [x1, y1] = S.p, [x2, y2] = S.q;
    drawLine(L, C.blue, 2.6);
    if (O) drawLine(O, C.red, 2, [7, 5]);
    if (S.tri && !L.vertical) {
      P.line(x1, y1, x2, y1, C.ink3, 1.4, [4, 3]); P.line(x2, y1, x2, y2, C.ink3, 1.4, [4, 3]);
      P.text(`run ${fmt(x2 - x1, 2)}`, (x1 + x2) / 2, y1, C.ink3, { align: "center", dy: y2 >= y1 ? 18 : -8, font: `italic 13px ${C.serif}` });
      P.text(`rise ${fmt(y2 - y1, 2)}`, x2, (y1 + y2) / 2, C.ink3, { dx: 8, font: `italic 13px ${C.serif}` });
    }
    if (S.dist) {
      const M = [(x1 + x2) / 2, (y1 + y2) / 2];
      P.dot(M[0], M[1], C.green, 4.5);
      P.text("M", M[0], M[1], C.green, { dx: -16, dy: -8 });
    }
    const X = meet(L, O);
    if (X && Math.abs(X[0]) < 30 && Math.abs(X[1]) < 30) {
      P.dot(X[0], X[1], C.red, 5, true);
      if (S.second === 1) {  // right-angle mark
        const sx = P.sx(X[0]), sy = P.sy(X[1]);
        const dir = L.vertical ? [0, -1] : [1 / Math.hypot(1, L.m), -L.m / Math.hypot(1, L.m)];
        const nrm = [-dir[1], dir[0]], s = 12;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath();
        ctx.moveTo(sx + dir[0] * s, sy + dir[1] * s); ctx.lineTo(sx + dir[0] * s + nrm[0] * s, sy + dir[1] * s + nrm[1] * s); ctx.lineTo(sx + nrm[0] * s, sy + nrm[1] * s); ctx.stroke();
      }
    }
    P.dot(x1, y1, C.blue, 7); P.dot(x2, y2, C.blue, 7);
    P.text("P", x1, y1, C.blue, { dx: 10, dy: -10 }); P.text("Q", x2, y2, C.blue, { dx: 10, dy: -10 });
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P ? ["p", "q"].map(k => ({
    hit: (x, y) => Math.hypot(x - P.sx(S[k][0]), y - P.sy(S[k][1])) < 16,
    move: (x, y) => { S[k] = [Math.max(-9, Math.min(9, snap(P.wx(x)))), Math.max(-7, Math.min(7, snap(P.wy(y))))]; },
  })) : [], () => sync());

  // points snap to halves, so gradients and intercepts are rationals with small denominators
  const t = v => {
    if (Number.isInteger(v)) return String(v);
    for (let d = 2; d <= 40; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-9) return `${n < 0 ? "-" : ""}\\tfrac{${Math.abs(n)}}{${d}}`; }
    return fmt(v, 3).replace("−", "-");
  };
  const eqTex = L => L.vertical ? `x = ${t(L.k)}` : `y = ${L.m === 0 ? "" : L.m === 1 ? "x" : L.m === -1 ? "-x" : t(L.m) + "x"}${L.m === 0 ? t(L.c) : L.c ? (L.c > 0 ? " + " : " - ") + t(Math.abs(L.c)) : ""}`;
  function sync() {
    own.style.display = S.second === 2 ? "" : "none";
    const L = line(), O = other(), [x1, y1] = S.p, [x2, y2] = S.q;
    tex(eq, eqTex(L));
    const d = Math.hypot(x2 - x1, y2 - y1);
    let out = L.vertical ? `<div>vertical: run = 0, no gradient</div>` : `<div>m = rise/run = ${fmt(y2 - y1, 2)}/${fmt(x2 - x1, 2)} = ${fmt(L.m, 3)}</div>`;
    out += `<div class="k">d = √(${fmt(x2 - x1, 2)}² + ${fmt(y2 - y1, 2)}²) = ${fmt(d, 3)}</div><div class="k">M = (${fmt((x1 + x2) / 2, 2)}, ${fmt((y1 + y2) / 2, 2)})</div>`;
    if (O) {
      const X = meet(L, O);
      out += `<div style="margin-top:.4rem">second: ${O.vertical ? `x = ${fmt(O.k, 2)}` : `y = ${fmt(O.m, 3)}x ${O.c < 0 ? "−" : "+"} ${fmt(Math.abs(O.c), 2)}`}</div>`;
      if (!L.vertical && !O.vertical) out += `<div class="k">m₁·m₂ = ${fmt(L.m * O.m, 3)}${Math.abs(L.m * O.m + 1) < 1e-9 ? " → perpendicular" : Math.abs(L.m - O.m) < 1e-9 ? " (equal m: parallel)" : ""}</div>`;
      out += X ? `<div class="k">meet at (${fmt(X[0], 2)}, ${fmt(X[1], 2)})</div>` : `<div class="k">parallel: they never meet</div>`;
    }
    readout.innerHTML = out;
    st.redraw();
  }
  sync();
});
