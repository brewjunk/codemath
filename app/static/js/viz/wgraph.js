/* Weighted graphs: step through Dijkstra's shortest paths, Prim's and Kruskal's minimum spanning trees. Click a vertex to set the source; click an edge to change its weight. */
CM.register("wgraph", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const V = [[.1, .5], [.3, .18], [.32, .78], [.55, .45], [.72, .15], [.75, .82], [.92, .5]], NAMES = "ABCDEFG";
  const S = { alg: 0, src: 0, step: 0, E: [[0, 1, 4], [0, 2, 2], [1, 2, 5], [1, 3, 10], [2, 3, 3], [1, 4, 7], [3, 4, 2], [3, 5, 8], [2, 5, 9], [4, 6, 6], [5, 6, 1], [3, 6, 11]] };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Click a vertex to set the source · click a weight to change it"));
  const algChips = ui.chips([{ label: "Dijkstra" }, { label: "Prim" }, { label: "Kruskal" }], i => { S.alg = i; S.step = 0; sync(); });
  const prev = h("button", { class: "btn small", type: "button", onclick: () => { S.step = Math.max(0, S.step - 1); sync(); } }, "← Back");
  const next = h("button", { class: "btn small primary", type: "button", onclick: () => { S.step++; sync(); } }, "Next step →");
  const fin = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.step = 99; sync(); } }, "Finish");
  const table = h("div", { class: "wg-table" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Algorithm", algChips.el), ...ui.section("Step", h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, prev, next, fin)),
    ...ui.section("State", table), readout)));

  const adj = () => { const A = V.map(() => []); S.E.forEach(([u, v, w], i) => { A[u].push([v, w, i]); A[v].push([u, w, i]); }); return A; };
  /** Run the algorithm, returning a list of snapshots. */
  function run() {
    const snaps = [], n = V.length, A = adj();
    if (S.alg === 0) {
      const dist = Array(n).fill(Infinity), prevE = Array(n).fill(-1), done = Array(n).fill(false); dist[S.src] = 0;
      snaps.push({ dist: dist.slice(), done: done.slice(), tree: [], msg: `Start: dist(${NAMES[S.src]}) = 0, everything else ∞.` });
      for (let k = 0; k < n; k++) {
        let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0 || dist[u] === Infinity) break;
        done[u] = true; const relaxed = [];
        A[u].forEach(([v, w, ei]) => { if (!done[v] && dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prevE[v] = ei; relaxed.push(`${NAMES[v]}→${dist[v]}`); } });
        snaps.push({ dist: dist.slice(), done: done.slice(), tree: prevE.filter(e => e >= 0), cur: u, msg: `Settle ${NAMES[u]} (closest unsettled, ${dist[u]}). Relax its edges: ${relaxed.join(", ") || "no improvements"}.` });
      }
      return snaps;
    }
    if (S.alg === 1) {
      const inT = Array(n).fill(false), tree = []; inT[S.src] = true;
      snaps.push({ inT: inT.slice(), tree: [], msg: `Start the tree at ${NAMES[S.src]}.` });
      for (let k = 1; k < n; k++) {
        let best = null; S.E.forEach(([u, v, w], i) => { if (inT[u] !== inT[v] && (!best || w < best[2])) best = [u, v, w, i]; });
        if (!best) break; inT[best[0]] = inT[best[1]] = true; tree.push(best[3]);
        snaps.push({ inT: inT.slice(), tree: tree.slice(), cur: best[3], msg: `Cheapest edge leaving the tree: ${NAMES[best[0]]}${NAMES[best[1]]} (${best[2]}).` });
      }
      return snaps;
    }
    const order = S.E.map((e, i) => i).sort((a, b) => S.E[a][2] - S.E[b][2]), parent = [...Array(n).keys()], find = x => parent[x] === x ? x : (parent[x] = find(parent[x])), tree = [], rejected = [];
    snaps.push({ tree: [], rejected: [], msg: `Sort the edges by weight: ${order.map(i => S.E[i][2]).join(", ")}.` });
    for (const i of order) {
      const [u, v, w] = S.E[i], ru = find(u), rv = find(v);
      if (ru !== rv) { parent[ru] = rv; tree.push(i); snaps.push({ tree: tree.slice(), rejected: rejected.slice(), cur: i, msg: `Take ${NAMES[u]}${NAMES[v]} (${w}): it joins two different components.` }); }
      else { rejected.push(i); snaps.push({ tree: tree.slice(), rejected: rejected.slice(), cur: i, msg: `Skip ${NAMES[u]}${NAMES[v]} (${w}): it would make a cycle.` }); }
      if (tree.length === n - 1) break;
    }
    return snaps;
  }

  let P = [], snap = null;
  function draw(ctx, w, hgt) {
    P = V.map(([x, y]) => [30 + x * (w - 60), 30 + y * (hgt - 60)]);
    const tree = new Set(snap.tree || []), rej = new Set(snap.rejected || []);
    S.E.forEach(([u, v, wt], i) => {
      const [x1, y1] = P[u], [x2, y2] = P[v], on = tree.has(i), cur = snap.cur === i && S.alg > 0;
      ctx.strokeStyle = cur ? C.red : on ? C.blue : rej.has(i) ? C.rule : C.ink3; ctx.lineWidth = on || cur ? 4 : 1.4; ctx.setLineDash(rej.has(i) ? [4, 4] : []);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(mx, my, 11, 0, 7); ctx.fill(); ctx.strokeStyle = on ? C.blue : C.rule; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `600 12px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(wt), mx, my + 4);
    });
    V.forEach((_, i) => {
      const [x, y] = P[i], settled = S.alg === 0 ? snap.done[i] : S.alg === 1 ? snap.inT[i] : false, cur = S.alg === 0 && snap.cur === i;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fillStyle = settled ? C.fillBlue : C.paper; ctx.fill();
      ctx.strokeStyle = cur ? C.red : i === S.src && S.alg < 2 ? C.green : C.ink; ctx.lineWidth = cur || (i === S.src && S.alg < 2) ? 3 : 1.6; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `600 14px ${C.serif}`; ctx.fillText(NAMES[i], x, y + 5);
      if (S.alg === 0) { ctx.fillStyle = C.red; ctx.font = `600 12px ${C.mono}`; ctx.fillText(snap.dist[i] === Infinity ? "∞" : String(snap.dist[i]), x, y - 23); }
    });
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const vi = P.findIndex(([px, py]) => Math.hypot(px - x, py - y) < 20);
    if (vi >= 0) { S.src = vi; S.step = 0; sync(); return; }
    const ei = S.E.findIndex(([u, v]) => Math.hypot((P[u][0] + P[v][0]) / 2 - x, (P[u][1] + P[v][1]) / 2 - y) < 14);
    if (ei >= 0) { S.E[ei][2] = S.E[ei][2] % 12 + 1; S.step = 0; sync(); }
  });

  function sync() {
    const snaps = run(); S.step = Math.min(S.step, snaps.length - 1); snap = snaps[S.step];
    prev.disabled = S.step === 0; next.disabled = fin.disabled = S.step === snaps.length - 1;
    const total = (snap.tree || []).reduce((a, i) => a + S.E[i][2], 0), done = S.step === snaps.length - 1;
    if (S.alg === 0) {
      table.innerHTML = `<table class="truth"><tr>${V.map((_, i) => `<th>${NAMES[i]}</th>`).join("")}</tr><tr>${snap.dist.map((d, i) => `<td class="${snap.done[i] ? "t" : ""}">${d === Infinity ? "∞" : d}</td>`).join("")}</tr></table>`;
    } else table.innerHTML = `<div><span class="k">tree weight</span> ${total}  <span class="k">edges</span> ${(snap.tree || []).length}/${V.length - 1}</div>`;
    readout.innerHTML = `<div>${snap.msg}</div>` + (done ? `<div class="k">${S.alg === 0 ? "Done. The blue edges form the shortest-path tree: follow them back to the source." : `Done: a minimum spanning tree of total weight ${total}. Prim and Kruskal always give the same total.`}</div>` : "");
    st.redraw();
  }
  sync();
});
