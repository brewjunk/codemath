/* Context-free grammars: parse a string, draw its parse tree, step the leftmost derivation, and flag ambiguity (more than one tree). */
CM.register("grammar", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const G = [
    { label: "Ambiguous arithmetic", start: "E", input: "a+a*a", rules: { E: [["E", "+", "E"], ["E", "*", "E"], ["(", "E", ")"], ["a"]] } },
    { label: "Unambiguous arithmetic", start: "E", input: "a+a*a", rules: { E: [["E", "+", "T"], ["T"]], T: [["T", "*", "F"], ["F"]], F: [["(", "E", ")"], ["a"]] } },
    { label: "aⁿbⁿ", start: "S", input: "aaabbb", rules: { S: [["a", "S", "b"], []] } },
    { label: "Balanced brackets", start: "S", input: "(()())", rules: { S: [["(", "S", ")", "S"], []] } },
    { label: "Palindromes", start: "S", input: "abbba", rules: { S: [["a", "S", "a"], ["b", "S", "b"], ["a"], ["b"], []] } },
    { label: "Ambiguous brackets", start: "S", input: "()()()", rules: { S: [["S", "S"], ["(", "S", ")"], ["(", ")"]] } },
  ];
  const CAP = 6;
  const S = { g: 0, str: "", tree: 0, step: 0 };
  let trees = [], total = 0, steps = [];

  const stageEl = h("div", { class: "viz-stage wide" });
  const gChips = ui.chips(G.map(g => ({ label: g.label })), i => load(i));
  const rulesEl = h("div", { class: "cfg-rules" });
  const input = h("input", { type: "text", class: "fa-input", spellcheck: "false", maxlength: "14", "aria-label": "string to parse",
    oninput: () => { S.str = input.value.replace(/\s+/g, "").slice(0, 14); S.tree = 0; parse(); } });
  const treeChips = h("div", {});
  const stepS = ui.slider({ label: "step", min: 0, max: 1, step: 1, value: 0, format: v => String(v), onInput: v => { S.step = v; sync(); } });
  const playBtn = h("button", { class: "btn small primary", type: "button", onclick: () => play() }, "▶ Derive");
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Grammar", gChips.el, rulesEl), ...ui.section("String", input, treeChips),
    ...ui.section("Leftmost derivation", stepS.el, playBtn), readout)));

  const isNT = (g, x) => x in g.rules;

  // All parse trees (capped) of nonterminal A over str[i..j). Terminals consume one character each.
  function parser(g, str) {
    const memo = new Map(), busy = new Set();
    function seq(rhs, k, i, j) {          // ways for rhs[k..] to cover str[i..j)
      if (k === rhs.length) return i === j ? { n: 1, list: [[]] } : { n: 0, list: [] };
      const x = rhs[k];
      if (!isNT(g, x)) {
        if (i < j && str[i] === x) { const r = seq(rhs, k + 1, i + 1, j); return { n: r.n, list: r.list.map(l => [{ sym: x, kids: null }, ...l]) }; }
        return { n: 0, list: [] };
      }
      let n = 0, list = [];
      for (let m = i; m <= j; m++) {
        const a = nt(x, i, m); if (!a.n) continue;
        const b = seq(rhs, k + 1, m, j); if (!b.n) continue;
        n = Math.min(1e9, n + a.n * b.n);
        for (const t of a.list) for (const l of b.list) if (list.length < CAP) list.push([t, ...l]);
      }
      return { n, list };
    }
    function nt(A, i, j) {
      const key = `${A},${i},${j}`;
      if (memo.has(key)) return memo.get(key);
      if (busy.has(key)) return { n: 0, list: [] };   // a cycle over the same span adds no new trees
      busy.add(key);
      let n = 0, list = [];
      for (const rhs of g.rules[A]) {
        const r = seq(rhs, 0, i, j);
        n = Math.min(1e9, n + r.n);
        for (const kids of r.list) if (list.length < CAP) list.push({ sym: A, kids: kids.length ? kids : [{ sym: "ε", kids: null }] });
      }
      busy.delete(key);
      const out = { n, list }; memo.set(key, out); return out;
    }
    return nt(g.start, 0, str.length);
  }

  // Leftmost derivation: each step expands the leftmost unexpanded nonterminal node.
  function derive(t) {
    const out = [], form = [t], order = [];
    const word = f => f.map(n => n.sym === "ε" ? "" : n.sym).join("") || "ε";
    out.push(word(form));
    for (;;) {
      const k = form.findIndex(n => n.kids && !n.done);
      if (k < 0) break;
      const n = form[k]; n.done = true; order.push(n);
      form.splice(k, 1, ...n.kids.filter(c => c.sym !== "ε" || n.kids.length === 1));
      out.push(word(form.filter(c => c.sym !== "ε")));
    }
    const walk = n => { delete n.done; (n.kids || []).forEach(walk); };
    walk(t);
    return { forms: out, order };
  }

  function load(i) { S.g = i; S.str = G[i].input; input.value = S.str; S.tree = 0; parse(); }

  function parse() {
    const g = G[S.g];
    rulesEl.replaceChildren(...Object.entries(g.rules).map(([A, alts]) => h("div", {}, `${A} → ${alts.map(r => r.length ? r.join("") : "ε").join(" | ")}`)));
    const r = parser(g, S.str);
    trees = r.list; total = r.n; S.tree = Math.min(S.tree, Math.max(0, trees.length - 1));
    treeChips.replaceChildren(...(trees.length > 1 ? [h("div", { class: "cfg-amb" }, `Ambiguous: ${total} parse trees`),
      ui.chips(trees.map((_, k) => ({ label: `Tree ${k + 1}` })), k => { S.tree = k; setTree(); }, S.tree).el] : []));
    setTree();
  }

  function setTree() {
    steps = trees.length ? derive(trees[S.tree]) : { forms: [], order: [] };
    const max = Math.max(1, steps.order.length);
    stepS.input.max = max; S.step = steps.order.length; stepS.set(S.step);
    sync();
  }

  let timer = null;
  function play() {
    clearInterval(timer); S.step = 0; stepS.set(0); sync();
    timer = setInterval(() => { if (S.step >= steps.order.length) return clearInterval(timer); S.step++; stepS.set(S.step); sync(); }, 450);
  }

  function draw(ctx, w, hgt) {
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    if (!trees.length) {
      ctx.textAlign = "center"; ctx.fillStyle = C.red; ctx.font = `italic 16px ${C.serif}`;
      ctx.fillText(`"${S.str || "ε"}" is not in the language of this grammar`, w / 2, hgt / 2); ctx.textAlign = "left"; return;
    }
    const t = trees[S.tree], shown = new Set(steps.order.slice(0, S.step));
    // layout: leaves left to right, parents centred over children
    let leaf = 0, depth = 0; const nodes = [];
    (function lay(n, d) {
      depth = Math.max(depth, d);
      if (!n.kids) { n.x = leaf++; } else { n.kids.forEach(c => lay(c, d + 1)); n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2; }
      n.d = d; nodes.push(n);
    })(t, 0);
    const pad = 36, sx = x => pad + (leaf > 1 ? x / (leaf - 1) : 0.5) * (w - 2 * pad), sy = d => 50 + d * Math.min(110, (hgt - 100) / Math.max(1, depth));
    const visible = n => n === t || nodes.some(p => p.kids && p.kids.includes(n) && shown.has(p));
    ctx.lineWidth = 1.4;
    for (const n of nodes) if (n.kids && shown.has(n)) for (const c of n.kids) {
      ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(sx(n.x), sy(n.d) + 12); ctx.lineTo(sx(c.x), sy(c.d) - 12); ctx.stroke();
    }
    const next = steps.order[S.step];
    for (const n of nodes) {
      if (!visible(n)) continue;
      const x = sx(n.x), y = sy(n.d), nt = !!n.kids;
      if (n === next) { ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fillStyle = C.fillAmber; ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = n.sym === "ε" ? C.ink3 : nt ? C.blue : C.ink;
      ctx.font = nt ? `italic 18px ${C.serif}` : `bold 17px ${C.mono}`;
      ctx.textAlign = "center"; ctx.fillText(n.sym, x, y + 6); ctx.textAlign = "left";
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    ctx.fillText("blue = nonterminal, bold = terminal; amber = expanded next", 12, hgt - 12);
  }
  const st = stage(stageEl, draw);

  function sync() {
    if (!trees.length) {
      readout.innerHTML = `<div><span class="k">parse trees</span> 0: not generated</div>`;
    } else {
      const f = steps.forms;
      readout.innerHTML = `<div class="cfg-der">${f.slice(0, S.step + 1).map((s, k) => (k ? "⇒ " : "&nbsp;&nbsp;") + s).join("<br>")}</div>` +
        `<div><span class="k">steps</span> ${S.step} of ${steps.order.length}</div>` +
        `<div><span class="k">parse trees</span> ${total}${total > 1 ? " (ambiguous for this string)" : ""}</div>`;
    }
    st.redraw();
  }
  load(0);
});
