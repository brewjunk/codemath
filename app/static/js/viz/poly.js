/* Polynomials: drag the roots, scale the leading coefficient; divide by (x − a) and see the remainder theorem. */
CM.register("poly", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const S = { roots: [-2, 0.5, 2.5], lead: 0.5, a: 1, showDiv: true, div: 0 };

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
  // divisors for long division, highest power first
  const DIVS = [null, [1, 0, 1], [1, -1, -1], [2, 1]];
  const divChips = ui.chips([{ tex: "x - a" }, { tex: "x^2 + 1" }, { tex: "x^2 - x - 1" }, { tex: "2x + 1" }], i => { S.div = i; sync(); });
  const aBox = h("div", {}, aS.el);
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Degree", nChips.el), ...ui.section("Leading coefficient", leadS.el),
    ...ui.section("Factored", factored), ...ui.section("Expanded", expanded),
    ...ui.section("Divide by", divChips.el, aBox, division, identity), readout)));
  /** Long division c ÷ d: quotient, remainder and one step per quotient term. */
  function longdiv(c, d) {
    const rem = c.slice(), q = Array(Math.max(1, c.length - d.length + 1)).fill(0), steps = [];
    for (let i = 0; i + d.length <= c.length; i++) {
      const k = rem[i] / d[0]; q[i] = k;
      const prod = Array(c.length).fill(0); d.forEach((v, j) => { prod[i + j] = v * k; });
      for (let j = 0; j < c.length; j++) rem[j] -= prod[j];
      rem[i] = 0; steps.push({ prod, rem: rem.slice() });
    }
    return { q, r: rem.slice(c.length - d.length + 1), steps };
  }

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
    aBox.style.display = S.div === 0 ? "" : "none";
    S.showDiv = S.div === 0;
    let r;
    if (S.div === 0) {
      const sy = synthetic(c, S.a); r = sy.r;
      tex(division, `\\begin{array}{r|${"r".repeat(c.length)}} ${S.a} & ${c.map(v => n(v)).join(" & ")} \\\\ \\hline & ${sy.row.map(v => n(v)).join(" & ")} \\end{array}`, true);
      tex(identity, `p(x) = (x ${S.a >= 0 ? "-" : "+"} ${Math.abs(S.a)})\\left(${polyTex(sy.q)}\\right) ${n(r) >= 0 ? "+" : "-"} ${Math.abs(n(r))}`);
    } else {
      const d = DIVS[S.div];
      if (c.length < d.length) { tex(division, `\\deg p < \\deg d\\text{: the quotient is } 0`); tex(identity, `p(x) = 0\\cdot d(x) + p(x)`); r = NaN; }
      else {
        const L = longdiv(c, d), cols = c.length, cell = (v, p) => { v = n(v); if (v === 0) return ""; const mag = Math.abs(v); return `${v < 0 ? "-" : "+"}${mag === 1 && p > 0 ? "" : mag}${p === 0 ? "" : p === 1 ? "x" : `x^{${p}}`}`; };
        const rowOf = arr => { let first = true; return arr.map((v, j) => { let c = cell(v, cols - 1 - j); if (c && first) { c = c.replace(/^\+/, ""); first = false; } return c; }).join(" & "); };
        const qArr = Array(cols).fill(0); L.q.forEach((v, i) => { qArr[i + d.length - 1] = v; });
        const qRow = (() => { let first = true; return qArr.map((v, j) => { if (j < d.length - 1) return ""; let c = cell(v, cols - 1 - j); if (c && first) { c = c.replace(/^\+/, ""); first = false; } return c; }).join(" & "); })();
        let body = `\\scriptstyle q & ${qRow} \\\\ \\hline & ${rowOf(c)}`;
        L.steps.forEach(st => { body += ` \\\\ - & ${rowOf(st.prod)} \\\\ \\hdashline & ${rowOf(st.rem)}`; });
        tex(division, `\\begin{array}{c${"r".repeat(cols)}} ${body} \\end{array}`, true);
        tex(identity, `p(x) = (${polyTex(d)})\\left(${polyTex(L.q)}\\right) + \\left(${polyTex(L.r)}\\right)`);
        r = L.r.every(v => Math.abs(v) < 1e-9) ? 0 : NaN;
      }
    }
    const sum = S.roots.reduce((a, b) => a + b, 0), prod = S.roots.reduce((a, b) => a * b, 1);
    readout.innerHTML = (S.div === 0 ? `<div><span class="k">remainder</span> ${fmt(r, 3)} = p(${S.a})${Math.abs(r) < 1e-9 ? ' <span class="k">so (x − a) is a factor</span>' : ""}</div>`
      : `<div><span class="k">long division</span> deg(remainder) < deg(divisor)${r === 0 ? ' <span class="k">remainder 0: it divides exactly</span>' : ""}</div>`) +
      `<div><span class="k">sum of roots</span> ${fmt(sum, 3)} = −(next coeff)/(lead)  <span class="k">product</span> ${fmt(prod, 3)}</div>` +
      `<div class="k">Degree ${deg}: at most ${deg} roots, at most ${deg - 1} turning points (hollow dots). Ends ${deg % 2 ? "go opposite ways" : "point the same way"}.</div>`;
    st.redraw();
  }
  sync();
});
