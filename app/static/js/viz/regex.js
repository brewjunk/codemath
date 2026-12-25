/* Regular expressions: a tester showing every short string a regex matches, and the pumping-lemma game for aⁿbⁿ. */
CM.register("regex", root => {
  const { h, ui } = CM;
  const PRESETS = ["(a|b)*abb", "a*b*", "(ab)*", "(a|b)*a(a|b)", "b*(ab*ab*)*", "(a|ε)b*"];
  const S = { mode: 0, re: PRESETS[0], test: "babb", p: 4, x: 1, y: 2, i: 2 };
  const ALL = [""];
  for (let n = 1; n <= 4; n++) for (let k = 0; k < 2 ** n; k++) ALL.push(k.toString(2).padStart(n, "0").replace(/0/g, "a").replace(/1/g, "b"));

  // Thompson's construction: parse the regex into an NFA with ε-moves, then simulate it with sets of states.
  // Linear time on any input, so no pattern can hang the page.
  function compile(src) {
    const t = src.replace(/\s+/g, "");
    if (!/^[ab|*+?()ε]*$/.test(t)) return { err: "Use only a, b, ε, |, *, +, ?, ( and )." };
    const edges = []; let n = 0, i = 0;
    const st = () => n++, edge = (a, sym, b) => edges.push([a, sym, b]);
    const atomic = sym => { const a = st(), b = st(); edge(a, sym, b); return [a, b]; };
    function union() {
      let f = concat();
      while (t[i] === "|") { i++; const g = concat(), a = st(), b = st(); edge(a, null, f[0]); edge(a, null, g[0]); edge(f[1], null, b); edge(g[1], null, b); f = [a, b]; }
      return f;
    }
    function concat() {
      let f = null;
      while (i < t.length && t[i] !== "|" && t[i] !== ")") { const g = repeat(); if (f) { edge(f[1], null, g[0]); f = [f[0], g[1]]; } else f = g; }
      return f || atomic(null);
    }
    function repeat() {
      let f = atom();
      while ("*+?".includes(t[i]) && i < t.length) {
        const op = t[i++], a = st(), b = st();
        edge(a, null, f[0]); edge(f[1], null, b);
        if (op !== "+") edge(a, null, b);
        if (op !== "?") edge(f[1], null, f[0]);
        f = [a, b];
      }
      return f;
    }
    function atom() {
      const c = t[i];
      if (c === "(") { i++; const f = union(); if (t[i] !== ")") throw new Error("Unbalanced brackets."); i++; return f; }
      if (c === "a" || c === "b") { i++; return atomic(c); }
      if (c === "ε") { i++; return atomic(null); }
      throw new Error(c ? `Unexpected "${c}": a *, + or ? needs something before it.` : "The expression ends too early.");
    }
    let frag;
    try { frag = union(); if (i < t.length) throw new Error("Unbalanced brackets."); } catch (e) { return { err: e.message }; }
    const close = set => { const out = new Set(set), stack = [...set]; while (stack.length) { const q = stack.pop(); for (const [a, sym, b] of edges) if (a === q && sym === null && !out.has(b)) { out.add(b); stack.push(b); } } return out; };
    const test = w => { let cur = close([frag[0]]); for (const c of w) { const nxt = new Set(); for (const [a, sym, b] of edges) if (sym === c && cur.has(a)) nxt.add(b); cur = close(nxt); } return cur.has(frag[1]); };
    return { rx: { test }, states: n };
  }

  const stageEl = h("div", { class: "viz-stage rx-stage" });
  const reIn = h("input", { type: "text", class: "fa-input", value: S.re, spellcheck: "false", "aria-label": "regular expression",
    oninput: () => { S.re = reIn.value.slice(0, 40); sync(); } });
  const testIn = h("input", { type: "text", class: "fa-input", value: S.test, spellcheck: "false", "aria-label": "test string",
    oninput: () => { S.test = testIn.value.replace(/[^ab]/g, "").slice(0, 40); sync(); } });
  const preChips = ui.chips(PRESETS.map(p => ({ label: p })), i => { S.re = PRESETS[i]; reIn.value = S.re; sync(); });
  const pS = ui.slider({ label: "p", min: 2, max: 7, step: 1, value: S.p, format: v => String(v), onInput: v => { S.p = v; fix(); sync(); } });
  const xS = ui.slider({ label: "|x|", min: 0, max: 6, step: 1, value: S.x, format: v => String(v), onInput: v => { S.x = v; fix(); sync(); } });
  const yS = ui.slider({ label: "|y|", min: 1, max: 7, step: 1, value: S.y, format: v => String(v), onInput: v => { S.y = v; fix(); sync(); } });
  const iS = ui.slider({ label: "i", min: 0, max: 4, step: 1, value: S.i, format: v => String(v), onInput: v => { S.i = v; sync(); } });
  const testerPanel = h("div", {}, ...ui.section("Regular expression", reIn, preChips.el), ...ui.section("Test a string", testIn));
  const gamePanel = h("div", {}, ...ui.section("Adversary: pumping length", pS.el), ...ui.section("Adversary: split s = xyz", xS.el, yS.el),
    ...ui.section("You: pump", iS.el));
  const modes = ui.chips([{ label: "Regex tester" }, { label: "Pumping game" }], i => { S.mode = i; sync(); });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), testerPanel, gamePanel, readout)));

  // keep the adversary's split legal: |xy| ≤ p and |y| ≥ 1
  function fix() {
    S.x = Math.min(S.x, S.p - 1); S.y = Math.max(1, Math.min(S.y, S.p - S.x));
    xS.set(S.x); yS.set(S.y);
  }

  function tester() {
    const { rx, err, states } = compile(S.re);
    if (err) {
      stageEl.replaceChildren(h("div", { class: "rx-err" }, err));
      readout.innerHTML = ""; return;
    }
    const byLen = [0, 1, 2, 3, 4].map(n => ALL.filter(s => s.length === n));
    const count = ALL.filter(s => rx.test(s)).length;
    stageEl.replaceChildren(h("div", { class: "rx-title" }, "Every string over {a, b} up to length 4 (filled = matches)"),
      ...byLen.map((row, n) => h("div", { class: "rx-row" }, h("span", { class: "rx-len" }, `length ${n}`),
        ...row.map(s => h("span", { class: "rx-s" + (rx.test(s) ? " on" : "") }, s || "ε")))));
    const ok = rx.test(S.test);
    readout.innerHTML = `<div><span class="k">matches up to length 4</span> ${count} of ${ALL.length}</div>` +
      `<div><span class="k">"${S.test || "ε"}"</span> ${ok ? "✓ matches" : "✗ doesn't match"}</div>` +
      `<div><span class="k">Thompson NFA</span> ${states} states</div>` +
      `<div class="k">Precedence: * binds tightest, then concatenation, then |. ε is the empty string.</div>`;
  }

  const sup = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  function game() {
    const p = S.p, s = "a".repeat(p) + "b".repeat(p), x = s.slice(0, S.x), y = s.slice(S.x, S.x + S.y), z = s.slice(S.x + S.y);
    const pumped = x + y.repeat(S.i) + z, na = [...pumped].filter(c => c === "a").length, nb = pumped.length - na;
    const inL = /^a*b*$/.test(pumped) && na === nb;
    const cell = (str, cls) => [...str].map(c => h("span", { class: `rx-c ${cls}` }, c));
    stageEl.replaceChildren(
      h("div", { class: "rx-title" }, `L = { aⁿbⁿ : n ≥ 0 }.  You choose s = a${sup(p)}b${sup(p)}, which is in L and has length ≥ p.`),
      h("div", { class: "rx-line" }, h("span", { class: "rx-lab" }, "s ="), ...cell(x, "x"), ...cell(y, "y"), ...cell(z, "z")),
      h("div", { class: "rx-key" }, h("span", { class: "rx-c x" }, "x"), " ", h("span", { class: "rx-c y" }, "y"), " ", h("span", { class: "rx-c z" }, "z"),
        `   |xy| = ${S.x + S.y} ≤ p = ${p},  |y| = ${S.y} ≥ 1`),
      h("div", { class: "rx-line" }, h("span", { class: "rx-lab" }, `xy${S.i === 1 ? "" : sup(S.i)}z =`), ...cell(x, "x"),
        ...Array.from({ length: S.i }, () => cell(y, "y")).flat(), ...cell(z, "z")),
      h("div", { class: "rx-verdict " + (inL ? "no" : "yes") }, inL ? "Still in L: this i doesn't break it. Try another i." : `Not in L (${na} a's, ${nb} b's). This split fails, and so does every legal split, so L is not regular.`));
    readout.innerHTML = `<div class="k">Because |xy| ≤ p and s starts with p a's, y is all a's for EVERY legal split. Pumping changes the a's but not the b's, so any i ≠ 1 wins.</div>`;
  }

  function sync() {
    testerPanel.style.display = S.mode === 0 ? "" : "none"; gamePanel.style.display = S.mode === 1 ? "" : "none";
    S.mode === 0 ? tester() : game();
  }
  sync();
});
