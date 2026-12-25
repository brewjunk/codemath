/* Powers, roots & absolute value: b^n for negative and fractional n, n-th roots, and |x − a| as distance. */
CM.register("powers", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { mode: 0, b: 2, n: 3, x: 9, k: 2, p: -2, a: 3 };
  const FRAC = { "0.5": "\\tfrac12", "-0.5": "-\\tfrac12", "1.5": "\\tfrac32", "-1.5": "-\\tfrac32", "2.5": "\\tfrac52", "-2.5": "-\\tfrac52" };
  const ntex = n => FRAC[String(n)] || fmt(n, 2).replace("−", "-");

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the point"));
  const title = h("div", { style: "font-size:1.1rem;min-height:2.4em" });
  const note = h("div", { class: "viz-readout" });
  const nS = ui.slider({ label: "n", min: -3, max: 3, step: 0.5, value: S.n, onInput: v => { S.n = v; sync(); } });
  const bChips = ui.chips([{ tex: "2" }, { tex: "3" }, { tex: "4" }, { tex: "\\tfrac12" }], i => { S.b = [2, 3, 4, 0.5][i]; sync(); });
  const xS = ui.slider({ label: "x", min: 0, max: 16, step: 0.25, value: S.x, onInput: v => { S.x = v; sync(); } });
  const kChips = ui.chips([{ tex: "\\sqrt{x}" }, { tex: "\\sqrt[3]{x}" }, { tex: "\\sqrt[4]{x}" }], i => { S.k = i + 2; sync(); });
  const pS = ui.slider({ label: "x", min: -8, max: 8, step: 0.5, value: S.p, onInput: v => { S.p = v; sync(); } });
  const aS = ui.slider({ label: "a", min: -8, max: 8, step: 0.5, value: S.a, onInput: v => { S.a = v; sync(); } });
  const boxes = [
    h("div", {}, ...ui.section("Base and exponent", bChips.el, nS.el)),
    h("div", {}, ...ui.section("Root", kChips.el, xS.el)),
    h("div", {}, ...ui.section("Points on the line", pS.el, aS.el)),
  ];
  const modes = ui.chips([{ label: "Powers bⁿ" }, { label: "Roots" }, { label: "Absolute value" }], i => { S.mode = i; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), ...boxes, title, note)));

  let P = null;
  function draw(ctx, w, hgt) {
    if (S.mode === 2) return drawAbs(ctx, w, hgt);
    if (S.mode === 0) {
      const top = Math.max(9, Math.min(70, S.b ** 3 * 1.1));
      P = plot(ctx, w, hgt, { xr: [-3.6, 3.6], yr: [-top * 0.08, top] });
      P.grid();
      P.curve(x => S.b ** x, C.blue, 2.6);
      for (let n = -3; n <= 3; n++) P.dot(n, S.b ** n, C.ink3, 3);
      const y = S.b ** S.n;
      P.line(S.n, 0, S.n, y, C.blue, 1, [3, 3]); P.line(0, y, S.n, y, C.blue, 1, [3, 3]);
      P.dot(S.n, y, C.red, 7);
      P.text(`${S.b === 0.5 ? "(1/2)" : S.b}ⁿ`, 2.4, S.b ** 2.4, C.blue, { dx: 8, dy: 4 });
    } else {
      P = plot(ctx, w, hgt, { xr: [-1, 17], yr: [-0.6, 5] });
      P.grid();
      const k = S.k, r = x => x ** (1 / k);
      P.curve(x => x >= 0 ? r(x) : NaN, C.blue, 2.6);
      P.curve(x => x >= 0 ? x ** (1 / 2) : NaN, C.ink3, 1, [4, 4]);
      const y = r(S.x);
      P.line(S.x, 0, S.x, y, C.blue, 1, [3, 3]); P.line(0, y, S.x, y, C.blue, 1, [3, 3]);
      P.dot(S.x, y, C.red, 7);
      for (let m = 0; m ** k <= 16; m++) P.dot(m ** k, m, C.ink, 3.5);
    }
  }
  function drawAbs(ctx, w, hgt) {
    P = plot(ctx, w, hgt, { xr: [-9.5, 9.5], yr: [-4, 4] });
    const y0 = P.sy(0), sx = P.sx;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(w, y0); ctx.stroke();
    ctx.font = `12px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.textAlign = "center";
    for (let t = -9; t <= 9; t++) { ctx.beginPath(); ctx.moveTo(sx(t), y0 - 5); ctx.lineTo(sx(t), y0 + 5); ctx.stroke(); ctx.fillText(fmt(t, 0), sx(t), y0 + 20); }
    const arc = (from, to, lift, color, label) => {
      const yA = P.sy(lift);
      ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(sx(from), y0); ctx.lineTo(sx(from), yA); ctx.lineTo(sx(to), yA); ctx.lineTo(sx(to), y0); ctx.stroke();
      ctx.fillStyle = color; ctx.font = `italic 15px ${C.serif}`; ctx.fillText(label, (sx(from) + sx(to)) / 2, yA - 8);
    };
    arc(0, S.p, 1.2, C.blue, `|x| = ${fmt(Math.abs(S.p), 2)}`);
    arc(S.a, S.p, -1.6, C.red, `|x − a| = ${fmt(Math.abs(S.p - S.a), 2)}`);
    ctx.textAlign = "left";
    P.dot(S.p, 0, C.blue, 7); P.dot(S.a, 0, C.red, 7); P.dot(0, 0, C.ink, 3);
    P.text("x", S.p, 0, C.blue, { dx: -4, dy: -14 }); P.text("a", S.a, 0, C.red, { dx: -4, dy: 30 });
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => {
    if (!P) return [];
    if (S.mode === 0) return [{ hit: (x, y) => Math.hypot(x - P.sx(S.n), y - P.sy(S.b ** S.n)) < 18, move: x => { S.n = Math.max(-3, Math.min(3, Math.round(P.wx(x) * 2) / 2)); nS.set(S.n); } }];
    if (S.mode === 1) return [{ hit: (x, y) => Math.hypot(x - P.sx(S.x), y - P.sy(S.x ** (1 / S.k))) < 18, move: x => { S.x = Math.max(0, Math.min(16, Math.round(P.wx(x) * 4) / 4)); xS.set(S.x); } }];
    const near = (v, x, y) => Math.abs(x - P.sx(v)) < 14 && Math.abs(y - P.sy(0)) < 18;
    return [
      { hit: (x, y) => near(S.p, x, y), move: x => { S.p = Math.max(-8, Math.min(8, Math.round(P.wx(x) * 2) / 2)); pS.set(S.p); } },
      { hit: (x, y) => near(S.a, x, y), move: x => { S.a = Math.max(-8, Math.min(8, Math.round(P.wx(x) * 2) / 2)); aS.set(S.a); } },
    ];
  }, () => sync());

  function sync() {
    boxes.forEach((b, i) => { b.style.display = i === S.mode ? "" : "none"; });
    const bt = S.b === 0.5 ? "\\left(\\tfrac12\\right)" : String(S.b);
    if (S.mode === 0) {
      const n = S.n, v = S.b ** n, nt = ntex(n);
      let why;
      if (n === 0) why = `${bt}^{0} = 1`;
      else if (Number.isInteger(n)) why = n > 0 ? `${bt}^{${n}} = ${fmt(v, 4)}` : `${bt}^{${n}} = \\frac{1}{${bt}^{${-n}}} = ${fmt(v, 4)}`;
      else {
        const m = n * 2;  // half-integer: (√b)^m
        why = `${bt}^{${nt}} = \\left(\\sqrt{${S.b === 0.5 ? "\\tfrac12" : S.b}}\\right)^{${m}} \\approx ${fmt(v, 4)}`;
      }
      tex(title, why);
      note.innerHTML = `<div>Each step right multiplies by ${S.b === 0.5 ? "1/2" : S.b}; each step left divides.</div><div class="k">negative exponent = one over, never negative</div><div class="k">½ exponent = square root</div>`;
    } else if (S.mode === 1) {
      const k = S.k, v = S.x ** (1 / k), rt = k === 2 ? `\\sqrt{${fmt(S.x, 2)}}` : `\\sqrt[${k}]{${fmt(S.x, 2)}}`;
      tex(title, `${rt} = ${fmt(S.x, 2)}^{1/${k}} \\approx ${fmt(v, 4)}`);
      note.innerHTML = `<div>The black dots are the perfect ${k === 2 ? "squares" : k === 3 ? "cubes" : "4th powers"}: m^${k} ↦ m.</div><div class="k">check: ${fmt(v, 4)}^${k} ≈ ${fmt(v ** k, 3)}</div><div class="k">dashed: √x for comparison</div>`;
    } else {
      tex(title, `|x - a| = |${fmt(S.p, 2).replace("−", "-")} - (${fmt(S.a, 2).replace("−", "-")})| = ${fmt(Math.abs(S.p - S.a), 2)}`);
      note.innerHTML = `<div>|x − a| is the distance from x to a.</div><div class="k">|x| is the distance from x to 0</div><div class="k">|x − a| = r has two solutions: a ± r</div>`;
    }
    stageEl.querySelector(".viz-hint").textContent = S.mode === 2 ? "Drag x or a along the line" : "Drag the red point";
    st.redraw();
  }
  sync();
});
