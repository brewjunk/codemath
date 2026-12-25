/* Graph theory: build a graph, then run BFS / DFS, greedy colouring, and check Euler paths and bipartiteness. */
CM.register("graph", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const PRESETS = {
    "House": { v: [[.5, .12], [.25, .4], [.75, .4], [.25, .85], [.75, .85]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]] },
    "Cycle C₆": { v: ring(6), e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
    "K₅": { v: ring(5), e: pairs(5) },
    "K₃,₃": { v: [[.2, .2], [.2, .5], [.2, .8], [.8, .2], [.8, .5], [.8, .8]], e: [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]] },
    "Tree": { v: [[.5, .12], [.28, .4], [.72, .4], [.15, .75], [.4, .75], [.6, .75], [.85, .75]], e: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]] },
    "Petersen": { v: [...ring(5, .38), ...ring(5, .18)], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]] },
  };
  function ring(n, r = .36) { return [...Array(n).keys()].map(i => [.5 + r * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / n), .5 + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / n)]); }
  function pairs(n) { const out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]); return out; }

  const S = { V: [], E: [], tool: 0, algo: 0, start: 0, order: [], step: 0, timer: null, colour: null, euler: null, drag: null, edgeFrom: null, mouse: null };
  const load = name => { const p = PRESETS[name]; S.V = p.v.map(a => a.slice()); S.E = p.e.map(a => a.slice()); S.start = 0; resetRun(); };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Move: drag vertices · Add vertex: click empty space · Add edge: drag vertex → vertex · Delete: click"));
  const presetChips = ui.chips(Object.keys(PRESETS).map(label => ({ label })), i => { load(Object.keys(PRESETS)[i]); sync(); }, 0);
  const clearBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.V = []; S.E = []; resetRun(); sync(); } }, "Clear");
  const toolChips = ui.chips([{ label: "Move" }, { label: "Add vertex" }, { label: "Add edge" }, { label: "Delete" }], i => { S.tool = i; }, 0);
  const algoChips = ui.chips([{ label: "BFS" }, { label: "DFS" }, { label: "Colouring" }, { label: "Euler" }], i => { S.algo = i; resetRun(); sync(); }, 0);
  const runBtn = h("button", { class: "btn small primary", type: "button", onclick: () => run() }, "▶ Run");
  const stepBtn = h("button", { class: "btn small", type: "button", onclick: () => { stopTimer(); if (!S.order.length) prepare(); S.step = Math.min(S.order.length, S.step + 1); sync(); } }, "Step");
  const startNote = h("div", { class: "k", style: "font-size:.82rem" }, "Shift-click (or double-click) a vertex to make it the start.");
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.55" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Graph", presetChips.el, clearBtn), ...ui.section("Edit", toolChips.el),
    ...ui.section("Algorithm", algoChips.el, h("div", { style: "display:flex;gap:.4rem" }, runBtn, stepBtn), startNote), readout)));

  // ---------- graph algorithms ----------
  const adj = () => { const A = S.V.map(() => []); S.E.forEach(([a, b]) => { A[a].push(b); A[b].push(a); }); A.forEach(l => l.sort((x, y) => x - y)); return A; };
  function bfs(s) {
    const A = adj(), dist = S.V.map(() => -1), order = [], parent = S.V.map(() => -1), q = [s]; dist[s] = 0;
    while (q.length) { const u = q.shift(); order.push(u); for (const v of A[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; parent[v] = u; q.push(v); } }
    return { order, dist, parent };
  }
  function dfs(s) {
    const A = adj(), seen = S.V.map(() => false), order = [], parent = S.V.map(() => -1);
    const go = u => { seen[u] = true; order.push(u); for (const v of A[u]) if (!seen[v]) { parent[v] = u; go(v); } };
    go(s); return { order, parent };
  }
  function greedyColour() {
    const A = adj(), col = S.V.map(() => -1), order = [...S.V.keys()].sort((a, b) => A[b].length - A[a].length);
    for (const u of order) { const used = new Set(A[u].map(v => col[v])); let c = 0; while (used.has(c)) c++; col[u] = c; }
    return { order, col };
  }
  function components() { const seen = new Set(); let k = 0; for (let s = 0; s < S.V.length; s++) if (!seen.has(s)) { k++; bfs(s).order.forEach(v => seen.add(v)); } return k; }
  function bipartite() {
    const A = adj(), side = S.V.map(() => -1);
    for (let s = 0; s < S.V.length; s++) {
      if (side[s] >= 0) continue; side[s] = 0; const q = [s];
      while (q.length) { const u = q.shift(); for (const v of A[u]) { if (side[v] < 0) { side[v] = 1 - side[u]; q.push(v); } else if (side[v] === side[u]) return null; } }
    }
    return side;
  }
  function eulerInfo() {
    const A = adj(), odd = S.V.map((_, i) => i).filter(i => A[i].length % 2);
    const withEdges = S.V.map((_, i) => i).filter(i => A[i].length);
    // connected on the vertices that have edges?
    let connected = true;
    if (withEdges.length) { const reach = new Set(bfs(withEdges[0]).order); connected = withEdges.every(v => reach.has(v)); }
    if (!S.E.length || !connected || (odd.length !== 0 && odd.length !== 2)) return { odd, connected, trail: null };
    // Hierholzer
    const used = S.E.map(() => false), inc = S.V.map(() => []);
    S.E.forEach(([a, b], i) => { inc[a].push([b, i]); inc[b].push([a, i]); });
    const stack = [odd.length ? odd[0] : withEdges[0]], trail = [];
    while (stack.length) {
      const u = stack[stack.length - 1], nxt = inc[u].find(([, i]) => !used[i]);
      if (nxt) { used[nxt[1]] = true; stack.push(nxt[0]); } else trail.push(stack.pop());
    }
    return { odd, connected, trail: trail.reverse(), circuit: odd.length === 0 };
  }

  function prepare() {
    if (!S.V.length) return;
    S.start = Math.min(S.start, S.V.length - 1);
    if (S.algo === 0) { const r = bfs(S.start); S.order = r.order; S.info = r; }
    else if (S.algo === 1) { const r = dfs(S.start); S.order = r.order; S.info = r; }
    else if (S.algo === 2) { const r = greedyColour(); S.order = r.order; S.info = r; }
    else { const r = eulerInfo(); S.info = r; S.order = r.trail ? r.trail.slice(1) : []; }
    S.step = 0;
  }
  function run() { stopTimer(); prepare(); S.timer = setInterval(() => { S.step++; if (S.step >= S.order.length) stopTimer(); sync(); }, 550); sync(); }
  function stopTimer() { clearInterval(S.timer); S.timer = null; }
  function resetRun() { stopTimer(); S.order = []; S.step = 0; S.info = null; }

  // ---------- drawing ----------
  const PALETTE = () => [C.blue, C.red, C.green, C.amber, C.purple, C.ink3];
  let W = 1, H = 1;
  const px = v => [v[0] * W, v[1] * H];
  function draw(ctx, w, hgt) {
    W = w; H = hgt;
    const visited = new Set(S.order.slice(0, S.step)), cur = S.order[S.step - 1];
    const treeEdges = new Set();
    if (S.info?.parent) S.order.slice(0, S.step).forEach(v => { const p = S.info.parent[v]; if (p >= 0) treeEdges.add(`${Math.min(p, v)}-${Math.max(p, v)}`); });
    const trailEdges = [];
    if (S.algo === 3 && S.info?.trail) for (let i = 0; i < S.step && i + 1 < S.info.trail.length; i++) trailEdges.push([S.info.trail[i], S.info.trail[i + 1]]);
    S.E.forEach(([a, b]) => {
      const [x1, y1] = px(S.V[a]), [x2, y2] = px(S.V[b]), key = `${Math.min(a, b)}-${Math.max(a, b)}`;
      const inTrail = trailEdges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
      ctx.strokeStyle = treeEdges.has(key) || inTrail ? C.amber : C.ink3; ctx.lineWidth = treeEdges.has(key) || inTrail ? 4 : 1.8;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    if (S.edgeFrom !== null && S.mouse) { const [x1, y1] = px(S.V[S.edgeFrom]); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(...S.mouse); ctx.stroke(); ctx.setLineDash([]); }
    const deg = adj().map(l => l.length), pal = PALETTE();
    S.V.forEach((v, i) => {
      const [x, y] = px(v); let fill = C.paper, stroke = C.ink;
      if (S.algo === 2 && S.info && visited.has(i)) { fill = pal[S.info.col[i] % pal.length]; }
      else if (S.algo < 2 && visited.has(i)) { fill = i === cur ? C.amber : C.fillAmber; }
      if (S.algo === 3 && S.info && S.info.odd.includes(i)) stroke = C.red;
      ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = i === S.start && S.algo < 2 ? 4 : 2; ctx.stroke();
      ctx.fillStyle = S.algo === 2 && S.info && visited.has(i) ? C.paper : C.ink; ctx.font = `600 14px ${C.serif}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(i), x, y);
      ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.fillText(`d${deg[i]}`, x + 21, y - 15);
      if (S.algo === 0 && S.info && visited.has(i)) { ctx.fillStyle = C.ink; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(`dist ${S.info.dist[i]}`, x, y + 27); }
    });
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  }
  const st = stage(stageEl, draw);

  // ---------- pointer editing ----------
  const pt = e => { const b = st.canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const vertexAt = ([x, y]) => S.V.findIndex(v => Math.hypot(v[0] * W - x, v[1] * H - y) < 18);
  const edgeAt = ([x, y]) => S.E.findIndex(([a, b]) => {
    const [x1, y1] = px(S.V[a]), [x2, y2] = px(S.V[b]), dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L2)); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) < 7;
  });
  const cvs = st.canvas;
  cvs.addEventListener("pointerdown", e => {
    const p = pt(e), v = vertexAt(p);
    if (e.shiftKey && v >= 0) { S.start = v; resetRun(); sync(); return; }
    if (S.tool === 0 && v >= 0) { S.drag = v; cvs.setPointerCapture(e.pointerId); }
    else if (S.tool === 1 && v < 0) { S.V.push([p[0] / W, p[1] / H]); resetRun(); sync(); }
    else if (S.tool === 2 && v >= 0) { S.edgeFrom = v; S.mouse = p; cvs.setPointerCapture(e.pointerId); }
    else if (S.tool === 3) {
      if (v >= 0) { S.V.splice(v, 1); S.E = S.E.filter(([a, b]) => a !== v && b !== v).map(([a, b]) => [a - (a > v), b - (b > v)]); if (S.start >= S.V.length) S.start = 0; }
      else { const ei = edgeAt(p); if (ei >= 0) S.E.splice(ei, 1); }
      resetRun(); sync();
    }
  });
  cvs.addEventListener("pointermove", e => {
    const p = pt(e);
    if (S.drag !== null) { S.V[S.drag] = [Math.max(.03, Math.min(.97, p[0] / W)), Math.max(.03, Math.min(.97, p[1] / H))]; st.redraw(); }
    else if (S.edgeFrom !== null) { S.mouse = p; st.redraw(); }
  });
  cvs.addEventListener("pointerup", e => {
    if (S.edgeFrom !== null) {
      const v = vertexAt(pt(e)), a = S.edgeFrom;
      if (v >= 0 && v !== a && !S.E.some(([x, y]) => (x === a && y === v) || (x === v && y === a))) { S.E.push([a, v]); resetRun(); }
      S.edgeFrom = null; S.mouse = null; sync();
    }
    S.drag = null;
  });
  cvs.addEventListener("dblclick", e => { const v = vertexAt(pt(e)); if (v >= 0) { S.start = v; resetRun(); sync(); } });

  function sync() {
    const nV = S.V.length, nE = S.E.length, deg = adj().map(l => l.length), sum = deg.reduce((a, b) => a + b, 0);
    const comp = nV ? components() : 0, bip = nV ? bipartite() : null;
    let html = `<div><span class="k">|V|</span> ${nV}  <span class="k">|E|</span> ${nE}  <span class="k">Σ deg</span> ${sum} = 2|E| ✓</div>` +
      `<div><span class="k">${comp === 1 ? "Connected" : comp + " components"}</span> · <span class="k">${bip ? "bipartite" : "not bipartite (odd cycle)"}</span>${nV && nE === nV - 1 && comp === 1 ? ' · <span class="k">a tree</span>' : ""}</div>`;
    if (S.info) {
      const seen = S.order.slice(0, S.step);
      if (S.algo === 0) html += `<div style="margin-top:.4rem"><b>BFS</b> from ${S.start} (queue: nearest first). Visit order: ${seen.join(" → ") || "…"}</div>`;
      if (S.algo === 1) html += `<div style="margin-top:.4rem"><b>DFS</b> from ${S.start} (go deep, then backtrack). Visit order: ${seen.join(" → ") || "…"}</div>`;
      if (S.algo === 2) { const used = new Set(seen.map(v => S.info.col[v])); html += `<div style="margin-top:.4rem"><b>Greedy colouring</b> (highest degree first, smallest free colour). Colours used: ${used.size}${S.step >= S.order.length ? `. χ(G) ≤ ${used.size}` : ""}.</div>`; }
      if (S.algo === 3) {
        const r = S.info;
        html += r.trail ? `<div style="margin-top:.4rem"><b>Euler ${r.circuit ? "circuit" : "path"}</b> exists (${r.odd.length} odd-degree vertices). Trail: ${r.trail.slice(0, S.step + 1).join(" → ")}</div>`
          : `<div style="margin-top:.4rem"><b>No Euler path.</b> ${!r.connected ? "The edges aren't all connected." : `${r.odd.length} vertices have odd degree (red); an Euler path needs 0 or 2.`}</div>`;
      }
    } else html += `<div class="k" style="margin-top:.4rem">Pick an algorithm and press Run.</div>`;
    readout.innerHTML = html;
    st.redraw();
  }
  load("House"); sync();
});
