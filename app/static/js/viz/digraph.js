/* Directed graphs: click two vertices to add or remove an edge; see the adjacency matrix and list, SCCs, a topological order, and A^k counting walks. */
CM.register("digraph", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const N = 6, NAMES = "123456";
  const PRESETS = [
    { label: "Cycle + tail", e: ["0>1", "1>2", "2>0", "2>3", "3>4", "4>5"] },
    { label: "DAG", e: ["0>2", "1>2", "2>3", "1>3", "3>4", "0>5", "5>4"] },
    { label: "Three SCCs", e: ["0>1", "1>0", "1>2", "2>3", "3>4", "4>2", "4>5"] },
    { label: "Empty", e: [] },
  ];
  const S = { E: new Set(PRESETS[0].e), sel: -1, k: 2, cell: [1, 3] };
  const SCC_COLS = () => [C.blue, C.red, C.green, C.amber, C.ink3, C.ink];

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Click a vertex, then another, to add or remove that edge"));
  const pChips = ui.chips(PRESETS.map(p => ({ label: p.label })), i => { S.E = new Set(PRESETS[i].e); S.sel = -1; sync(); });
  const kS = ui.slider({ label: "k", min: 1, max: 5, step: 1, value: S.k, format: v => String(v), onInput: v => { S.k = v; sync(); } });
  const mat = h("div", { class: "dg-mat" });
  const list = h("div", { class: "dg-list" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Examples", pChips.el), ...ui.section("Adjacency list", list),
    ...ui.section("Walks: Aᵏ", kS.el, mat), readout)));

  const adj = () => { const A = Array.from({ length: N }, () => Array(N).fill(0)); S.E.forEach(e => { const [u, v] = e.split(">").map(Number); A[u][v] = 1; }); return A; };
  const mul = (X, Y) => X.map((r, i) => Y[0].map((_, j) => r.reduce((s, _, t) => s + X[i][t] * Y[t][j], 0)));
  const power = (A, k) => { let R = A; for (let i = 1; i < k; i++) R = mul(R, A); return R; };
  function sccs(A) {   // Kosaraju
    const seen = Array(N).fill(false), order = [], comp = Array(N).fill(-1);
    const dfs1 = u => { seen[u] = true; for (let v = 0; v < N; v++) if (A[u][v] && !seen[v]) dfs1(v); order.push(u); };
    for (let u = 0; u < N; u++) if (!seen[u]) dfs1(u);
    let c = 0;
    const dfs2 = u => { comp[u] = c; for (let v = 0; v < N; v++) if (A[v][u] && comp[v] < 0) dfs2(v); };
    for (let i = N - 1; i >= 0; i--) if (comp[order[i]] < 0) { dfs2(order[i]); c++; }
    return { comp, count: c };
  }
  function topo(A) {   // Kahn
    const indeg = A[0].map((_, j) => A.reduce((s, r) => s + r[j], 0)), q = [], out = [];
    indeg.forEach((d, v) => { if (!d) q.push(v); });
    while (q.length) { q.sort((a, b) => a - b); const u = q.shift(); out.push(u); for (let v = 0; v < N; v++) if (A[u][v] && !--indeg[v]) q.push(v); }
    return out.length === N ? out : null;
  }
  function walks(A, i, j, k, cap = 12) {
    const res = [], go = (u, path) => { if (res.length >= cap) return; if (path.length === k + 1) { if (u === j) res.push(path); return; } for (let v = 0; v < N; v++) if (A[u][v]) go(v, [...path, v]); };
    go(i, [i]); return res;
  }

  let geo = null;
  function draw(ctx, w, hgt) {
    const cx = w / 2, cy = hgt / 2, R = Math.min(w, hgt) * 0.36, r = 17;
    const pos = Array.from({ length: N }, (_, i) => [cx + R * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / N), cy + R * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / N)]);
    geo = { pos, r };
    const A = adj(), { comp } = sccs(A), cols = SCC_COLS();
    const walk = walks(A, S.cell[0], S.cell[1], S.k, 1)[0];
    const onWalk = new Set(walk ? walk.slice(1).map((v, t) => `${walk[t]}>${v}`) : []);
    S.E.forEach(e => {
      const [u, v] = e.split(">").map(Number), both = S.E.has(`${v}>${u}`);
      const [x1, y1] = pos[u], [x2, y2] = pos[v], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      const bend = both ? 18 : 0, mx = (x1 + x2) / 2 + nx * bend, my = (y1 + y2) / 2 + ny * bend;
      // end the curve at the target circle's edge
      const tx = x2 - (x2 - mx) / Math.hypot(x2 - mx, y2 - my) * (r + 3), ty = y2 - (y2 - my) / Math.hypot(x2 - mx, y2 - my) * (r + 3);
      ctx.strokeStyle = onWalk.has(e) ? C.amber : C.ink; ctx.lineWidth = onWalk.has(e) ? 3 : 1.6;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
      const ang = Math.atan2(ty - my, tx - mx);
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 11 * Math.cos(ang - 0.4), ty - 11 * Math.sin(ang - 0.4)); ctx.lineTo(tx - 11 * Math.cos(ang + 0.4), ty - 11 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
    });
    pos.forEach(([x, y], i) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
      ctx.lineWidth = i === S.sel ? 4 : 2.5; ctx.strokeStyle = cols[comp[i] % cols.length]; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `600 15px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(NAMES[i], x, y + 5); ctx.textAlign = "left";
    });
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("ring colour = strongly connected component", 10, 18);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", ev => {
    if (!geo) return;
    const rc = st.canvas.getBoundingClientRect(), x = ev.clientX - rc.left, y = ev.clientY - rc.top;
    const hit = geo.pos.findIndex(([px, py]) => Math.hypot(px - x, py - y) < geo.r + 6);
    if (hit < 0) { S.sel = -1; }
    else if (S.sel < 0 || S.sel === hit) { S.sel = S.sel === hit ? -1 : hit; }
    else { const e = `${S.sel}>${hit}`; S.E.has(e) ? S.E.delete(e) : S.E.add(e); S.sel = -1; }
    sync();
  });

  function sync() {
    const A = adj(), Ak = power(A, S.k), { count } = sccs(A), order = topo(A);
    list.replaceChildren(...A.map((r, u) => h("div", {}, h("b", {}, NAMES[u]), " → ", r.map((v, j) => v ? NAMES[j] : "").filter(Boolean).join(", ") || "∅")));
    const t = h("table", { class: "jt dg-t" }, h("tr", {}, h("th", {}, ""), ...NAMES.split("").map(n => h("th", {}, n))));
    Ak.forEach((row, i) => t.append(h("tr", {}, h("th", {}, NAMES[i]), ...row.map((v, j) => {
      const td = h("td", { class: (S.cell[0] === i && S.cell[1] === j ? "on " : "") + (v ? "nz" : ""), title: `walks of length ${S.k} from ${NAMES[i]} to ${NAMES[j]}` }, String(v));
      td.addEventListener("click", () => { S.cell = [i, j]; sync(); });
      return td;
    }))));
    mat.replaceChildren(t);
    const [i, j] = S.cell, ws = walks(A, i, j, S.k);
    const outd = A.map(r => r.reduce((a, b) => a + b, 0)), ind = A[0].map((_, c) => A.reduce((s, r) => s + r[c], 0));
    readout.innerHTML =
      `<div><span class="k">(A^${S.k})[${NAMES[i]}][${NAMES[j]}] =</span> ${Ak[i][j]} <span class="k">walk${Ak[i][j] === 1 ? "" : "s"} of length ${S.k} (click a cell)</span></div>` +
      (ws.length ? `<div>${ws.map(p => p.map(v => NAMES[v]).join("→")).join(", ")}${Ak[i][j] > ws.length ? ", …" : ""}</div>` : "") +
      `<div><span class="k">|E|</span> ${S.E.size} = Σ out-degree ${outd.join("+")} = Σ in-degree ${ind.join("+")}</div>` +
      `<div><span class="k">SCCs</span> ${count}  <span class="k">DAG?</span> ${order ? "yes, topological order " + order.map(v => NAMES[v]).join(" ") : "no (it has a cycle)"}</div>`;
    st.redraw();
  }
  sync();
});
