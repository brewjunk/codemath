/* Finite automata: step a string through a DFA or NFA, watching the current state (or set of states); NFAs also show their subset construction. */
CM.register("automaton", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  // delta: "state,symbol" -> list of targets (one for a DFA). Positions are fractions of the stage.
  const PRESETS = [
    { label: "Divisible by 3", kind: "DFA", hint: "binary numbers divisible by 3", input: "110",
      states: [["r0", .18, .5], ["r1", .5, .5], ["r2", .82, .5]], start: "r0", accept: ["r0"],
      delta: { "r0,0": ["r0"], "r0,1": ["r1"], "r1,0": ["r2"], "r1,1": ["r0"], "r2,0": ["r1"], "r2,1": ["r2"] } },
    { label: "Ends in 01", kind: "DFA", hint: "strings ending in 01", input: "10101",
      states: [["s", .18, .5], ["s0", .5, .5], ["s01", .82, .5]], start: "s", accept: ["s01"],
      delta: { "s,0": ["s0"], "s,1": ["s"], "s0,0": ["s0"], "s0,1": ["s01"], "s01,0": ["s0"], "s01,1": ["s"] } },
    { label: "NFA: contains 11", kind: "NFA", hint: "strings containing 11", input: "10110",
      states: [["q0", .18, .5], ["q1", .5, .5], ["q2", .82, .5]], start: "q0", accept: ["q2"],
      delta: { "q0,0": ["q0"], "q0,1": ["q0", "q1"], "q1,1": ["q2"], "q2,0": ["q2"], "q2,1": ["q2"] } },
    { label: "NFA: 3rd from end is 1", kind: "NFA", hint: "the third symbol from the end is 1", input: "0100",
      states: [["q0", .12, .5], ["q1", .38, .5], ["q2", .64, .5], ["q3", .9, .5]], start: "q0", accept: ["q3"],
      delta: { "q0,0": ["q0"], "q0,1": ["q0", "q1"], "q1,0": ["q2"], "q1,1": ["q2"], "q2,0": ["q3"], "q2,1": ["q3"] } },
  ];
  const SIGMA = ["0", "1"];
  let M = null, accept = new Set();
  const S = { p: 0, str: "", pos: 0 };

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Click a state to toggle whether it accepts"));
  const pChips = ui.chips(PRESETS.map(p => ({ label: p.label })), i => load(i));
  const input = h("input", { type: "text", class: "fa-input", value: "", maxlength: "24", spellcheck: "false", "aria-label": "input string",
    oninput: () => { S.str = input.value.replace(/[^01]/g, "").slice(0, 24); if (input.value !== S.str) input.value = S.str; S.pos = 0; sync(); } });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const tape = h("div", { class: "fa-tape" });
  const verdict = h("div", { class: "fa-verdict" });
  const subset = h("div", {});
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Machine", pChips.el),
    ...ui.section("Input (0s and 1s)", input, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.4rem" },
      btn("Step →", () => { S.pos = Math.min(S.str.length, S.pos + 1); sync(); }, "btn small primary"),
      btn("Run all", () => { S.pos = S.str.length; sync(); }), btn("Reset", () => { S.pos = 0; sync(); }, "btn small ghost")), tape, verdict),
    subset, readout)));

  function load(i) {
    S.p = i; M = PRESETS[i]; accept = new Set(M.accept);
    S.str = M.input; input.value = S.str; S.pos = 0; sync();
  }
  const step = (set, a) => new Set([...set].flatMap(q => M.delta[`${q},${a}`] || []));
  const run = upto => { let cur = new Set([M.start]); for (let i = 0; i < upto; i++) cur = step(cur, S.str[i]); return cur; };

  let geo = null;
  function draw(ctx, w, hgt) {
    const pos = Object.fromEntries(M.states.map(([n, x, y]) => [n, [x * w, y * hgt]])), r = Math.min(30, w / 22);
    geo = { pos, r };
    const cur = run(S.pos), prev = S.pos ? run(S.pos - 1) : null, sym = S.pos ? S.str[S.pos - 1] : null;
    // group labels per ordered pair of states
    const pairs = {};
    for (const [key, tos] of Object.entries(M.delta)) { const [q, a] = key.split(","); for (const t of tos) (pairs[`${q}>${t}`] ||= []).push(a); }
    for (const [pair, syms] of Object.entries(pairs)) {
      const [q, t] = pair.split(">"), [x1, y1] = pos[q], [x2, y2] = pos[t];
      const hot = prev && prev.has(q) && syms.includes(sym) && cur.has(t);
      ctx.strokeStyle = hot ? C.amber : C.ink; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = hot ? 3 : 1.5;
      let lx, ly;
      if (q === t) {
        ctx.beginPath(); ctx.arc(x1, y1 - r - 14, 16, 0.75 * Math.PI, 2.25 * Math.PI); ctx.stroke();
        const ax = x1 + 16 * Math.cos(2.25 * Math.PI), ay = y1 - r - 14 + 16 * Math.sin(2.25 * Math.PI);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 2, ay - 10); ctx.lineTo(ax - 8, ay - 4); ctx.closePath(); ctx.fill();
        lx = x1; ly = y1 - r - 36;
      } else {
        const back = !!pairs[`${t}>${q}`], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        const span = Math.abs(dx) > w * 0.4 ? 1 : 0, bend = (back ? 34 : 0) + span * 50;
        const mx = (x1 + x2) / 2 + nx * bend, my = (y1 + y2) / 2 + ny * bend;
        const sx = x1 + (mx - x1) / Math.hypot(mx - x1, my - y1) * r, sy = y1 + (my - y1) / Math.hypot(mx - x1, my - y1) * r;
        const tx = x2 - (x2 - mx) / Math.hypot(x2 - mx, y2 - my) * (r + 2), ty = y2 - (y2 - my) / Math.hypot(x2 - mx, y2 - my) * (r + 2);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
        const ang = Math.atan2(ty - my, tx - mx);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 11 * Math.cos(ang - 0.4), ty - 11 * Math.sin(ang - 0.4)); ctx.lineTo(tx - 11 * Math.cos(ang + 0.4), ty - 11 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
        lx = (sx + 2 * mx + tx) / 4 + nx * 12; ly = (sy + 2 * my + ty) / 4 + ny * 12;
      }
      ctx.font = `14px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(syms.sort().join(","), lx, ly + 5); ctx.textAlign = "left";
    }
    // start arrow
    const [sx0, sy0] = pos[M.start];
    ctx.strokeStyle = C.ink; ctx.fillStyle = C.ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx0 - r - 38, sy0); ctx.lineTo(sx0 - r - 2, sy0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx0 - r - 2, sy0); ctx.lineTo(sx0 - r - 12, sy0 - 5); ctx.lineTo(sx0 - r - 12, sy0 + 5); ctx.closePath(); ctx.fill();
    for (const [n] of M.states) {
      const [x, y] = pos[n], on = cur.has(n);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); if (on) { ctx.fillStyle = C.fillAmber; ctx.fill(); }
      ctx.strokeStyle = on ? C.amber : C.ink; ctx.lineWidth = on ? 3 : 1.8; ctx.stroke();
      if (accept.has(n)) { ctx.beginPath(); ctx.arc(x, y, r - 5, 0, 7); ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.fillStyle = C.ink; ctx.font = `italic 16px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(n, x, y + 5); ctx.textAlign = "left";
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    if (w < 560) { ctx.fillText(`${M.kind} for ${M.hint}.`, 12, 20); ctx.fillText("Double ring = accepting.", 12, 36); }
    else ctx.fillText(`${M.kind} for ${M.hint}. Double ring = accepting.`, 12, 20);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", ev => {
    if (!geo) return;
    const rc = st.canvas.getBoundingClientRect(), x = ev.clientX - rc.left, y = ev.clientY - rc.top;
    const hit = M.states.find(([n]) => Math.hypot(geo.pos[n][0] - x, geo.pos[n][1] - y) < geo.r);
    if (hit) { accept.has(hit[0]) ? accept.delete(hit[0]) : accept.add(hit[0]); sync(); }
  });

  function subsetTable() {
    const key = set => [...set].sort().join(","), name = set => set.size ? `{${[...set].sort().map(q => q.replace(/\D/g, "")).join(",")}}` : "∅";
    const start = new Set([M.start]), seen = new Map([[key(start), start]]), queue = [start], rows = [];
    while (queue.length) {
      const T = queue.shift(), outs = SIGMA.map(a => step(T, a));
      outs.forEach(U => { if (!seen.has(key(U))) { seen.set(key(U), U); queue.push(U); } });
      rows.push([T, outs]);
    }
    const tbl = h("table", { class: "jt" }, h("tr", {}, h("th", {}, "DFA state"), ...SIGMA.map(a => h("th", {}, a))));
    rows.forEach(([T, outs]) => tbl.append(h("tr", {}, h("td", { class: [...T].some(q => accept.has(q)) ? "jt-m" : "" }, name(T)), ...outs.map(U => h("td", {}, name(U))))));
    return [h("h3", {}, `Subset construction: ${rows.length} DFA states`), h("div", { style: "overflow-x:auto" }, tbl), h("div", { class: "k", style: "font-size:.8rem;color:var(--ink-muted)" }, `{0,1} means {q0, q1}. At most 2^${M.states.length} = ${2 ** M.states.length}. Blue = accepting (contains an accepting NFA state).`)];
  }

  function sync() {
    const cur = run(S.pos), done = S.pos === S.str.length, ok = [...cur].some(q => accept.has(q));
    tape.replaceChildren(...[...S.str].map((c, i) => h("span", { class: i < S.pos ? "read" : i === S.pos ? "next" : "" }, c)), ...(S.str ? [] : [h("span", { class: "eps" }, "ε (empty string)")]));
    verdict.textContent = done ? (ok ? "✓ Accepted" : "✗ Rejected") : `read ${S.pos} of ${S.str.length}`;
    verdict.className = "fa-verdict " + (done ? (ok ? "yes" : "no") : "");
    subset.replaceChildren(...(M.kind === "NFA" ? subsetTable() : []));
    readout.innerHTML = `<div><span class="k">current ${M.kind === "NFA" ? "states" : "state"}</span> ${cur.size ? [...cur].sort().join(", ") : "∅ (stuck: no move)"}</div>` +
      (M.kind === "NFA" ? `<div class="k">An NFA accepts if ANY current state accepts.</div>` : "");
    st.redraw();
  }
  load(0);
});
