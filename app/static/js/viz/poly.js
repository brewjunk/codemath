/* Polynomials: drag the roots, scale the leading coefficient; divide by (x − a) and see the remainder theorem. */
CM.register("poly", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { roots: [-2, 0.5, 2.5], lead: 0.5, a: 1, showDiv: true };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the roots along the x-axis"));
  const nChips = ui.chips([{ label: "Degree 1" }, { label: "2" }, { label: "3" }, { label: "4" }], i => {
    const base = [-2, 0.5, 2.5, 3.5]; S.roots = base.slice(0, i + 1); sync();
  }, 2);
  const leadS = ui.slider({ label: "c", min: -2, max: 2, step: 0.05, value: S.lead, onInput: v => { S.lead = Math.abs(v) < 0.05 ? 0.05 : v; sync(); } });
  const aS = ui.slider({ label: "a", min: -4, max: 4, step: 0.5, value: S.a, onInput: v => { S.a = v; sync(); } });
  const factored = h("div", { style: "font-size:1rem;line-height:1.8" });
  const expanded = h("div", { style: "font-size:1rem;line-height:1.8" });
  const division = h("div", { style: "font-size:.95rem;overflow-x:auto" });
  const identity = h("div", { style: "font-size:.95rem;line-height:1.8" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Degree", nChips.el), ...ui.section("Leading coefficient", leadS.el),
    ...ui.section("Factored", factored), ...ui.section("Expanded", expanded),
    ...ui.section("Divide by (x − a)", aS.el, division, identity), readout)));

  // coefficients, highest power first
  const coeffs = () => S.roots.reduce((c, r) => { const out = Array(c.length + 1).fill(0); c.forEach((v, i) => { out[i] += v; out[i + 1] -= v * r; }); return out; }, [S.lead]);
  const evalP = (c, x) => c.reduce((a, v) => a * x + v, 0);
  function synthetic(c, a) { const q = [c[0]]; for (let i = 1; i < c.length; i++) q.push(c[i] + q[i - 1] * a); return { q: q.slice(0, -1), r: q[q.length - 1], row: q }; }
  const n = v => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? 0 : r; };
  function polyTex(c) {
    const d = c.length - 1; let s = "";
    c.forEach((v, i) => {
      v = n(v); if (v === 0) return; const p = d - i, mag = Math.abs(v);
      const coef = mag === 1 && p > 0 ? "" : String(mag), term = p === 0 ? "" : p === 1 ? "x" : `x^{${p}}`;
      s += (s ? (v < 0 ? " - " : " + ") : (v < 0 ? "-" : "")) + coef + term;
    });
    return s || "0";
  }

  let P = null;
  function draw(ctx, w, hgt) {
    const c = coeffs();
    P = plot(ctx, w, hgt, { xr: [-5, 5], yr: [-5 * hgt / w, 5 * hgt / w] });
    P.grid();
    P.curve(x => evalP(c, x), C.blue, 2.8);
    if (S.showDiv) {
      const pa = evalP(c, S.a);
      P.line(S.a, 0, S.a, pa, C.amber, 1.5, [4, 3]);
      P.dot(S.a, pa, C.amber, 5.5);
      P.text(`p(${fmt(S.a)}) = ${fmt(pa, 3)}`, S.a, pa, C.amber, { dx: 8, dy: pa >= 0 ? -10 : 18 });
    }
    // turning points: roots of p' (numeric scan)
    const dc = c.slice(0, -1).map((v, i) => v * (c.length - 1 - i));
    for (let x = -5; x < 5; x += 0.01) { const a = evalP(dc, x), b = evalP(dc, x + 0.01); if (a === 0 || a * b < 0) P.dot(x + 0.005, evalP(c, x + 0.005), C.ink3, 3.5, true); }
    S.roots.forEach(r => { P.dot(r, 0, C.red, 7); });
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P ? S.roots.map((r, k) => ({
    hit: (x, y) => Math.hypot(x - P.sx(S.roots[k]), y - P.sy(0)) < 14,
    move: x => { S.roots[k] = Math.max(-4.5, Math.min(4.5, Math.round(P.wx(x) * 4) / 4)); },
  })) : [], () => sync());

  function sync() {
    const c = coeffs(), deg = c.length - 1;
    const counts = {}; S.roots.forEach(r => counts[r] = (counts[r] || 0) + 1);
    const fac = Object.entries(counts).sort((a, b) => a[0] - b[0]).map(([r, m]) => {
      r = +r; const f = r === 0 ? "x" : `(x ${r > 0 ? "-" : "+"} ${Math.abs(r)})`; return m > 1 ? `${f}^{${m}}` : f;
    }).join("");
    tex(factored, `p(x) = ${n(S.lead) === 1 ? "" : n(S.lead) === -1 ? "-" : n(S.lead)}${fac}`);
    tex(expanded, `p(x) = ${polyTex(c)}`);
    const { q, r, row } = synthetic(c, S.a);
    tex(division, `\\begin{array}{r|${"r".repeat(c.length)}} ${S.a} & ${c.map(v => n(v)).join(" & ")} \\\\ \\hline & ${row.map(v => n(v)).join(" & ")} \\end{array}`, true);
    tex(identity, `p(x) = (x ${S.a >= 0 ? "-" : "+"} ${Math.abs(S.a)})\\left(${polyTex(q)}\\right) ${n(r) >= 0 ? "+" : "-"} ${Math.abs(n(r))}`);
    const sum = S.roots.reduce((a, b) => a + b, 0), prod = S.roots.reduce((a, b) => a * b, 1);
    readout.innerHTML = `<div><span class="k">remainder</span> ${fmt(r, 3)} = p(${S.a})${Math.abs(r) < 1e-9 ? ' <span class="k">so (x − a) is a factor</span>' : ""}</div>` +
      `<div><span class="k">sum of roots</span> ${fmt(sum, 3)} = −(next coeff)/(lead)  <span class="k">product</span> ${fmt(prod, 3)}</div>` +
      `<div class="k">Degree ${deg}: at most ${deg} roots, at most ${deg - 1} turning points (hollow dots). Ends ${deg % 2 ? "go opposite ways" : "point the same way"}.</div>`;
    st.redraw();
  }
  sync();
});
