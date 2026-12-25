/* Boolean algebra: click a Karnaugh map to set outputs; see prime-implicant groups, the minimal sum of products and its circuit. */
CM.register("kmap", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const GRAY2 = [0, 1, 3, 2];
  const PRESETS = [
    { name: "Majority", n: 3, on: [3, 5, 6, 7] },
    { name: "XOR", n: 2, on: [1, 2] },
    { name: "Corners", n: 4, on: [0, 2, 8, 10] },
    { name: "7-seg 'e'", n: 4, on: [0, 2, 6, 8], dc: [10, 11, 12, 13, 14, 15] },
    { name: "Random", n: 4, on: null },
  ];
  const S = { n: 3, vals: [] };   // vals[m] = 0 | 1 | 2 (don't care)
  function load(i) {
    const p = PRESETS[i]; S.n = p.n; S.vals = Array(1 << p.n).fill(0);
    if (p.on) { p.on.forEach(m => S.vals[m] = 1); (p.dc || []).forEach(m => S.vals[m] = 2); }
    else S.vals = S.vals.map(() => Math.random() < 0.45 ? 1 : 0);
  }
  load(0);

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Click a cell: 0 → 1 → don't-care (×) → 0"));
  const presetChips = ui.chips(PRESETS.map(p => ({ label: p.name })), i => { load(i); nChips.select([2, 3, 4].indexOf(S.n)); sync(); });
  const nChips = ui.chips([{ label: "2 vars" }, { label: "3 vars" }, { label: "4 vars" }], i => { S.n = i + 2; S.vals = Array(1 << S.n).fill(0); sync(); }, 1);
  const formula = h("div", { style: "font-size:1.05rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Function", presetChips.el, nChips.el), ...ui.section("Minimal sum of products", formula), readout)));

  const VARS = ["A", "B", "C", "D"];
  // ---------- Quine–McCluskey ----------
  const popcount = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  function primes(n, care) {
    let cur = care.map(m => ({ v: m, mask: 0 })), primesOut = [];
    while (cur.length) {
      const used = new Set(), next = new Map();
      for (let i = 0; i < cur.length; i++) for (let j = i + 1; j < cur.length; j++) {
        const a = cur[i], b = cur[j];
        if (a.mask !== b.mask) continue;
        const d = a.v ^ b.v; if (popcount(d) !== 1) continue;
        const k = `${a.v & ~d}|${a.mask | d}`; next.set(k, { v: a.v & ~d, mask: a.mask | d }); used.add(i); used.add(j);
      }
      cur.forEach((t, i) => { if (!used.has(i)) primesOut.push(t); });
      cur = [...next.values()];
    }
    const seen = new Set(); return primesOut.filter(t => { const k = `${t.v}|${t.mask}`; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const covers = (t, m) => (m & ~t.mask) === t.v;
  function minimal() {
    const ones = S.vals.map((v, m) => v === 1 ? m : -1).filter(m => m >= 0);
    const care = S.vals.map((v, m) => v ? m : -1).filter(m => m >= 0);
    if (!ones.length) return { terms: [], zero: true };
    if (ones.length + S.vals.filter(v => v === 2).length === 1 << S.n && ones.length) {
      // everything is 1 or don't care -> constant 1
      return { terms: [{ v: 0, mask: (1 << S.n) - 1 }], one: true };
    }
    const P = primes(S.n, care).filter(t => ones.some(m => covers(t, m)));
    // brute-force smallest cover (fewest terms, then fewest literals)
    let best = null;
    const lits = t => S.n - popcount(t.mask);
    for (let s = 1; s < 1 << P.length; s++) {
      const pick = P.filter((_, i) => s >> i & 1);
      if (best && pick.length > best.length) continue;
      if (!ones.every(m => pick.some(t => covers(t, m)))) continue;
      const cost = pick.length * 100 + pick.reduce((a, t) => a + lits(t), 0);
      if (!best || cost < best.cost) best = Object.assign(pick, { cost });
    }
    return { terms: best, primes: P };
  }
  const termTex = t => { const out = []; for (let i = 0; i < S.n; i++) { const bit = 1 << (S.n - 1 - i); if (t.mask & bit) continue; out.push(t.v & bit ? VARS[i] : `\\overline{${VARS[i]}}`); } return out.join("") || "1"; };

  // ---------- layout: rows = first half of vars, cols = second half ----------
  const rv = () => Math.floor(S.n / 2), cv = () => S.n - rv();
  const order = k => k === 1 ? [0, 1] : GRAY2;
  const minterm = (r, c) => (order(rv())[r] << cv()) | order(cv())[c];
  const GROUP_COLS = () => [C.blue, C.red, C.green, C.purple, C.amber, C.ink2];

  let geo = null;
  function draw(ctx, w, hgt) {
    const R = 1 << rv(), Cc = 1 << cv(), mapW = Math.min(w * 0.4, 300), cell = Math.min(mapW / Cc, (hgt - 90) / R, 72), ox = 62, oy = 60;
    geo = { cell, ox, oy, R, Cc };
    const { terms } = minimal(), cols = GROUP_COLS();
    // headers
    ctx.fillStyle = C.ink; ctx.font = `600 13px ${C.mono}`; ctx.textAlign = "center";
    const lab = (k, offset) => VARS.slice(offset, offset + k).join("");
    ctx.fillText(lab(cv(), rv()), ox + Cc * cell / 2, oy - 30);
    order(cv()).forEach((g, c) => ctx.fillText(g.toString(2).padStart(cv(), "0"), ox + (c + .5) * cell, oy - 10));
    ctx.textAlign = "right"; ctx.fillText(lab(rv(), 0), ox - 30, oy - 10);
    order(rv()).forEach((g, r) => ctx.fillText(g.toString(2).padStart(rv(), "0"), ox - 10, oy + (r + .5) * cell + 4));
    ctx.textAlign = "center";
    // cells
    for (let r = 0; r < R; r++) for (let c = 0; c < Cc; c++) {
      const m = minterm(r, c), v = S.vals[m], x = ox + c * cell, y = oy + r * cell;
      ctx.fillStyle = v === 1 ? C.fillBlue : C.paper; ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(x, y, cell, cell);
      ctx.fillStyle = v === 0 ? C.ink3 : C.ink; ctx.font = `600 ${Math.round(cell * 0.32)}px ${C.mono}`; ctx.fillText(v === 2 ? "×" : String(v), x + cell / 2, y + cell / 2 + cell * 0.11);
      ctx.fillStyle = C.ink3; ctx.font = `10px ${C.mono}`; ctx.fillText(`m${m}`, x + cell - 12, y + 12);
    }
    // groups: split cyclic row/col sets into contiguous runs
    (terms || []).forEach((t, gi) => {
      const rowsIn = [...Array(R).keys()].filter(r => [...Array(Cc).keys()].some(c => covers(t, minterm(r, c))));
      const colsIn = [...Array(Cc).keys()].filter(c => rowsIn.some(r => covers(t, minterm(r, c))));
      const runs = idx => { const out = []; idx.forEach(i => { const last = out[out.length - 1]; if (last && last[1] === i - 1) last[1] = i; else out.push([i, i]); }); return out; };
      const inset = 4 + gi * 4, col = cols[gi % cols.length];
      runs(rowsIn).forEach(([r0, r1]) => runs(colsIn).forEach(([c0, c1]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2.5;
        const x = ox + c0 * cell + inset, y = oy + r0 * cell + inset, ww = (c1 - c0 + 1) * cell - 2 * inset, hh = (r1 - r0 + 1) * cell - 2 * inset;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, ww, hh, 10) : ctx.rect(x, y, ww, hh); ctx.stroke();
      }));
    });
    // circuit
    const cx0 = ox + Cc * cell + 56, cw = w - cx0 - 20;
    if (cw < 150 || !terms || !terms.length) { ctx.textAlign = "left"; return; }
    const n = terms.length, gateH = Math.min(46, (hgt - 80) / Math.max(n, 1) - 10), inX = cx0, andX = cx0 + cw * 0.36, orX = cx0 + cw * 0.64, top = 40;
    const varY = i => top + 10 + i * 22;
    ctx.font = `600 12px ${C.mono}`; ctx.textAlign = "right";
    VARS.slice(0, S.n).forEach((v, i) => { ctx.fillStyle = C.ink; ctx.fillText(v, inX - 6, varY(i) + 4); ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(inX, varY(i)); ctx.lineTo(inX + 20 + i * 12, varY(i)); ctx.lineTo(inX + 20 + i * 12, hgt - 20); ctx.stroke(); });
    const outYs = [];
    terms.forEach((t, gi) => {
      const lits = []; for (let i = 0; i < S.n; i++) { const bit = 1 << (S.n - 1 - i); if (!(t.mask & bit)) lits.push([i, !!(t.v & bit)]); }
      const gy = top + 30 + S.n * 22 + gi * (gateH + 14), col = cols[gi % cols.length];
      const single = lits.length <= 1;
      lits.forEach(([i, pos], k) => {
        const y = gy + (k + 1) * gateH / (lits.length + 1), x = inX + 20 + i * 12;
        ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(andX, y); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fillStyle = C.ink2; ctx.fill();
        if (!pos) { ctx.beginPath(); ctx.arc(andX - 14, y, 4, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.stroke(); }
      });
      // AND gate (D shape)
      if (!single) {
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(andX, gy); ctx.lineTo(andX + 18, gy); ctx.arc(andX + 18, gy + gateH / 2, gateH / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(andX, gy + gateH); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      const oy2 = gy + gateH / 2, ox2 = single ? andX : andX + 18 + gateH / 2;
      outYs.push(oy2);
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ox2, oy2); ctx.lineTo(orX - 6, oy2); ctx.stroke();
    });
    // OR gate
    const y0 = Math.min(...outYs) - 14, y1 = Math.max(...outYs) + 14, my = (y0 + y1) / 2;
    if (n > 1) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(orX - 10, y0); ctx.quadraticCurveTo(orX + 30, y0, orX + 44, my); ctx.quadraticCurveTo(orX + 30, y1, orX - 10, y1); ctx.quadraticCurveTo(orX + 8, my, orX - 10, y0); ctx.fill(); ctx.stroke();
    }
    const outX = n > 1 ? orX + 44 : orX - 6;
    ctx.beginPath(); ctx.moveTo(outX, n > 1 ? my : outYs[0]); ctx.lineTo(w - 30, n > 1 ? my : outYs[0]); ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = C.ink; ctx.font = `italic 600 15px ${C.serif}`; ctx.fillText("F", w - 22, (n > 1 ? my : outYs[0]) + 5);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    if (!geo) return; const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const c = Math.floor((x - geo.ox) / geo.cell), rr = Math.floor((y - geo.oy) / geo.cell);
    if (c < 0 || rr < 0 || c >= geo.Cc || rr >= geo.R) return;
    const m = minterm(rr, c); S.vals[m] = (S.vals[m] + 1) % 3; sync();
  });

  function sync() {
    const res = minimal();
    tex(formula, `F = ${res.zero ? "0" : res.one ? "1" : res.terms.map(termTex).join(" + ")}`, true);
    const ones = S.vals.map((v, m) => v === 1 ? m : -1).filter(m => m >= 0), dcs = S.vals.map((v, m) => v === 2 ? m : -1).filter(m => m >= 0);
    const naive = ones.length * S.n, lits = res.terms ? res.terms.reduce((a, t) => a + S.n - popcount(t.mask), 0) : 0;
    readout.innerHTML = `<div><span class="k">F = Σm</span>(${ones.join(", ") || "–"})${dcs.length ? ` <span class="k">+ d</span>(${dcs.join(", ")})` : ""}</div>` +
      `<div><span class="k">literals</span> ${lits} <span class="k">vs ${naive} for the canonical sum of minterms</span></div>` +
      `<div class="k">Groups are blocks of 1, 2, 4, 8 (or all 16) adjacent cells (edges wrap). Bigger groups mean fewer literals. Gray-code ordering means neighbouring cells differ in one variable.</div>`;
    st.redraw();
  }
  sync();
});
