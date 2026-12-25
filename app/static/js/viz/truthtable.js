/* Propositional logic: type a formula, get its truth table; compare two formulas for equivalence. */
CM.register("truthtable", root => {
  const { h, ui } = CM;

  // ---------- tokenizer + recursive-descent parser ----------
  // precedence (low→high): ↔, →, ∨/⊕, ∧, ¬
  const TOK = [
    [/^(<->|<=>|↔|iff\b)/, "iff"], [/^(->|=>|→|implies\b)/, "imp"], [/^(\|\||\||∨|or\b|\+|v(?![a-z]))/, "or"],
    [/^(xor\b|⊕|\^)/, "xor"], [/^(&&|&|∧|and\b|\*)/, "and"], [/^(!|~|¬|not\b)/, "not"],
    [/^\(/, "("], [/^\)/, ")"], [/^(T|1|true\b)/, "T"], [/^(F|0|false\b)/, "F"], [/^[pqrs]/, "var"],
  ];
  function lex(src) {
    const out = []; let s = src.trim();
    while (s.length) {
      s = s.replace(/^\s+/, ""); if (!s.length) break;
      const m = TOK.find(([re]) => re.test(s));
      if (!m) throw new Error(`Unexpected “${s[0]}”`);
      const t = s.match(m[0])[0]; out.push({ k: m[1], v: t }); s = s.slice(t.length);
    }
    return out;
  }
  function parse(src) {
    const t = lex(src); let i = 0;
    const peek = () => t[i]?.k, eat = k => { if (t[i]?.k !== k) throw new Error(`Expected ${k === ")" ? "“)”" : k}`); return t[i++]; };
    const iff = () => { let a = imp(); while (peek() === "iff") { i++; a = { op: "iff", a, b: imp() }; } return a; };
    const imp = () => { const a = or(); if (peek() === "imp") { i++; return { op: "imp", a, b: imp() }; } return a; }; // right-assoc
    const or = () => { let a = and(); while (peek() === "or" || peek() === "xor") { const op = t[i++].k; a = { op, a, b: and() }; } return a; };
    const and = () => { let a = not(); while (peek() === "and") { i++; a = { op: "and", a, b: not() }; } return a; };
    const not = () => {
      if (peek() === "not") { i++; return { op: "not", a: not() }; }
      if (peek() === "(") { i++; const e = iff(); eat(")"); return e; }
      if (peek() === "var") return { op: "var", v: t[i++].v };
      if (peek() === "T" || peek() === "F") return { op: "const", v: t[i++].k === "T" };
      throw new Error(i < t.length ? `Unexpected “${t[i].v}”` : "Formula ends too soon");
    };
    if (!t.length) throw new Error("Type a formula");
    const e = iff(); if (i < t.length) throw new Error(`Unexpected “${t[i].v}”`); return e;
  }
  const SYM = { and: "∧", or: "∨", xor: "⊕", imp: "→", iff: "↔" };
  const show = (e, top = true) => e.op === "var" ? e.v : e.op === "const" ? (e.v ? "T" : "F") : e.op === "not" ? "¬" + show(e.a, false)
    : `${top ? "" : "("}${show(e.a, false)} ${SYM[e.op]} ${show(e.b, false)}${top ? "" : ")"}`;
  const ev = (e, env) => {
    switch (e.op) {
      case "var": return env[e.v]; case "const": return e.v; case "not": return !ev(e.a, env);
      case "and": return ev(e.a, env) && ev(e.b, env); case "or": return ev(e.a, env) || ev(e.b, env);
      case "xor": return ev(e.a, env) !== ev(e.b, env); case "imp": return !ev(e.a, env) || ev(e.b, env);
      case "iff": return ev(e.a, env) === ev(e.b, env);
    }
  };
  const vars = (e, s = new Set()) => { if (e.op === "var") s.add(e.v); if (e.a) vars(e.a, s); if (e.b) vars(e.b, s); return s; };
  const subs = (e, out = []) => { if (e.op !== "var" && e.op !== "const") { if (e.a) subs(e.a, out); if (e.b) subs(e.b, out); if (!out.some(x => show(x) === show(e))) out.push(e); } return out; };

  // ---------- UI ----------
  const PRESETS = [
    ["p → q", ""], ["¬(p ∧ q)", "¬p ∨ ¬q"], ["p → q", "¬q → ¬p"], ["p → q", "q → p"],
    ["p ∨ ¬p", ""], ["(p → q) ∧ (q → r) → (p → r)", ""], ["p ⊕ q", "(p ∨ q) ∧ ¬(p ∧ q)"], ["p ∧ (q ∨ r)", "(p ∧ q) ∨ (p ∧ r)"],
  ];
  const stageEl = h("div", { class: "viz-stage", style: "overflow:auto;padding:1.25rem;display:flex;align-items:flex-start;justify-content:center" });
  const inA = h("input", { type: "text", value: PRESETS[0][0], spellcheck: "false", "aria-label": "Formula A", style: "width:100%;font-family:var(--mono);font-size:1rem;padding:.45rem .6rem" });
  const inB = h("input", { type: "text", value: "", spellcheck: "false", placeholder: "optional: compare with…", "aria-label": "Formula B", style: "width:100%;font-family:var(--mono);font-size:1rem;padding:.45rem .6rem" });
  const showSteps = h("input", { type: "checkbox" }); showSteps.checked = true;
  const insert = sym => () => { const el = document.activeElement === inB ? inB : inA; const p = el.selectionStart ?? el.value.length; el.value = el.value.slice(0, p) + sym + el.value.slice(el.selectionEnd ?? p); el.focus(); el.selectionStart = el.selectionEnd = p + sym.length; sync(); };
  let lastFocus = inA; [inA, inB].forEach(el => el.addEventListener("focus", () => lastFocus = el));
  const keys = h("div", { class: "chips" }, ...["¬", "∧", "∨", "→", "↔", "⊕", "(", ")", "p", "q", "r"].map(s => h("button", { class: "chip", type: "button", onmousedown: e => e.preventDefault(), onclick: () => { lastFocus.focus(); insert(s)(); } }, s)));
  const presetChips = ui.chips(PRESETS.map(([a, b]) => ({ label: b ? `${a} ≡? ${b}` : a })), i => { inA.value = PRESETS[i][0]; inB.value = PRESETS[i][1]; sync(); });
  const verdict = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.98rem;line-height:1.5" });
  [inA, inB].forEach(el => el.addEventListener("input", () => sync()));
  showSteps.addEventListener("change", () => sync());
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Formula A", inA), ...ui.section("Formula B", inB),
    ...ui.section("Insert", keys, h("div", { class: "k", style: "font-size:.8rem;margin-top:.3rem" }, "Or type: ! & | -> <-> xor")),
    ...ui.section("Examples", presetChips.el),
    ...ui.section("Show", h("label", { class: "toggle" }, showSteps, "Intermediate columns")),
    verdict)));

  function sync() {
    let A, B = null;
    try { A = parse(inA.value); inA.style.borderColor = ""; } catch (err) { inA.style.borderColor = "var(--v-red)"; verdict.innerHTML = `<div style="color:var(--v-red)">A: ${err.message}</div>`; return; }
    if (inB.value.trim()) {
      try { B = parse(inB.value); inB.style.borderColor = ""; } catch (err) { inB.style.borderColor = "var(--v-red)"; verdict.innerHTML = `<div style="color:var(--v-red)">B: ${err.message}</div>`; return; }
    }
    const vs = [...new Set([...vars(A), ...(B ? vars(B) : [])])].sort();
    const cols = showSteps.checked ? subs(A).slice(0, -1) : [];
    const colsB = B && showSteps.checked ? subs(B).slice(0, -1).filter(e => !cols.some(c => show(c) === show(e))) : [];
    const n = vs.length, rows = [];
    for (let m = 0; m < 1 << n; m++) {
      const env = {}; vs.forEach((v, j) => env[v] = !((m >> (n - 1 - j)) & 1)); // TT.., FF.. order
      rows.push({ env, a: ev(A, env), b: B ? ev(B, env) : null });
    }
    const cell = (v, strong) => `<td class="${v ? "tt-t" : "tt-f"}${strong ? " tt-main" : ""}">${v ? "T" : "F"}</td>`;
    const head = [...vs.map(v => `<th>${v}</th>`), ...cols.map(c => `<th class="tt-sub">${show(c)}</th>`), `<th class="tt-main">${show(A)}</th>`,
      ...(B ? [...colsB.map(c => `<th class="tt-sub">${show(c)}</th>`), `<th class="tt-main">${show(B)}</th>`] : [])].join("");
    const body = rows.map(r => `<tr class="${B && r.a !== r.b ? "tt-diff" : ""}">${vs.map(v => cell(r.env[v])).join("")}${cols.map(c => cell(ev(c, r.env))).join("")}${cell(r.a, true)}${B ? colsB.map(c => cell(ev(c, r.env))).join("") + cell(r.b, true) : ""}</tr>`).join("");
    stageEl.innerHTML = `<table class="truth-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
    const tCount = rows.filter(r => r.a).length;
    let msg = tCount === rows.length ? "<b>A is a tautology</b>: true in every row." : tCount === 0 ? "<b>A is a contradiction</b>: false in every row." : `<b>A is contingent</b>: true in ${tCount} of ${rows.length} rows.`;
    if (B) {
      const diff = rows.filter(r => r.a !== r.b).length;
      msg += diff === 0 ? `<div style="margin-top:.4rem;color:var(--v-green)"><b>A ≡ B</b>: the final columns match in every row, so they are logically equivalent.</div>`
        : `<div style="margin-top:.4rem;color:var(--v-red)"><b>Not equivalent</b>: they differ in ${diff} row${diff > 1 ? "s" : ""} (highlighted).</div>`;
    }
    verdict.innerHTML = msg;
  }
  sync();
});
