/* Planarity: drag vertices to remove crossings; check Euler's formula and the edge bounds; build Hamilton cycles by clicking. */
CM.register("planar", root => {
  const { h, stage, draggable, colors, ui } = CM;
  const C = colors();
  const ring = (n, r = .38, off = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [.5 + r * Math.cos(off + i * 2 * Math.PI / n), .5 + r * Math.sin(off + i * 2 * Math.PI / n)]);
  const complete = n => { const e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]); return e; };
  const GRAPHS = [
    { name: "Tangled (planar)", v: [[.2, .2], [.8, .8], [.8, .2], [.2, .8], [.5, .1], [.5, .9]], e: [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [4, 0], [4, 2], [5, 1], [5, 3], [4, 1]], bip: false },
    { name: "K₄", v: ring(4), e: complete(4) },
    { name: "Cube Q₃", v: [[.15, .15], [.85, .15], [.85, .85], [.15, .85], [.55, .35], [.7, .55], [.45, .7], [.3, .5]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 6], [1, 7], [2, 4], [3, 5]], bip: true },
    { name: "K₅", v: ring(5), e: complete(5) },
    { name: "K₃,₃", v: [[.2, .25], [.5, .25], [.8, .25], [.2, .75], [.5, .75], [.8, .75]], e: [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]], bip: true },
    { name: "Petersen", v: [...ring(5, .4), ...ring(5, .18)], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]] },
  ];
  const S = { g: 0, v: [], mode: 0, path: [] };
  const load = i => { S.g = i; S.v = GRAPHS[i].v.map(p => p.slice()); S.path = []; };
  load(0);

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, ""));
  const hint = stageEl.firstChild;
  const gChips = ui.chips(GRAPHS.map(g => ({ label: g.name })), i => { load(i); sync(); });
  const modeChips = ui.chips([{ label: "Untangle" }, { label: "Hamilton cycle" }], i => { S.mode = i; S.path = []; sync(); });
  const clearBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.path = []; sync(); } }, "Clear path");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Graph", gChips.el), ...ui.section("Mode", modeChips.el, clearBtn), readout)));

  const E = () => GRAPHS[S.g].e;
  function crossings(P) {
    const cr = new Set(), segX = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
    const es = E(); let n = 0;
    for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) {
      const [a, b] = es[i], [c, d] = es[j]; if (a === c || a === d || b === c || b === d) continue;
      if (segX(P[a], P[b], P[c], P[d])) { n++; cr.add(i); cr.add(j); }
    }
    return { n, cr };
  }
  let P = [];
  function draw(ctx, w, hgt) {
    P = S.v.map(([x, y]) => [30 + x * (w - 60), 30 + y * (hgt - 60)]);
    const { cr } = crossings(P), es = E(), pathEdges = new Set();
    for (let k = 1; k < S.path.length; k++) { const a = S.path[k - 1], b = S.path[k]; pathEdges.add(es.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a))); }
    es.forEach(([a, b], i) => { ctx.strokeStyle = pathEdges.has(i) ? C.blue : S.mode === 0 && cr.has(i) ? C.red : C.ink2; ctx.lineWidth = pathEdges.has(i) ? 4.5 : 2; ctx.beginPath(); ctx.moveTo(...P[a]); ctx.lineTo(...P[b]); ctx.stroke(); });
    P.forEach(([x, y], i) => {
      const k = S.path.indexOf(i);
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = k >= 0 ? C.fillBlue : C.paper; ctx.fill(); ctx.strokeStyle = S.path[S.path.length - 1] === i ? C.red : C.ink; ctx.lineWidth = 2; ctx.stroke();
      if (k >= 0) { ctx.fillStyle = C.blue; ctx.font = `600 11px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(k + 1), x, y + 4); ctx.textAlign = "left"; }
    });
  }
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => S.mode === 0 ? P.map((p, i) => ({ hit: (x, y) => Math.hypot(x - p[0], y - p[1]) < 16, move: (x, y) => { const r = st.canvas.getBoundingClientRect(); S.v[i] = [Math.max(0, Math.min(1, (x - 30) / (r.width - 60))), Math.max(0, Math.min(1, (y - 30) / (r.height - 60)))]; } })) : [], () => sync());
  st.canvas.addEventListener("click", e => {
    if (S.mode !== 1) return;
    const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, i = P.findIndex(([px, py]) => Math.hypot(px - x, py - y) < 16);
    if (i < 0) return;
    const last = S.path[S.path.length - 1], adjOK = last === undefined || E().some(([u, v]) => (u === last && v === i) || (v === last && u === i));
    if (!adjOK) return;
    if (S.path.includes(i) && !(i === S.path[0] && S.path.length === S.v.length)) return;
    S.path.push(i); sync();
  });

  function sync() {
    clearBtn.hidden = S.mode !== 1;
    hint.textContent = S.mode === 0 ? "Drag vertices to remove crossings (red edges cross)" : "Click adjacent vertices to build a path that visits every vertex once and returns";
    const g = GRAPHS[S.g], v = S.v.length, e = g.e.length, { n } = crossings(S.v);  // affine maps preserve crossings, so unit coordinates suffice
    if (S.mode === 0) {
      const bound = g.bip ? 2 * v - 4 : 3 * v - 6, bad = e > bound;
      readout.innerHTML = `<div><span class="k">V</span> ${v}  <span class="k">E</span> ${e}  <span class="k">crossings</span> ${n}</div>` +
        (n === 0 ? `<div style="color:var(--v-green)">Plane drawing! Faces F = E − V + 2 = ${e - v + 2} (counting the outer face).</div>` : "") +
        `<div><span class="k">${g.bip ? "bipartite bound E ≤ 2V − 4" : "bound E ≤ 3V − 6"}</span> ${e} ≤ ${bound}? ${bad ? "<b style='color:var(--v-red)'>No, so it can't be planar, however you drag it.</b>" : "yes (necessary, not sufficient)"}</div>` +
        (g.name === "Petersen" ? `<div class="k">The Petersen graph passes the bound but still isn't planar: it contains a subdivision of K₃,₃ (Kuratowski).</div>` : "");
    } else {
      const full = S.path.length === v + 1 && S.path[0] === S.path[v];
      readout.innerHTML = `<div><span class="k">path</span> ${S.path.map(i => i + 1).join(" → ") || "click a vertex to start"}</div>` +
        (full ? `<div style="color:var(--v-green)">Hamilton cycle found! Every vertex visited exactly once.</div>` : S.path.length === v ? `<div class="k">All vertices visited, so this is a Hamilton path. Can you get back to the start?</div>` : "") +
        `<div class="k">There's no neat test for Hamilton cycles (unlike Euler circuits): deciding it is NP-complete. ${g.name === "Petersen" ? "The Petersen graph has none." : ""}</div>`;
    }
    st.redraw();
  }
  sync();
});
