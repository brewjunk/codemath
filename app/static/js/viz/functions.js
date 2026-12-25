/* Functions & graphs: transform y = a·f(b(x − h)) + k, and reflect to get the inverse. */
CM.register("functions", root => {
  const { h, stage, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const BASES = [
    { tex: "x^2", f: x => x * x, injective: false },
    { tex: "x^3", f: x => x ** 3, injective: true },
    { tex: "\\sqrt{x}", f: x => x >= 0 ? Math.sqrt(x) : NaN, injective: true },
    { tex: "|x|", f: Math.abs, injective: false },
    { tex: "\\tfrac1x", f: x => 1 / x, injective: true },
    { tex: "\\sin x", f: Math.sin, injective: false },
    { tex: "2^x", f: x => 2 ** x, injective: true },
  ];
  const S = { i: 0, a: 1, b: 1, hh: 2, k: -1, orig: true, inv: false };
  const B = () => BASES[S.i];
  const g = x => S.a * B().f(S.b * (x - S.hh)) + S.k;

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Move the sliders: watch which way the graph goes"));
  const formula = h("div", { style: "font-size:1.15rem" });
  const chips = ui.chips(BASES.map(b => ({ tex: b.tex })), i => { S.i = i; sync(); });
  const mk = (label, key, min, max, step) => ui.slider({ label, min, max, step, value: S[key], onInput: v => { S[key] = key === "b" && Math.abs(v) < 0.1 ? 0.1 * Math.sign(v || 1) : v; sync(); } });
  const sa = mk("a", "a", -3, 3, 0.1), sb = mk("b", "b", -3, 3, 0.1), sh = mk("h", "hh", -4, 4, 0.1), sk = mk("k", "k", -4, 4, 0.1);
  const notes = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.9rem;line-height:1.5" });
  const reset = h("button", { class: "btn small", type: "button", onclick: () => {
    Object.assign(S, { a: 1, b: 1, hh: 0, k: 0 }); [sa, sb, sh, sk].forEach((s, j) => s.set([1, 1, 0, 0][j])); sync();
  } }, "Reset");
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Base function f", chips.el, formula),
    ...ui.section("Transform", sa.el, sb.el, sh.el, sk.el, reset),
    ...ui.section("Show", ui.toggle("Original f(x)", true, v => { S.orig = v; sync(); }), ui.toggle("Inverse (reflect in y = x)", false, v => { S.inv = v; sync(); })),
    notes)));

  function draw(ctx, w, hgt) {
    const P = plot(ctx, w, hgt, { xr: [-6, 6], yr: [-6 * hgt / w, 6 * hgt / w] });
    P.grid();
    if (S.inv) P.line(-10, -10, 10, 10, C.axis, 1, [4, 4]);
    if (S.orig) { ctx.globalAlpha = .35; P.curve(B().f, C.ink, 2, [5, 4]); ctx.globalAlpha = 1; }
    P.curve(g, C.blue, 2.8);
    if (S.inv) {
      // Reflect the transformed graph: plot the points (g(t), t).
      ctx.beginPath(); let pen = false;
      for (let t = -8; t <= 8; t += 0.01) {
        const y = g(t);
        if (!isFinite(y) || Math.abs(y) > 50) { pen = false; continue; }
        const X = P.sx(y), Y = P.sy(t);
        pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true;
      }
      ctx.strokeStyle = C.red; ctx.lineWidth = 2.4; ctx.stroke();
    }
    // Mark the image of the origin's "anchor" point (h, k)
    P.dot(S.hh, S.k, C.blue, 4.5, true);
  }
  const st = stage(stageEl, draw);

  const num = v => fmt(v, 1).replace("−", "-");
  function sync() {
    const inner = S.b === 1 ? (S.hh ? `x ${S.hh > 0 ? "-" : "+"} ${num(Math.abs(S.hh))}` : "x") : `${num(S.b)}(x ${S.hh >= 0 ? "-" : "+"} ${num(Math.abs(S.hh))})`;
    const base = B().tex.replace(/x/g, "\\square");
    const sub = base.replace(/\\square/g, inner === "x" ? "x" : `(${inner})`);
    tex(formula, `y = ${S.a === 1 ? "" : S.a === -1 ? "-" : num(S.a)}\\,${sub} ${S.k ? (S.k > 0 ? "+" : "-") + " " + num(Math.abs(S.k)) : ""}`);
    const lines = [];
    if (S.a !== 1) lines.push(S.a < 0 ? `a < 0 flips the graph upside down (reflect in the x-axis), stretching by ${num(Math.abs(S.a))}.` : `a = ${num(S.a)} stretches vertically by ${num(S.a)}.`);
    if (S.b !== 1) lines.push(S.b < 0 ? `b < 0 mirrors left–right (reflect in the y-axis) and squeezes by ${num(Math.abs(S.b))}.` : `b = ${num(S.b)} squeezes horizontally by a factor ${num(S.b)}: the opposite of what you might guess.`);
    if (S.hh) lines.push(`h = ${num(S.hh)} shifts ${S.hh > 0 ? "right" : "left"}: x − h is zero at x = h.`);
    if (S.k) lines.push(`k = ${num(S.k)} shifts ${S.k > 0 ? "up" : "down"}.`);
    if (S.inv) lines.push(B().injective ? "f is one-to-one, so the reflection is a function: the inverse f⁻¹." : "f is not one-to-one, so the reflection fails the vertical line test: no inverse unless you restrict the domain.");
    notes.innerHTML = lines.length ? lines.map(l => `<div>${l}</div>`).join("") : '<div class="k">Identity transform: y = f(x).</div>';
    st.redraw();
  }
  sync();
});
