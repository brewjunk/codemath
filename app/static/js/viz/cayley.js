/* Groups: Cayley tables for Z_n, Z_n^*, dihedral and Klein groups; click an element to see its cyclic subgroup, order and cosets; dihedral elements act on a polygon. */
CM.register("cayley", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const sup = k => k === 1 ? "" : String(k).split("").map(d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");

  function cyclic(n) { return { name: `ℤ${n} under +`, tex: `(\\mathbb Z_{${n}}, +)`, els: [...Array(n).keys()], label: x => String(x), op: (a, b) => (a + b) % n, abelian: true }; }
  function units(n) { const els = [...Array(n).keys()].filter(x => x > 0 && gcd(x, n) === 1); return { name: `ℤ${n}* under ×`, tex: `(\\mathbb Z_{${n}}^{*}, \\times)`, els, label: x => String(x), op: (a, b) => a * b % n, abelian: true }; }
  function dihedral(n) {
    const els = []; for (let f = 0; f < 2; f++) for (let k = 0; k < n; k++) els.push([k, f]);
    const key = ([k, f]) => f * n + k;
    return { name: `D${n} (symmetries of a ${n === 3 ? "triangle" : n === 4 ? "square" : "pentagon"})`, tex: `D_{${n}}`, n, els: els.map(key),
      label: x => { const k = x % n, f = x >= n; return (k === 0 && !f) ? "e" : `${k ? "r" + sup(k) : ""}${f ? "s" : ""}`; },
      op: (x, y) => { const [a, f] = [x % n, x >= n ? 1 : 0], [b, g] = [y % n, y >= n ? 1 : 0]; return key([((a + (f ? -b : b)) % n + n) % n, (f + g) % 2]); },
      act: (x, i) => { const k = x % n, f = x >= n; return (((f ? -i : i) + k) % n + n) % n; }, abelian: false };
  }
  const klein = { name: "Klein four-group V₄", tex: "V_4 = \\mathbb Z_2 \\times \\mathbb Z_2", els: [0, 1, 2, 3], label: x => ["e", "a", "b", "c"][x], op: (a, b) => a ^ b, abelian: true };
  const GROUPS = [cyclic(4), cyclic(6), units(7), units(8), units(12), klein, dihedral(3), dihedral(4)];
  const S = { g: 6, sel: null, cell: null };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Click an element (row label) for its subgroup; click a cell to see the product"));
  const gChips = ui.chips(GROUPS.map(G => ({ tex: G.tex })), i => { S.g = i; S.sel = null; S.cell = null; sync(); }, 6);
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Group", gChips.el), ...ui.section("Element", formula), readout)));

  const G = () => GROUPS[S.g];
  const ident = () => G().els.find(e => G().els.every(x => G().op(e, x) === x));
  const gen = x => { const out = [ident()]; let y = x; while (y !== ident()) { out.push(y); y = G().op(y, x); } return out; };
  const inverse = x => G().els.find(y => G().op(x, y) === ident());
  let L = null;

  function draw(ctx, w, hgt) {
    const g = G(), n = g.els.length, poly = !!g.act, tw = poly ? w * .62 : w - 20;
    const cell = Math.min((tw - 30) / (n + 1), (hgt - 30) / (n + 1), 54), ox = 14, oy = 14;
    L = { cell, ox, oy };
    const sub = S.sel !== null ? new Set(gen(S.sel)) : null;
    const hue = i => `hsla(${(i * 360 / n + 200) % 360}, 55%, 55%, .28)`;
    const idx = x => g.els.indexOf(x);
    ctx.font = `600 ${Math.round(cell * .32)}px ${C.serif}`; ctx.textAlign = "center";
    ctx.fillStyle = C.ink; ctx.fillText("∘", ox + cell / 2, oy + cell * .62);
    g.els.forEach((x, i) => {
      [[ox + (i + 1) * cell, oy], [ox, oy + (i + 1) * cell]].forEach(([X, Y]) => {
        ctx.fillStyle = S.sel === x ? C.ink : C.paper; ctx.fillRect(X + 1, Y + 1, cell - 2, cell - 2);
        ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.strokeRect(X + 1, Y + 1, cell - 2, cell - 2);
        ctx.fillStyle = S.sel === x ? C.paper : C.ink; ctx.fillText(g.label(x), X + cell / 2, Y + cell * .62);
      });
    });
    ctx.font = `${Math.round(cell * .3)}px ${C.serif}`;
    g.els.forEach((a, i) => g.els.forEach((b, j) => {
      const X = ox + (j + 1) * cell, Y = oy + (i + 1) * cell, r = g.op(a, b), dim = sub && !(sub.has(a) && sub.has(b));
      ctx.fillStyle = C.paper; ctx.fillRect(X + 1, Y + 1, cell - 2, cell - 2);
      ctx.globalAlpha = dim ? .25 : 1; ctx.fillStyle = hue(idx(r)); ctx.fillRect(X + 1, Y + 1, cell - 2, cell - 2);
      ctx.fillStyle = r === ident() ? C.red : C.ink; ctx.fillText(g.label(r), X + cell / 2, Y + cell * .62); ctx.globalAlpha = 1;
      if (S.cell && S.cell[0] === i && S.cell[1] === j) { ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.strokeRect(X + 2, Y + 2, cell - 4, cell - 4); }
    }));
    ctx.textAlign = "left";
    if (poly) {
      // the polygon acted on by the selected element (or the clicked product)
      const k = g.n, cx = tw + (w - tw) / 2, cy = hgt * .42, R = Math.min((w - tw) / 2 - 20, hgt * .25);
      const el = S.cell ? g.op(g.els[S.cell[0]], g.els[S.cell[1]]) : S.sel ?? ident();
      const P = i => { const t = -Math.PI / 2 + 2 * Math.PI * i / k; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; };
      ctx.strokeStyle = C.rule; ctx.setLineDash([4, 4]); ctx.beginPath(); for (let i = 0; i <= k; i++) { const [x, y] = P(i % k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
      const VC = [C.blue, C.amber, C.green, C.purple, C.red];
      ctx.fillStyle = C.fillBlue; ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= k; i++) { const [x, y] = P(g.act(el, i % k)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.fill(); ctx.stroke();
      for (let i = 0; i < k; i++) { const [x, y] = P(g.act(el, i)); ctx.fillStyle = VC[i]; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `600 12px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(i + 1), x, y + 4); ctx.textAlign = "left"; }
      ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillText(`after ${g.label(el)}`, cx, cy + R + 34); ctx.fillStyle = C.ink3; ctx.font = `italic 11px ${C.serif}`;
      ctx.fillText("r = rotate 360°/" + k + ",  s = flip", cx, cy + R + 52); ctx.textAlign = "left";
    }
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    if (!L) return;
    const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, n = G().els.length;
    const c = Math.floor((x - L.ox) / L.cell), rr = Math.floor((y - L.oy) / L.cell);
    if (c < 0 || rr < 0 || c > n || rr > n) return;
    if (c === 0 && rr >= 1) { const el = G().els[rr - 1]; S.sel = S.sel === el ? null : el; S.cell = null; }
    else if (rr === 0 && c >= 1) { const el = G().els[c - 1]; S.sel = S.sel === el ? null : el; S.cell = null; }
    else if (rr >= 1 && c >= 1) { S.cell = [rr - 1, c - 1]; }
    sync();
  });

  function sync() {
    const g = G(), n = g.els.length, lab = x => g.label(x).replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, m => `^{${[...m].map(ch => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(ch)).join("")}}`);
    const commutes = g.els.every(a => g.els.every(b => g.op(a, b) === g.op(b, a)));
    const cyclicG = g.els.some(x => gen(x).length === n);
    let f = `|${g.tex.split("=")[0]}| = ${n},\\quad \\text{${commutes ? "abelian" : "non-abelian"}${cyclicG ? ", cyclic" : ""}}`;
    let extra = "";
    if (S.cell) {
      const a = g.els[S.cell[0]], b = g.els[S.cell[1]], ab = g.op(a, b), ba = g.op(b, a);
      f = `${lab(a)} \\circ ${lab(b)} = ${lab(ab)}` + (ab !== ba ? `,\\quad ${lab(b)} \\circ ${lab(a)} = ${lab(ba)}` : "");
      extra = ab !== ba ? `<div class="k">Order matters here: the group is non-abelian.</div>` : "";
    } else if (S.sel !== null) {
      const H = gen(S.sel), cos = [];
      const seen = new Set(); g.els.forEach(x => { if (!seen.has(x)) { const c = H.map(h2 => g.op(x, h2)); c.forEach(v => seen.add(v)); cos.push(c); } });
      f = `\\langle ${lab(S.sel)} \\rangle = \\{${H.map(lab).join(", ")}\\},\\quad \\operatorname{ord}(${lab(S.sel)}) = ${H.length}`;
      extra = `<div><span class="k">inverse</span> ${g.label(inverse(S.sel))}  <span class="k">Lagrange</span> ${H.length} divides ${n}: there are ${n / H.length} cosets</div>` +
        `<div class="k">${cos.map(c => "{" + c.map(g.label).join(", ") + "}").join("  ")}</div>` + (H.length === n ? `<div><b>${g.label(S.sel)} generates the whole group.</b></div>` : "");
    }
    tex(formula, f, true);
    readout.innerHTML = extra || `<div class="k">Each row and column is a permutation of the elements (the Latin square property), because every element has an inverse. Red marks the identity.</div>`;
    st.redraw();
  }
  sync();
});
