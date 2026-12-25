/* P and NP: check a 3-SAT certificate in linear time, and watch the reduction 3-SAT → independent set. */
CM.register("reduction", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  // A literal is [variable index, negated?]
  const PRESETS = [
    { label: "Satisfiable", n: 4, f: [[[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 0], [3, 0]], [[1, 1], [2, 1], [3, 1]], [[0, 0], [2, 0], [3, 1]]] },
    { label: "Unsatisfiable", n: 2, f: [[[0, 0], [1, 0], [1, 0]], [[0, 0], [1, 1], [1, 1]], [[0, 1], [1, 0], [1, 0]], [[0, 1], [1, 1], [1, 1]]] },
  ];
  const S = { p: 0, n: 4, f: [], x: [], pick: new Set(), rngSeed: 7 };

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Click vertices to choose an independent set"));
  const pChips = ui.chips([...PRESETS.map(p => ({ label: p.label })), { label: "↻ Random" }], i => i < PRESETS.length ? load(PRESETS[i]) : random());
  const formulaEl = h("div", { class: "red-f" });
  const varsEl = h("div", { class: "chips red-vars" });
  const readout = h("div", { class: "viz-readout" });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Formula", pChips.el, formulaEl),
    ...ui.section("Certificate: an assignment", varsEl, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.5rem" },
      btn("Assignment → set", fromAssignment, "btn small primary"), btn("Search all 2ⁿ", search), btn("Clear set", () => { S.pick.clear(); sync(); }, "btn small ghost"))),
    readout)));

  const lit = ([v, neg]) => `${neg ? "¬" : ""}x${"₁₂₃₄₅"[v]}`;
  const val = ([v, neg], x) => x[v] !== !!neg;
  function load(p) { S.n = p.n; S.f = p.f.map(c => c.map(l => [...l])); S.x = Array(S.n).fill(false); S.pick.clear(); S.found = null; sync(); }
  function random() {
    let s = S.rngSeed = (S.rngSeed * 1103515245 + 12345) >>> 0;
    const r = k => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 16) % k; };
    const f = Array.from({ length: 4 }, () => { const vs = [0, 1, 2, 3].sort(() => r(3) - 1).slice(0, 3); return vs.map(v => [v, r(2)]); });
    load({ n: 4, f });
  }

  const verts = () => S.f.flatMap((c, i) => c.map((l, j) => ({ id: `${i}.${j}`, c: i, l })));
  const conflict = (a, b) => (a.c === b.c && a !== b) || (a.l[0] === b.l[0] && a.l[1] !== b.l[1]);
  function fromAssignment() {
    S.pick.clear();
    S.f.forEach((c, i) => { const j = c.findIndex(l => val(l, S.x)); if (j >= 0) S.pick.add(`${i}.${j}`); });
    sync();
  }
  function search() {
    let tried = 0, hit = null;
    for (let m = 0; m < 2 ** S.n; m++) {
      tried++; const x = Array.from({ length: S.n }, (_, v) => !!(m >> v & 1));
      if (S.f.every(c => c.some(l => val(l, x)))) { hit = x; break; }
    }
    S.found = { tried, hit };
    if (hit) { S.x = hit; fromAssignment(); } else sync();
  }

  let geo = [];
  function draw(ctx, w, hgt) {
    const V = verts(), m = S.f.length, cols = w < 520 ? 2 : m, rows = Math.ceil(m / cols), pad = 26;
    const R = Math.min((w - 2 * pad) / (cols * 2.5), (hgt - 70) / (rows * (rows > 1 ? 2.6 : 4.2))), pos = {};
    V.forEach(v => {
      const col = v.c % cols, row = Math.floor(v.c / cols), ang = -Math.PI / 2 + Number(v.id.split(".")[1]) * 2 * Math.PI / 3;
      const cx = pad + (w - 2 * pad) * (col + 0.5) / cols, cy = rows > 1 ? 52 + (hgt - 92) * (row + 0.5) / rows : hgt * 0.5 + (v.c % 2 ? hgt * 0.1 : -hgt * 0.1);
      pos[v.id] = [cx + R * Math.cos(ang), cy + R * Math.sin(ang)];
    });
    geo = V.map(v => ({ id: v.id, x: pos[v.id][0], y: pos[v.id][1] }));
    for (let i = 0; i < V.length; i++) for (let k = i + 1; k < V.length; k++) {
      const a = V[i], b = V[k]; if (!conflict(a, b)) continue;
      const bad = S.pick.has(a.id) && S.pick.has(b.id), cross = a.c !== b.c;
      ctx.strokeStyle = bad ? C.red : cross ? C.ink3 : C.ink; ctx.lineWidth = bad ? 3 : cross ? 1 : 1.6;
      ctx.setLineDash(cross && !bad ? [4, 4] : []);
      ctx.beginPath(); ctx.moveTo(...pos[a.id]); ctx.lineTo(...pos[b.id]); ctx.stroke();
    }
    ctx.setLineDash([]);
    const r = Math.max(15, Math.min(26, R * 0.36));
    for (const v of V) {
      const [x, y] = pos[v.id], on = S.pick.has(v.id), t = val(v.l, S.x);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); if (on) { ctx.fillStyle = C.fillAmber; ctx.fill(); }
      ctx.strokeStyle = on ? C.amber : t ? C.green : C.ink; ctx.lineWidth = on ? 3 : t ? 2.2 : 1.4; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `italic ${Math.round(r * 0.85)}px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(lit(v.l), x, y + r * 0.3); ctx.textAlign = "left";
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    if (w < 620) { ctx.fillText("One triangle per clause. Dashed = a literal and its negation.", 12, 20); ctx.fillText("Green ring = true under the assignment.", 12, 36); }
    else ctx.fillText("One triangle per clause. Dashed = a literal and its negation. Green ring = true under the assignment.", 12, 20);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", ev => {
    const rc = st.canvas.getBoundingClientRect(), x = ev.clientX - rc.left, y = ev.clientY - rc.top;
    const hit = geo.find(g => Math.hypot(g.x - x, g.y - y) < 24);
    if (hit) { S.pick.has(hit.id) ? S.pick.delete(hit.id) : S.pick.add(hit.id); sync(); }
  });

  function sync() {
    formulaEl.replaceChildren(...S.f.flatMap((c, i) => [i ? h("span", { class: "red-and" }, " ∧ ") : "",
      h("span", { class: "red-c" + (c.some(l => val(l, S.x)) ? " ok" : " no") }, "(" + c.map(lit).join(" ∨ ") + ")")]));
    varsEl.replaceChildren(...S.x.map((b, v) => h("button", { class: "chip" + (b ? " on" : ""), type: "button",
      onclick: () => { S.x[v] = !S.x[v]; S.found = null; sync(); } }, `x${"₁₂₃₄₅"[v]} = ${b ? "T" : "F"}`)));
    const sat = S.f.filter(c => c.some(l => val(l, S.x))).length, m = S.f.length;
    const V = verts(), picked = V.filter(v => S.pick.has(v.id));
    const clash = picked.some((a, i) => picked.slice(i + 1).some(b => conflict(a, b)));
    readout.innerHTML =
      `<div><span class="k">check certificate</span> ${sat} of ${m} clauses true ${sat === m ? "✓ satisfies the formula" : "✗"}</div>` +
      `<div><span class="k">chosen set</span> ${picked.length} of k = ${m} vertices, ${clash ? "✗ not independent (red edge)" : "independent"}` +
      `${!clash && picked.length === m ? " ✓ size k: that gives a satisfying assignment" : ""}</div>` +
      (S.found ? `<div><span class="k">brute force</span> tried ${S.found.tried} of 2^${S.n} = ${2 ** S.n} assignments: ${S.found.hit ? "found one" : "none satisfy it"}</div>` : "") +
      `<div class="k">Checking takes one pass over the formula. Finding a certificate, as far as anyone knows, can take ~2ⁿ tries.</div>`;
    st.redraw();
  }
  load(PRESETS[0]);
});
