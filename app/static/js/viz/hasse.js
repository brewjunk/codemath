/* Partial orders: Hasse diagrams of divisor lattices and subset lattices; joins/meets; topological sort of a task DAG. */
CM.register("hasse", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
  const omega = n => { let c = 0; for (let p = 2; n > 1; p++) while (n % p === 0) { n /= p; c++; } return c; };
  const TASKS = { names: ["wake", "shower", "dress", "coffee", "breakfast", "pack bag", "leave"],
    deps: [[0, 1], [1, 2], [0, 3], [3, 4], [2, 5], [4, 6], [5, 6], [2, 6]] };   // a must precede b
  const S = { kind: 0, n: 60, sel: [], topo: 0 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Click one element to see what's above and below it; click two to see their join and meet"));
  const hint = stageEl.firstChild;
  const kindChips = ui.chips([{ label: "Divisors (a | b)" }, { label: "Subsets (⊆)" }, { label: "Task order" }], i => { S.kind = i; S.sel = []; S.topo = 0; sync(); });
  const nChips = ui.chips([12, 24, 30, 36, 60, 72].map(n => ({ label: String(n) })), i => { S.n = [12, 24, 30, 36, 60, 72][i]; S.sel = []; sync(); }, 4);
  const stepBtn = h("button", { class: "btn small primary", type: "button", onclick: () => { S.topo++; sync(); } }, "Next (Kahn's algorithm)");
  const resetBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.topo = 0; sync(); } }, "Reset");
  const topoBox = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, stepBtn, resetBtn);
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Poset", kindChips.el), ...ui.section("n", nChips.el), ...ui.section("Topological sort", topoBox), readout)));

  // Build elements, a "≤" test, a rank for layout, and a label.
  function poset() {
    if (S.kind === 0) { const els = []; for (let d = 1; d <= S.n; d++) if (S.n % d === 0) els.push(d); return { els, le: (a, b) => b % a === 0, rank: omega, label: String, join: lcm, meet: gcd, jn: "lcm", mn: "gcd" }; }
    if (S.kind === 1) { const els = [...Array(8).keys()]; const lab = m => m ? "{" + ["a", "b", "c"].filter((_, i) => m >> i & 1).join(",") + "}" : "∅"; return { els, le: (a, b) => (a & b) === a, rank: m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1), label: lab, join: (a, b) => a | b, meet: (a, b) => a & b, jn: "∪", mn: "∩" }; }
    const n = TASKS.names.length, reach = Array.from({ length: n }, (_, i) => new Set([i]));
    for (let k = 0; k < n; k++) TASKS.deps.forEach(([a, b]) => { reach.forEach(s => { if (s.has(a)) s.add(b); }); });
    const depth = Array(n).fill(0); for (let k = 0; k < n; k++) TASKS.deps.forEach(([a, b]) => { depth[b] = Math.max(depth[b], depth[a] + 1); });
    return { els: [...Array(n).keys()], le: (a, b) => reach[a].has(b), rank: i => depth[i], label: i => TASKS.names[i] };
  }
  const covers = (P) => { const out = []; P.els.forEach(a => P.els.forEach(b => { if (a !== b && P.le(a, b) && !P.els.some(c => c !== a && c !== b && P.le(a, c) && P.le(c, b))) out.push([a, b]); })); return out; };
  function kahn(P, steps) {
    const indeg = new Map(P.els.map(e => [e, 0])), E = S.kind === 2 ? TASKS.deps : covers(P);
    E.forEach(([, b]) => indeg.set(b, indeg.get(b) + 1));
    const order = [], deg = new Map(indeg);
    for (let s = 0; s < steps; s++) {
      const ready = P.els.filter(e => !order.includes(e) && deg.get(e) === 0);
      if (!ready.length) break;
      const pick = ready[0]; order.push(pick); E.forEach(([a, b]) => { if (a === pick) deg.set(b, deg.get(b) - 1); });
    }
    const ready = P.els.filter(e => !order.includes(e) && deg.get(e) === 0);
    return { order, ready };
  }

  let pos = new Map();
  function draw(ctx, w, hgt) {
    const P = poset(), E = covers(P), maxR = Math.max(...P.els.map(P.rank));
    const byRank = new Map(); P.els.forEach(e => { const r = P.rank(e); if (!byRank.has(r)) byRank.set(r, []); byRank.get(r).push(e); });
    pos = new Map();
    byRank.forEach((list, r) => { list.forEach((e, k) => pos.set(e, [w * (k + 1) / (list.length + 1), hgt - 40 - (hgt - 80) * (maxR ? r / maxR : 0.5)])); });
    const [s1, s2] = S.sel, topo = S.kind === 2 ? kahn(P, S.topo) : null;
    const up = s1 !== undefined && S.sel.length === 1 ? P.els.filter(e => P.le(s1, e)) : [], down = s1 !== undefined && S.sel.length === 1 ? P.els.filter(e => P.le(e, s1)) : [];
    const J = S.sel.length === 2 && P.join ? P.join(s1, s2) : null, M = S.sel.length === 2 && P.meet ? P.meet(s1, s2) : null;
    E.forEach(([a, b]) => {
      const [x1, y1] = pos.get(a), [x2, y2] = pos.get(b), hl = (up.includes(a) && up.includes(b)) || (down.includes(a) && down.includes(b));
      ctx.strokeStyle = hl ? C.blue : C.ink3; ctx.lineWidth = hl ? 2.4 : 1.2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      if (S.kind === 2) { const a2 = Math.atan2(y2 - y1, x2 - x1), mx = x1 + (x2 - x1) * .62, my = y1 + (y2 - y1) * .62; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - 9 * Math.cos(a2 - .4), my - 9 * Math.sin(a2 - .4)); ctx.lineTo(mx - 9 * Math.cos(a2 + .4), my - 9 * Math.sin(a2 + .4)); ctx.fill(); }
    });
    P.els.forEach(e => {
      const [x, y] = pos.get(e), lab = P.label(e);
      ctx.font = `600 13px ${C.serif}`; const tw = Math.max(26, ctx.measureText(lab).width + 14);
      let fill = C.paper, stroke = C.ink;
      if (up.includes(e) && e !== s1) fill = C.fillBlue; if (down.includes(e) && e !== s1) fill = C.fillAmber;
      if (S.sel.includes(e)) { stroke = C.red; }
      if (e === J) fill = C.fillBlue; if (e === M) fill = C.fillAmber;
      if (topo) { if (topo.order.includes(e)) fill = C.fillBlue; else if (topo.ready.includes(e)) stroke = C.green; }
      ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = S.sel.includes(e) || (topo && topo.ready.includes(e)) ? 2.5 : 1.4;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - tw / 2, y - 13, tw, 26, 13) : ctx.rect(x - tw / 2, y - 13, tw, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.fillText(lab, x, y + 4.5); ctx.textAlign = "left";
      if (topo && topo.order.includes(e)) { ctx.fillStyle = C.blue; ctx.font = `600 11px ${C.mono}`; ctx.fillText(String(topo.order.indexOf(e) + 1), x + tw / 2 + 3, y - 8); }
    });
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    if (S.kind === 2) return;
    const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 30; pos.forEach(([px, py], k) => { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = k; } });
    if (best === null) { S.sel = []; } else if (S.sel.includes(best)) S.sel = S.sel.filter(k => k !== best); else S.sel = S.sel.length >= 2 ? [best] : [...S.sel, best];
    sync();
  });

  function sync() {
    nChips.el.hidden = nChips.el.previousElementSibling.hidden = S.kind !== 0;
    topoBox.hidden = topoBox.previousElementSibling.hidden = S.kind !== 2;
    hint.textContent = S.kind === 2 ? "Arrows mean ‘must come before’. Green = ready (nothing left to wait for)" : "Click one element to see what's above and below it; click two to see their join and meet";
    const P = poset(), [a, b] = S.sel;
    let html = "";
    if (S.kind === 2) {
      const { order, ready } = kahn(P, S.topo);
      html = `<div><span class="k">order so far</span> ${order.map(P.label).join(" → ") || "–"}</div><div><span class="k">ready</span> ${ready.map(P.label).join(", ") || (order.length === P.els.length ? "done" : "–")}</div>` +
        `<div class="k">Kahn's algorithm: repeatedly output an element with no remaining predecessors. Any such order is a linear extension of the partial order.</div>`;
    } else if (S.sel.length === 1) {
      const up = P.els.filter(e => P.le(a, e) && e !== a), down = P.els.filter(e => P.le(e, a) && e !== a);
      html = `<div><span class="k">above ${P.label(a)}</span> ${up.map(P.label).join(", ") || "none (maximal)"}</div><div><span class="k">below</span> ${down.map(P.label).join(", ") || "none (minimal)"}</div>`;
    } else if (S.sel.length === 2) {
      const cmp = P.le(a, b) || P.le(b, a);
      html = `<div>${P.label(a)} and ${P.label(b)} are ${cmp ? "<b>comparable</b>" : "<b>incomparable</b>: neither is below the other"}.</div>` +
        `<div><span class="k">join (least upper bound)</span> ${P.label(P.join(a, b))} = ${P.jn}  <span class="k">meet (greatest lower bound)</span> ${P.label(P.meet(a, b))} = ${P.mn}</div>`;
    } else {
      html = `<div class="k">A Hasse diagram draws only the covering relations: no self-loops and no edges implied by transitivity, with “bigger” drawn higher. ${S.kind === 0 ? `Divisors of ${S.n}: ${P.els.length} elements.` : "Subsets of {a, b, c}: a Boolean lattice (a cube)."}</div>`;
    }
    readout.innerHTML = html;
    st.redraw();
  }
  sync();
});
