/* Matchings & flows: Edmonds–Karp augmenting paths ending in a minimum cut, and bipartite matching by augmenting paths ending in a perfect matching or a Hall violation. */
CM.register("flows", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const NETS = [
    { name: "Network A", nodes: { s: [0.06, 0.5], a: [0.35, 0.18], b: [0.35, 0.82], c: [0.65, 0.18], d: [0.65, 0.82], t: [0.94, 0.5] },
      edges: [["s", "a", 10], ["s", "b", 8], ["a", "b", 2], ["a", "c", 5], ["b", "d", 6], ["a", "d", 4], ["c", "t", 12], ["d", "c", 3], ["d", "t", 12]] },
    { name: "Network B", nodes: { s: [0.06, 0.5], a: [0.33, 0.15], b: [0.33, 0.5], c: [0.33, 0.85], d: [0.67, 0.3], e: [0.67, 0.7], t: [0.94, 0.5] },
      edges: [["s", "a", 4], ["s", "b", 6], ["s", "c", 5], ["a", "d", 3], ["b", "d", 4], ["b", "e", 2], ["c", "e", 3], ["d", "t", 9], ["e", "t", 8], ["a", "b", 2]] },
    { name: "The trap", nodes: { s: [0.08, 0.5], a: [0.5, 0.15], b: [0.5, 0.85], t: [0.92, 0.5] },
      edges: [["s", "a", 100], ["s", "b", 100], ["a", "b", 1], ["a", "t", 100], ["b", "t", 100]] },
  ];
  const BIPS = [
    { name: "Workers & jobs", L: ["Ana", "Ben", "Cai", "Dee", "Eli"], R: ["web", "db", "ops", "ml", "ux"],
      E: [[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [4, 0]] },
    { name: "Hall fails", L: ["Ana", "Ben", "Cai", "Dee", "Eli"], R: ["web", "db", "ops", "ml", "ux"],
      E: [[0, 0], [0, 1], [1, 0], [2, 0], [2, 1], [3, 2], [3, 3], [4, 3], [4, 4], [1, 1]] },
    { name: "Greedy goes wrong", L: ["Ana", "Ben", "Cai", "Dee"], R: ["web", "db", "ops", "ml"],
      E: [[0, 0], [0, 1], [1, 0], [2, 1], [2, 2], [3, 2], [3, 3], [1, 3]] },
  ];
  const S = { mode: 0, net: 0, bip: 0, hist: [] };

  const stageEl = h("div", { class: "viz-stage wide" });
  const modeC = ui.chips([{ label: "Maximum flow" }, { label: "Bipartite matching" }], i => { S.mode = i; reset(); sync(); });
  const netC = ui.chips(NETS.map(n => ({ label: n.name })), i => { S.net = i; reset(); sync(); });
  const bipC = ui.chips(BIPS.map(n => ({ label: n.name })), i => { S.bip = i; reset(); sync(); });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const stepB = btn("Augment once", () => { step(); sync(); }, "btn small primary");
  const allB = btn("Run to the end", () => { let k = 0; while (step() && k++ < 400); sync(); });
  const rstB = btn("Reset", () => { reset(); sync(); });
  const netBox = h("div", {}, ...ui.section("Network", netC.el));
  const bipBox = h("div", {}, ...ui.section("Graph", bipC.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), netBox, bipBox,
    ...ui.section("Algorithm", h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, stepB, allB, rstB)), readout)));

  // ---------- flow state
  let F = null;   // { flow: Map key->value, path: [...], done, cut }
  const key = (u, v) => u + ">" + v;
  function residual(N, flow) {
    const r = new Map();
    for (const [u, v, c] of N.edges) {
      const f = flow.get(key(u, v)) || 0;
      if (c - f > 0) r.set(key(u, v), { u, v, cap: c - f, fwd: true });
      if (f > 0) r.set(key(v, u) + "~", { u: v, v: u, cap: f, fwd: false, of: key(u, v) });
    }
    return r;
  }
  function bfs(N, flow) {
    const r = [...residual(N, flow).values()], prev = { s: null }, q = ["s"];
    while (q.length) { const x = q.shift(); for (const e of r) if (e.u === x && !(e.v in prev)) { prev[e.v] = e; q.push(e.v); } }
    if (!("t" in prev)) return { reach: Object.keys(prev) };
    const path = []; let x = "t"; while (x !== "s") { path.unshift(prev[x]); x = prev[x].u; }
    return { path };
  }
  // ---------- matching state
  let M = null;   // { mL: [], mR: [], path, done, hall }
  function altBfs(B, mL, mR) {
    const nL = B.L.length, prevR = {}, prevL = {}, seenL = new Set(), q = [];
    for (let i = 0; i < nL; i++) if (mL[i] < 0) { q.push(i); seenL.add(i); prevL[i] = null; }
    while (q.length) {
      const i = q.shift();
      for (const [a, b] of B.E) if (a === i && !(b in prevR)) {
        prevR[b] = i;
        if (mR[b] < 0) { const path = []; let r = b; while (r !== undefined) { const l = prevR[r]; path.unshift([l, r]); const pr = prevL[l]; r = pr === null ? undefined : pr; } return { path }; }
        const l2 = mR[b]; if (!seenL.has(l2)) { seenL.add(l2); prevL[l2] = b; q.push(l2); }
      }
    }
    return { zL: [...seenL], zR: Object.keys(prevR).map(Number) };
  }

  function reset() {
    S.hist = [];
    F = { flow: new Map(), path: null, done: false, value: 0, aug: 0 };
    const B = BIPS[S.bip]; M = { mL: B.L.map(() => -1), mR: B.R.map(() => -1), path: null, done: false, aug: 0 };
  }
  function step() {
    if (S.mode === 0) {
      if (F.done) return false;
      const N = NETS[S.net], r = bfs(N, F.flow);
      if (!r.path) { F.done = true; F.path = null; F.cut = new Set(r.reach); return false; }
      const b = Math.min(...r.path.map(e => e.cap));
      for (const e of r.path) { if (e.fwd) F.flow.set(key(e.u, e.v), (F.flow.get(key(e.u, e.v)) || 0) + b); else F.flow.set(e.of, F.flow.get(e.of) - b); }
      F.path = r.path; F.bottleneck = b; F.value += b; F.aug++;
      return true;
    }
    if (M.done) return false;
    const B = BIPS[S.bip], r = altBfs(B, M.mL, M.mR);
    if (!r.path) { M.done = true; M.path = null; M.zL = r.zL; M.zR = r.zR; return false; }
    for (const [l, rr] of r.path) { M.mL[l] = rr; M.mR[rr] = l; }
    M.path = r.path; M.aug++;
    return true;
  }
  reset();

  function arrow(ctx, x1, y1, x2, y2, r, col, wdt, dash) {
    const a = Math.atan2(y2 - y1, x2 - x1), sx = x1 + r * Math.cos(a), sy = y1 + r * Math.sin(a), ex = x2 - r * Math.cos(a), ey = y2 - r * Math.sin(a);
    ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 10 * Math.cos(a - 0.4), ey - 10 * Math.sin(a - 0.4)); ctx.lineTo(ex - 10 * Math.cos(a + 0.4), ey - 10 * Math.sin(a + 0.4)); ctx.fill();
  }
  function label(ctx, x, y, text, col) {
    ctx.font = `12px ${C.mono}`; const tw = ctx.measureText(text).width;
    ctx.fillStyle = C.paper; ctx.fillRect(x - tw / 2 - 3, y - 9, tw + 6, 16); ctx.fillStyle = col; ctx.textAlign = "center"; ctx.fillText(text, x, y + 3); ctx.textAlign = "left";
  }

  function drawFlow(ctx, w, hgt) {
    const N = NETS[S.net], P = n => [30 + N.nodes[n][0] * (w - 60), 50 + N.nodes[n][1] * (hgt - 90)], R = 17;
    const onPath = new Set((F.path || []).map(e => (e.fwd ? key(e.u, e.v) : e.of)));
    if (F.done && F.cut) {   // shade the source side of the min cut
      ctx.fillStyle = C.fillAmber;
      for (const n of F.cut) { const [x, y] = P(n); ctx.beginPath(); ctx.arc(x, y, R + 12, 0, 7); ctx.fill(); }
    }
    for (const [u, v, c] of N.edges) {
      const [x1, y1] = P(u), [x2, y2] = P(v), f = F.flow.get(key(u, v)) || 0, k = key(u, v);
      const cutE = F.done && F.cut && F.cut.has(u) && !F.cut.has(v);
      const col = onPath.has(k) ? C.red : cutE ? C.amber : f > 0 ? C.blue : C.ink3;
      arrow(ctx, x1, y1, x2, y2, R, col, onPath.has(k) || cutE ? 3 : 1 + 3 * f / c, f === 0 && !onPath.has(k) && !cutE ? [5, 4] : null);
      label(ctx, x1 + (x2 - x1) * 0.5, y1 + (y2 - y1) * 0.5, `${f}/${c}`, col);
    }
    for (const n in N.nodes) {
      const [x, y] = P(n); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = n === "s" || n === "t" ? C.ink : C.ink3; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `bold 14px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(n, x, y + 5); ctx.textAlign = "left";
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(F.done ? "No augmenting path left. Amber: the source side of a minimum cut, and the saturated edges crossing it." : "Labels: flow/capacity. Red: the shortest augmenting path just used (found by BFS in the residual graph).", 12, 18);
  }

  function drawMatch(ctx, w, hgt) {
    const B = BIPS[S.bip], nL = B.L.length, nR = B.R.length, xL = w * 0.22, xR = w * 0.78;
    const yL = i => 50 + (hgt - 90) * (i + 0.5) / nL, yR = j => 50 + (hgt - 90) * (j + 0.5) / nR;
    const onPath = new Set((M.path || []).map(([l, r]) => l + "-" + r));
    const zl = new Set(M.zL || []), zr = new Set(M.zR || []);
    for (const [a, b] of B.E) {
      const matched = M.mL[a] === b, hot = onPath.has(a + "-" + b);
      ctx.strokeStyle = hot ? C.red : matched ? C.blue : C.ink3; ctx.lineWidth = hot || matched ? 3.2 : 1.2; ctx.setLineDash(matched || hot ? [] : [5, 4]);
      ctx.beginPath(); ctx.moveTo(xL + 14, yL(a)); ctx.lineTo(xR - 14, yR(b)); ctx.stroke(); ctx.setLineDash([]);
    }
    const node = (x, y, text, side, idx) => {
      const free = side === 0 ? M.mL[idx] < 0 : M.mR[idx] < 0, hall = M.done && (side === 0 ? zl.has(idx) : zr.has(idx));
      if (hall) { ctx.fillStyle = C.fillAmber; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); if (!free) { ctx.fillStyle = C.fillBlue; ctx.fill(); }
      ctx.strokeStyle = free ? C.ink3 : C.blue; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `13px ${C.mono}`; ctx.textAlign = side === 0 ? "right" : "left"; ctx.fillText(text, x + (side === 0 ? -20 : 20), y + 4); ctx.textAlign = "left";
    };
    B.L.forEach((t, i) => node(xL, yL(i), t, 0, i)); B.R.forEach((t, j) => node(xR, yR(j), t, 1, j));
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    const hallFail = M.done && M.mL.some(x => x < 0);
    ctx.fillText(hallFail ? "Stuck. Amber: a set S of workers whose neighbours N(S) are fewer than |S| (Hall's condition fails)."
      : M.done ? "Every worker is matched: a perfect matching." : "Blue: matched. Red: the augmenting path just flipped (unmatched, matched, …, unmatched).", 12, 18);
  }

  const st = stage(stageEl, (ctx, w, hgt) => (S.mode === 0 ? drawFlow : drawMatch)(ctx, w, hgt));

  function sync() {
    netBox.style.display = S.mode === 0 ? "" : "none"; bipBox.style.display = S.mode === 1 ? "" : "none";
    if (S.mode === 0) {
      const N = NETS[S.net];
      stepB.disabled = F.done;
      let cutTxt = "";
      if (F.done) { const ce = N.edges.filter(([u, v]) => F.cut.has(u) && !F.cut.has(v)); cutTxt = `<div><span class="k">min cut</span> S = {${[...F.cut].join(", ")}} · capacity ${ce.map(e => e[2]).join(" + ")} = <b>${ce.reduce((t, e) => t + e[2], 0)}</b></div>`; }
      readout.innerHTML = `<div><span class="k">flow value</span> <b>${F.value}</b> after ${F.aug} augmentation${F.aug === 1 ? "" : "s"}${F.path ? ` (last bottleneck ${F.bottleneck}: ${F.path.map(e => e.u).concat("t").join("→")}${F.path.some(e => !e.fwd) ? ", using a backward edge" : ""})` : ""}</div>` + cutTxt +
        `<div class="k">${F.done ? "Max-flow min-cut: the largest flow equals the smallest cut capacity." : S.net === 2 ? "Breadth-first search picks the shortest path, so it never wastes steps on the capacity-1 middle edge: 2 augmentations, not 200." : "Each augmentation pushes the bottleneck capacity along a path in the residual graph."}</div>`;
    } else {
      const B = BIPS[S.bip], size = M.mL.filter(x => x >= 0).length;
      stepB.disabled = M.done;
      let hall = "";
      if (M.done && size < B.L.length) { const sL = [...M.zL].sort((a, b) => a - b).map(i => B.L[i]), sR = [...M.zR].sort((a, b) => a - b).map(j => B.R[j]); hall = `<div><span class="k">Hall witness</span> S = {${sL.join(", ")}}, N(S) = {${sR.join(", ")}}: ${sL.length} > ${sR.length}</div>`; }
      readout.innerHTML = `<div><span class="k">matching size</span> <b>${size}</b> of ${B.L.length} · ${M.aug} augmentation${M.aug === 1 ? "" : "s"}</div>` +
        (M.done ? "" : `<div><span class="k">matched</span> ${M.mL.map((r, i) => (r >= 0 ? `${B.L[i]}–${B.R[r]}` : null)).filter(Boolean).join(", ") || "none yet"}</div>`) + hall +
        `<div class="k">${S.bip === 2 ? "A greedy choice can block a better matching. An augmenting path re-routes earlier choices, adding one edge each time." : "A matching is maximum exactly when no augmenting path exists (Berge)."}</div>`;
    }
    st.redraw();
  }
  sync();
});
