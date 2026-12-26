/* Finite automata: step a string through a DFA or NFA, or build your own machine (states, arrows, ε-moves) and test it on many strings. NFAs also show their subset construction. */
CM.register("automaton", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const EPS = "ε", MAX_STATES = 12, MAX_INPUT = 24, STORE = "codemath_automaton";
  // delta: "state,symbol" -> list of targets. Positions are fractions of the stage.
  const row = (names, xs) => names.map((n, i) => ({ n, x: xs[i], y: .5 }));
  const PRESETS = [
    { label: "Divisible by 3", hint: "binary numbers divisible by 3", input: "110", tests: "0\n11\n110\n101\n1001",
      states: row(["r0", "r1", "r2"], [.18, .5, .82]), start: "r0", accept: ["r0"],
      delta: { "r0,0": ["r0"], "r0,1": ["r1"], "r1,0": ["r2"], "r1,1": ["r0"], "r2,0": ["r1"], "r2,1": ["r2"] } },
    { label: "Ends in 01", hint: "strings ending in 01", input: "10101", tests: "01\n1101\n10\n0\n0101",
      states: row(["s", "s0", "s01"], [.18, .5, .82]), start: "s", accept: ["s01"],
      delta: { "s,0": ["s0"], "s,1": ["s"], "s0,0": ["s0"], "s0,1": ["s01"], "s01,0": ["s0"], "s01,1": ["s"] } },
    { label: "NFA: contains 11", hint: "strings containing 11", input: "10110", tests: "11\n101\n0110\n10101\n111",
      states: row(["q0", "q1", "q2"], [.18, .5, .82]), start: "q0", accept: ["q2"],
      delta: { "q0,0": ["q0"], "q0,1": ["q0", "q1"], "q1,1": ["q2"], "q2,0": ["q2"], "q2,1": ["q2"] } },
    { label: "NFA: 3rd from end is 1", hint: "the third symbol from the end is 1", input: "0100", tests: "100\n011\n0111\n1000\n10",
      states: row(["q0", "q1", "q2", "q3"], [.12, .38, .64, .9]), start: "q0", accept: ["q3"],
      delta: { "q0,0": ["q0"], "q0,1": ["q0", "q1"], "q1,0": ["q2"], "q1,1": ["q2"], "q2,0": ["q3"], "q2,1": ["q3"] } },
  ];
  const MINE = PRESETS.length;
  const BLANK = { sigma: ["0", "1"], states: [{ n: "q0", x: .2, y: .5 }], start: "q0", accept: [], delta: {}, input: "", tests: "0\n1\n01\n10" };

  // ---- the machine as plain data ----
  const copy = m => JSON.parse(JSON.stringify(m));
  /** A saved machine, checked piece by piece: storage can hold anything. Null if it isn't usable. */
  function revive(raw) {
    try {
      const m = JSON.parse(raw), sigma = [...new Set(m.sigma)].filter(a => /^[a-z0-9]$/.test(a)).slice(0, 4);
      const names = new Set(), states = [];
      for (const s of m.states.slice(0, MAX_STATES)) if (NAME.test(s.n) && !names.has(s.n) && isFinite(s.x) && isFinite(s.y)) { names.add(s.n); states.push({ n: s.n, x: +s.x, y: +s.y }); }
      if (!states.length || !sigma.length) return null;
      const delta = {};
      for (const q of names) for (const a of [...sigma, EPS]) { const to = [...new Set(m.delta[`${q},${a}`] || [])].filter(t => names.has(t)); if (to.length) delta[`${q},${a}`] = to; }
      return { sigma, states, delta, start: names.has(m.start) ? m.start : states[0].n, accept: m.accept.filter(q => names.has(q)), input: String(m.input || ""), tests: String(m.tests || "") };
    } catch (_) { return null; }
  }
  const NAME = /^[A-Za-z0-9_']{1,6}$/;
  let mine = null;
  try { mine = revive(localStorage.getItem(STORE)); } catch (_) { /* storage blocked */ }
  mine ||= copy(BLANK);
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(mine)); } catch (_) { /* full or blocked */ } };

  let M = null;
  const S = { p: 0, str: "", pos: 0, tool: "move", sym: "0", from: null, drag: null, mouse: null, undo: [], note: "" };
  const editing = () => S.p === MINE;

  // ---- running it ----
  const targets = (q, a) => M.delta[`${q},${a}`] || [];
  function closure(set) {   // everything reachable by ε-moves
    const out = new Set(set), todo = [...set];
    while (todo.length) for (const t of targets(todo.pop(), EPS)) if (!out.has(t)) { out.add(t); todo.push(t); }
    return out;
  }
  const first = () => closure([M.start]);
  const step = (set, a) => closure([...set].flatMap(q => targets(q, a)));
  const run = (str, upto = str.length) => { let cur = first(); for (let i = 0; i < upto; i++) cur = step(cur, str[i]); return cur; };
  const accepting = set => [...set].some(q => M.accept.includes(q));
  const keyOf = set => [...set].sort().join(",");
  /** The sets of states that some input can reach: the states of the subset construction. */
  function reachable(limit) {
    const s0 = first(), seen = new Map([[keyOf(s0), s0]]), queue = [s0], rows = [];
    while (queue.length && rows.length < limit) {
      const set = queue.shift(), outs = M.sigma.map(a => step(set, a));
      for (const u of outs) if (!seen.has(keyOf(u))) { seen.set(keyOf(u), u); queue.push(u); }
      rows.push([set, outs]);
    }
    return { rows, more: queue.length > 0 };
  }
  /** The first few accepted strings, shortest first. */
  function shortest(want) {
    let level = [["", first()]], out = [], work = 0;
    while (level.length && out.length < want && work < 4000) {
      const next = [];
      for (const [w, set] of level) {
        if (accepting(set)) out.push(w);
        for (const a of M.sigma) { work++; const u = step(set, a); if (u.size) next.push([w + a, u]); }
      }
      level = next.slice(0, 1500);
    }
    return out.slice(0, want);
  }
  /** DFA or NFA, and why. */
  function kind() {
    for (const { n } of M.states) if (targets(n, EPS).length) return { nfa: true, why: `${n} has an ε-move` };
    for (const { n } of M.states) for (const a of M.sigma) if (targets(n, a).length > 1) return { nfa: true, why: `${n} has ${targets(n, a).length} moves on ${a}` };
    const gaps = M.states.flatMap(({ n }) => M.sigma.filter(a => !targets(n, a).length).map(a => `${n} on ${a}`));
    return gaps.length ? { nfa: false, gaps, why: `no move for ${gaps.slice(0, 3).join(", ")}${gaps.length > 3 ? "…" : ""}` } : { nfa: false, why: "exactly one move for every state and symbol" };
  }

  // ---- editing: every change goes through edit(), so it can be undone and is saved ----
  function edit(change) {
    const before = copy(mine);
    S.note = "";
    if (change(mine) === false) { mine = before; M = editing() ? mine : M; sync(true); return; }
    S.undo.push(before); if (S.undo.length > 60) S.undo.shift();
    M = mine; trim(); save(); sync(true);
  }
  function trim() { S.str = [...S.str].filter(c => M.sigma.includes(c)).join("").slice(0, MAX_INPUT); S.pos = Math.min(S.pos, S.str.length); if (S.sym !== EPS && !M.sigma.includes(S.sym)) S.sym = M.sigma[0]; }
  const has = (m, n) => m.states.some(s => s.n === n);
  function addState(x, y) {
    edit(m => {
      if (m.states.length >= MAX_STATES) { S.note = `${MAX_STATES} states is the limit here.`; return false; }
      let k = 0; while (has(m, `q${k}`)) k++;
      if (x == null) {   // along the middle first, then the emptiest spot
        const spots = [[.2, .5], [.5, .5], [.8, .5], ...[.24, .78].flatMap(b => [.2, .5, .8, .35, .65].map(a => [a, b]))];
        const room = ([a, b]) => Math.min(...m.states.map(s => Math.hypot(s.x - a, (s.y - b) * .8)));
        [x, y] = spots.find(s => room(s) > .2) || spots.reduce((best, s) => room(s) > room(best) ? s : best);
      }
      m.states.push({ n: `q${k}`, x, y });
    });
  }
  function connect(q, t) {
    edit(m => { const k = `${q},${S.sym}`, to = m.delta[k] || []; if (to.includes(t)) { S.note = `${q} → ${t} on ${S.sym} is already there.`; return false; } m.delta[k] = [...to, t]; });
  }
  function removeState(q) {
    edit(m => {
      if (m.states.length === 1) { S.note = "A machine needs at least one state."; return false; }
      m.states = m.states.filter(s => s.n !== q); m.accept = m.accept.filter(a => a !== q);
      if (m.start === q) m.start = m.states[0].n;
      const d = {}; for (const [k, to] of Object.entries(m.delta)) { const rest = to.filter(t => t !== q); if (k.split(",")[0] !== q && rest.length) d[k] = rest; }
      m.delta = d;
    });
  }
  function removeArrow(q, t) {
    edit(m => { for (const a of [...m.sigma, EPS]) { const k = `${q},${a}`; if (!m.delta[k]) continue; m.delta[k] = m.delta[k].filter(u => u !== t); if (!m.delta[k].length) delete m.delta[k]; } });
  }
  function rename(q, to) {
    edit(m => {
      if (to === q) return false;
      if (!NAME.test(to)) { S.note = "Names are 1–6 letters, digits, _ or '."; return false; }
      if (has(m, to)) { S.note = `There is already a state called ${to}.`; return false; }
      const f = n => n === q ? to : n, d = {};
      m.states.forEach(s => { s.n = f(s.n); }); m.accept = m.accept.map(f); m.start = f(m.start);
      for (const [k, v] of Object.entries(m.delta)) { const [a, b] = k.split(","); d[`${f(a)},${b}`] = v.map(f); }
      m.delta = d;
    });
  }
  function setTargets(q, a, text) {
    edit(m => {
      const to = [...new Set(text.split(/[\s,]+/).filter(Boolean))], bad = to.filter(t => !has(m, t));
      if (bad.length) { S.note = `There is no state called ${bad[0]}.`; return false; }
      if (to.length) m.delta[`${q},${a}`] = to; else delete m.delta[`${q},${a}`];
    });
  }
  function setAlphabet(text) {
    edit(m => {
      const sigma = [...new Set(text.toLowerCase().replace(/[\s,]/g, ""))];
      if (!sigma.length || sigma.length > 4 || sigma.some(a => !/[a-z0-9]/.test(a))) { S.note = "Use 1 to 4 different letters or digits, such as ab."; return false; }
      m.sigma = sigma;
      for (const k of Object.keys(m.delta)) { const a = k.split(",")[1]; if (a !== EPS && !sigma.includes(a)) delete m.delta[k]; }
    });
  }

  // ---- controls ----
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const hint = h("div", { class: "viz-hint" });
  const stageEl = h("div", { class: "viz-stage wide" }, hint);
  const pChips = ui.chips([...PRESETS.map(p => ({ label: p.label })), { label: "✎ Build your own" }], i => load(i));
  const input = h("input", { type: "text", class: "fa-input", maxlength: String(MAX_INPUT), spellcheck: "false", autocomplete: "off", autocapitalize: "none", "aria-label": "input string",
    oninput: () => { S.str = input.value; trim(); if (input.value !== S.str) input.value = S.str; S.pos = 0; if (editing()) { mine.input = S.str; save(); } sync(); } });
  const inputTitle = h("h3", {});
  const tape = h("div", { class: "fa-tape" }), verdict = h("div", { class: "fa-verdict", "aria-live": "polite" });
  const readout = h("div", { class: "viz-readout" });
  const TOOLS = [["move", "Move"], ["arrow", "Arrow"], ["accept", "Accepting"], ["start", "Start"], ["delete", "Delete"]];
  const tChips = ui.chips(TOOLS.map(([, label]) => ({ label })), i => { S.tool = TOOLS[i][0]; S.from = null; sync(); });
  const symBox = h("div", { class: "fa-row fa-sym" });
  const undoBtn = btn("Undo", () => { if (!S.undo.length) return; mine = S.undo.pop(); if (editing()) M = mine; S.note = ""; S.from = null; trim(); save(); sync(true); }, "btn small ghost");
  const note = h("div", { class: "fa-note", role: "status" });
  const editPanel = h("div", { class: "fa-edit" }, ...ui.section("Build", h("div", { class: "fa-row" }, btn("+ State", () => addState(), "btn small primary"), undoBtn,
    btn("Clear", () => edit(m => { Object.assign(m, copy(BLANK), { sigma: m.sigma }); }), "btn small ghost")), tChips.el, symBox, note));
  const copyBtn = btn("✎ Edit a copy", () => {
    const src = copy(M);
    S.p = MINE; pChips.select(MINE);
    edit(m => { Object.assign(m, { sigma: src.sigma, states: src.states, start: src.start, accept: src.accept, delta: src.delta, input: S.str, tests: tests.value }); });
    S.note = "Copied. Undo brings your previous machine back."; sync(true);
  });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Machine", pChips.el, copyBtn), editPanel,
    inputTitle, input, h("div", { class: "fa-row" },
      btn("Step →", () => { S.pos = Math.min(S.str.length, S.pos + 1); sync(); }, "btn small primary"),
      btn("Run all", () => { S.pos = S.str.length; sync(); }), btn("Reset", () => { S.pos = 0; sync(); }, "btn small ghost")), tape, verdict, readout)));

  // below the picture: the transition table, and a batch of test strings
  const tableBox = h("div", { class: "fa-scroll" }), subset = h("div", { class: "fa-scroll" });
  const alphabet = h("input", { type: "text", class: "fa-alpha", maxlength: "8", spellcheck: "false", autocomplete: "off", autocapitalize: "none", "aria-label": "alphabet", onchange: () => setAlphabet(alphabet.value) });
  const alphaRow = h("label", { class: "fa-alpha-row" }, "Alphabet ", alphabet, h("span", { class: "muted" }, "1–4 letters or digits"));
  const tests = h("textarea", { class: "fa-input fa-tests", rows: "6", spellcheck: "false", autocapitalize: "none", "aria-label": "strings to test, one per line",
    oninput: () => { if (editing()) { mine.tests = tests.value.slice(0, 2000); save(); } showTests(); } });
  const results = h("div", { class: "fa-results" }), language = h("div", { class: "fa-lang" });
  root.append(h("div", { class: "fa-lab" },
    h("div", {}, ...ui.section("Transition table", alphaRow, tableBox), subset),
    h("div", {}, ...ui.section("Test many strings (one per line)", h("div", { class: "fa-two" }, tests, results)), ...ui.section("Shortest strings it accepts", language))));

  function load(i) {
    S.p = i; S.from = null; S.note = "";
    if (editing()) M = mine; else { M = copy(PRESETS[i]); M.sigma = ["0", "1"]; }
    S.str = M.input; S.pos = 0; trim(); tests.value = M.tests;
    sync(true);
  }

  // ---- drawing ----
  let geo = null;
  const arrowHead = (ctx, x, y, ang) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 11 * Math.cos(ang - 0.4), y - 11 * Math.sin(ang - 0.4)); ctx.lineTo(x - 11 * Math.cos(ang + 0.4), y - 11 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill(); };
  function draw(ctx, w, hgt) {
    const r = Math.max(15, Math.min(30, w / 22)), pos = {};
    const inside = (v, size, lo, hi) => Math.max(lo, Math.min(size - hi, v * size));
    for (const s of M.states) pos[s.n] = [inside(s.x, w, r + 6, r + 6), inside(s.y, hgt, r + 6, r + 6)];
    geo = { pos, r, w, h: hgt, labels: [] };
    const cur = run(S.str, S.pos), prev = S.pos ? run(S.str, S.pos - 1) : null, sym = S.pos ? S.str[S.pos - 1] : null;
    const pairs = new Map();   // one arrow per ordered pair of states, listing its symbols
    for (const { n: q } of M.states) for (const a of [...M.sigma, EPS]) for (const t of targets(q, a)) { const k = `${q}>${t}`; if (!pairs.has(k)) pairs.set(k, { q, t, syms: [] }); pairs.get(k).syms.push(a); }
    for (const { q, t, syms } of pairs.values()) {
      const [x1, y1] = pos[q], [x2, y2] = pos[t];
      const hot = (prev && prev.has(q) && syms.includes(sym)) || (syms.includes(EPS) && cur.has(q) && cur.has(t));
      ctx.strokeStyle = ctx.fillStyle = hot ? C.amber : C.ink; ctx.lineWidth = hot ? 3 : 1.5;
      let lx, ly;
      if (q === t) {
        const up = y1 - r - 50 > 0 ? -1 : 1, cy = y1 + up * (r + 14);
        ctx.beginPath(); up < 0 ? ctx.arc(x1, cy, 16, 0.75 * Math.PI, 2.25 * Math.PI) : ctx.arc(x1, cy, 16, 1.25 * Math.PI, 0.75 * Math.PI + Math.PI, true); ctx.stroke();
        const ax = x1 + 16 * Math.SQRT1_2, ay = cy - up * 16 * Math.SQRT1_2;
        arrowHead(ctx, ax - 2, ay - up * 2, up < 0 ? 0.7 * Math.PI : -0.7 * Math.PI);
        lx = x1; ly = cy + up * 25;
      } else {
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        const blocked = M.states.some(({ n }) => {   // another state sits on the straight line
          if (n === q || n === t) return false;
          const [px, py] = pos[n], along = ((px - x1) * dx + (py - y1) * dy) / L;
          return along > 0 && along < L && Math.abs((px - x1) * nx + (py - y1) * ny) < r + 10;
        });
        const bend = (pairs.has(`${t}>${q}`) ? 34 : 0) + (blocked ? 2 * r + 50 : 0);
        const mx = (x1 + x2) / 2 + nx * bend, my = (y1 + y2) / 2 + ny * bend, d1 = Math.hypot(mx - x1, my - y1) || 1, d2 = Math.hypot(x2 - mx, y2 - my) || 1;
        const sx = x1 + (mx - x1) / d1 * r, sy = y1 + (my - y1) / d1 * r, tx = x2 - (x2 - mx) / d2 * (r + 2), ty = y2 - (y2 - my) / d2 * (r + 2);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
        arrowHead(ctx, tx, ty, Math.atan2(ty - my, tx - mx));
        lx = (sx + 2 * mx + tx) / 4 + nx * 13; ly = (sy + 2 * my + ty) / 4 + ny * 13;
      }
      ctx.font = `14px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(syms.join(","), lx, ly + 5); ctx.textAlign = "left";
      geo.labels.push({ q, t, x: lx, y: ly });
    }
    const [sx0, sy0] = pos[M.start], tail = Math.max(2, sx0 - r - 38);
    ctx.strokeStyle = ctx.fillStyle = C.ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(tail, sy0); ctx.lineTo(sx0 - r - 4, sy0); ctx.stroke(); arrowHead(ctx, sx0 - r - 2, sy0, 0);
    if (S.from && S.mouse && pos[S.from]) {   // the arrow being drawn
      ctx.setLineDash([5, 4]); ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...pos[S.from]); ctx.lineTo(...S.mouse); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const { n } of M.states) {
      const [x, y] = pos[n], on = cur.has(n);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); if (on) { ctx.fillStyle = C.fillAmber; ctx.fill(); }
      ctx.strokeStyle = n === S.from ? C.blue : on ? C.amber : C.ink; ctx.lineWidth = on || n === S.from ? 3 : 1.8; ctx.stroke();
      if (M.accept.includes(n)) { ctx.beginPath(); ctx.arc(x, y, r - 5, 0, 7); ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.fillStyle = C.ink; ctx.font = `italic ${n.length > 3 || r < 20 ? 12 : 16}px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(n, x, y + 5); ctx.textAlign = "left";
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    const what = `${kind().nfa ? "NFA" : "DFA"}${M.hint ? ` for ${M.hint}` : ""}.`;
    if (w < 560) { ctx.fillText(what, 12, 20); ctx.fillText("Double ring = accepting.", 12, 36); } else ctx.fillText(`${what} Double ring = accepting.`, 12, 20);
  }
  const st = stage(stageEl, draw);

  // ---- pointer: presets toggle acceptance; your own machine uses the chosen tool ----
  const at = e => { const b = st.canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const stateAt = ([x, y]) => M.states.map(s => s.n).reverse().find(n => Math.hypot(geo.pos[n][0] - x, geo.pos[n][1] - y) < geo.r + 4);
  const arrowAt = ([x, y]) => geo.labels.find(l => Math.hypot(l.x - x, l.y - y) < 16);
  const toggleAccept = (m, q) => { m.accept = m.accept.includes(q) ? m.accept.filter(a => a !== q) : [...m.accept, q]; };
  st.canvas.addEventListener("pointerdown", e => {
    if (!geo) return;
    const p = at(e), q = stateAt(p);
    if (!editing()) { if (q) { toggleAccept(M, q); sync(true); } return; }
    if (S.tool === "move" && q) { S.drag = { q, before: copy(mine), moved: false }; st.canvas.setPointerCapture(e.pointerId); }
    else if (S.tool === "arrow") {
      if (!q) { S.from = null; st.redraw(); }
      else if (S.from) { const f = S.from; S.from = null; connect(f, q); }        // second click
      else { S.from = q; S.drag = { q, arrow: true }; S.mouse = p; st.canvas.setPointerCapture(e.pointerId); st.redraw(); }
    }
    else if (S.tool === "accept" && q) edit(m => toggleAccept(m, q));
    else if (S.tool === "start" && q) edit(m => { if (m.start === q) return false; m.start = q; });
    else if (S.tool === "delete") { const a = !q && arrowAt(p); if (q) removeState(q); else if (a) removeArrow(a.q, a.t); }
  });
  st.canvas.addEventListener("pointermove", e => {
    if (!geo) return;
    const p = at(e);
    if (S.drag && !S.drag.arrow) {
      const s = mine.states.find(v => v.n === S.drag.q);
      s.x = Math.max(.04, Math.min(.96, p[0] / geo.w)); s.y = Math.max(.06, Math.min(.94, p[1] / geo.h)); S.drag.moved = true; st.redraw();
    } else if (S.from) { S.mouse = p; st.redraw(); }
    st.canvas.style.cursor = stateAt(p) || (editing() && S.tool === "delete" && arrowAt(p)) ? "pointer" : "default";
  });
  st.canvas.addEventListener("pointerup", e => {
    const d = S.drag; S.drag = null;
    if (!d) return;
    if (!d.arrow) { if (d.moved) { S.undo.push(d.before); save(); sync(); } return; }
    const q = stateAt(at(e));
    if (q === d.q) return;   // a click, not a drag: the next click picks the target
    S.from = null; if (q) connect(d.q, q); else st.redraw();
  });
  st.canvas.addEventListener("pointercancel", () => { S.drag = null; S.from = null; st.redraw(); });

  // ---- panels ----
  const later = fn => setTimeout(fn, 0);   // let Tab reach the next cell before the table is rebuilt
  function table() {
    const k = kind(), cols = [...M.sigma, ...(editing() || k.why.includes(EPS) ? [EPS] : [])], ed = editing();
    const tbl = h("table", { class: "jt fa-table" }, h("tr", {}, h("th", {}, "state"), ...cols.map(a => h("th", {}, a)), h("th", {}, "start"), h("th", {}, "accept"), ed ? h("th", {}, "") : null));
    for (const { n } of M.states) {
      const start = h("input", { type: "radio", name: "fa-start", "aria-label": `start in ${n}`, disabled: !ed, onchange: () => edit(m => { m.start = n; }) });
      const acc = h("input", { type: "checkbox", "aria-label": `${n} accepts`, onchange: () => { if (ed) edit(m => toggleAccept(m, n)); else { toggleAccept(M, n); sync(true); } } });
      start.checked = M.start === n; acc.checked = M.accept.includes(n);
      const cell = a => { if (!ed) return targets(n, a).join(", ") || "–"; const i = h("input", { type: "text", class: "fa-cell", spellcheck: "false", autocomplete: "off", autocapitalize: "none", "aria-label": `from ${n} on ${a}`, placeholder: "–", onchange: () => later(() => setTargets(n, a, i.value)) }); i.value = targets(n, a).join(","); return i; };
      const name = h("input", { type: "text", class: "fa-cell", maxlength: "6", spellcheck: "false", autocomplete: "off", autocapitalize: "none", "aria-label": `name of ${n}`, onchange: () => later(() => rename(n, name.value.trim())) }); name.value = n;
      tbl.append(h("tr", {}, h("td", {}, ed ? name : n), ...cols.map(a => h("td", {}, cell(a))), h("td", {}, start), h("td", {}, acc),
        ed ? h("td", {}, h("button", { class: "linkish", type: "button", "aria-label": `delete ${n}`, onclick: () => removeState(n) }, "×")) : null));
    }
    const focus = tableBox.contains(document.activeElement) && document.activeElement.getAttribute("aria-label");
    tableBox.replaceChildren(tbl, h("p", { class: "fa-small" }, h("b", {}, k.nfa ? "NFA: " : k.gaps ? "DFA with gaps: " : "DFA: "), k.why + (k.gaps ? ". A missing move rejects, as if it led to a dead state." : "."),
      ed ? " For several targets, type them with commas: q0,q1." : ""));
    if (focus) [...tbl.querySelectorAll("[aria-label]")].find(el => el.getAttribute("aria-label") === focus)?.focus();
  }
  function subsetTable() {
    if (!kind().nfa) { subset.replaceChildren(); return; }
    const short = M.states.every(s => /^q\d+$/.test(s.n)), name = set => set.size ? `{${[...set].sort().map(q => short ? q.slice(1) : q).join(",")}}` : "∅";
    const { rows, more } = reachable(40);
    const tbl = h("table", { class: "jt" }, h("tr", {}, h("th", {}, "DFA state"), ...M.sigma.map(a => h("th", {}, a))));
    rows.forEach(([set, outs]) => tbl.append(h("tr", {}, h("td", { class: accepting(set) ? "jt-m" : "" }, name(set)), ...outs.map(u => h("td", {}, name(u))))));
    subset.replaceChildren(h("h3", {}, `Subset construction: ${more ? "more than " : ""}${rows.length} DFA state${rows.length === 1 ? "" : "s"}`), tbl,
      h("p", { class: "fa-small" }, `${short ? "{0,1} means {q0, q1}. " : ""}At most 2^${M.states.length} = ${2 ** M.states.length}. Blue = accepting (contains an accepting NFA state).`));
  }
  function showTests() {
    results.replaceChildren(...tests.value.split("\n").slice(0, 40).map(line => {
      const w = line.trim().slice(0, 60), bad = [...w].find(c => !M.sigma.includes(c)), ok = !bad && accepting(run(w));
      return h("div", { class: bad ? "" : ok ? "yes" : "no" }, `${bad ? "?" : ok ? "✓" : "✗"} ${w || EPS}`, bad ? h("span", { class: "muted" }, ` ${bad} isn't in the alphabet`) : null);
    }));
    const found = shortest(10), { rows, more } = reachable(300);
    language.textContent = found.length ? found.map(w => w || EPS).join(", ") + (found.length === 10 ? ", …" : "")
      : more || rows.some(([s]) => accepting(s)) ? "None this short." : "None: no input reaches an accepting state.";
  }

  const HINTS = { move: "Drag a state to move it", arrow: "Drag from one state to another, or click both. Click one twice for a loop", accept: "Click a state to make it accepting, or not", start: "Click the start state", delete: "Click a state, or an arrow's label, to delete it" };
  /** full: the machine itself changed, so rebuild the table and tests too (otherwise keep them, and the focus in them). */
  function sync(full = false) {
    const cur = run(S.str, S.pos), done = S.pos === S.str.length, ok = accepting(cur), nfa = kind().nfa;
    if (input.value !== S.str) input.value = S.str;
    inputTitle.textContent = `Input (${M.sigma.join(", ")})`;
    editPanel.style.display = alphaRow.style.display = editing() ? "" : "none"; copyBtn.style.display = editing() ? "none" : "";
    hint.textContent = editing() ? HINTS[S.tool] : "Click a state to toggle whether it accepts";
    undoBtn.disabled = !S.undo.length; note.textContent = S.note;
    const syms = [...M.sigma, EPS];
    symBox.classList.toggle("fa-off", S.tool !== "arrow");   // keeps its space, so the picture doesn't jump
    symBox.replaceChildren(h("span", { class: "fa-small" }, "It reads:"), ui.chips(syms.map(a => ({ label: a })), i => { S.sym = syms[i]; }, Math.max(0, syms.indexOf(S.sym))).el);
    tape.replaceChildren(...[...S.str].map((c, i) => h("span", { class: i < S.pos ? "read" : i === S.pos ? "next" : "" }, c)), ...(S.str ? [] : [h("span", { class: "eps" }, "ε (empty string)")]));
    verdict.textContent = done ? (ok ? "✓ Accepted" : "✗ Rejected") : `read ${S.pos} of ${S.str.length}`;
    verdict.className = "fa-verdict " + (done ? (ok ? "yes" : "no") : "");
    readout.replaceChildren(h("div", {}, h("span", { class: "k" }, `current ${nfa ? "states" : "state"} `), cur.size ? [...cur].sort().join(", ") : "∅ (stuck: no move)"),
      ...(nfa ? [h("div", { class: "k" }, "An NFA accepts if ANY current state accepts.")] : []));
    if (full) { alphabet.value = M.sigma.join(""); table(); subsetTable(); showTests(); }
    st.redraw();
  }
  load(0);
});
