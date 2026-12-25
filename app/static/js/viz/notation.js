/* Reading maths notation: a translator. Each formula is split into parts; click a part to see how it
   reads in English and what it does in Python. */
CM.register("notation", root => {
  const { h, ui } = CM;
  // tex: the whole formula, with clickable parts marked \htmlClass{nt-pN}{…}; parts[N] = [reading, Python]
  const P = (i, t) => `\\htmlClass{nt-p${i}}{${t}}`;
  const F = [
    { name: "Sum", code: "sum(k**2 for k in range(1, n + 1))",
      tex: `\\displaystyle\\mathop{${P(0, "\\sum")}}\\limits_{${P(1, "k=1")}}^{${P(2, "n")}} ${P(3, "k^2")}`, parts: [
      ["“the sum of…”: add up every term", "sum( … )"],
      ["start the loop variable k at 1", "for k in range(1, …"],
      ["stop at k = n, inclusive", "… n + 1)  # range stops one early"],
      ["the term added on each pass", "k**2"]] },
    { name: "Product", code: "math.prod(range(1, n + 1))  # = math.factorial(n)",
      tex: `\\displaystyle\\mathop{${P(0, "\\prod")}}\\limits_{${P(1, "i=1")}}^{${P(2, "n")}} ${P(3, "i")} ${P(4, "= n!")}`, parts: [
      ["“the product of…”: multiply instead of add", "math.prod( … )"],
      ["start i at 1", "for i in range(1, …"],
      ["stop at i = n, inclusive", "… n + 1)"],
      ["the factor on each pass", "i"],
      ["“n factorial”, with 0! = 1 (the empty product)", "math.factorial(n)"]] },
    { name: "Set-builder", code: "{x for x in range(-3, 4) if x**2 < 10}",
      tex: `${P(0, "\\{")}\\, ${P(1, "x \\in \\mathbb Z")} ${P(2, ":")} ${P(3, "x^2 < 10")} \\,${P(4, "\\}")}`, parts: [
      ["“the set of…”", "{ … }"],
      ["x ranging over the integers", "for x in integers"],
      ["“such that”", "if"],
      ["the condition each x must pass", "x**2 < 10"],
      ["end of the set: here {−3, …, 3}", "}"]] },
    { name: "Floor and mod", code: "n // 2, n % 2",
      tex: `${P(0, "\\lfloor n/2 \\rfloor")} \\text{ and } ${P(1, "n \\bmod 2")} \\qquad ${P(2, "n = 2\\lfloor n/2\\rfloor + (n \\bmod 2)")}`, parts: [
      ["“floor of n over 2”: round down", "n // 2"],
      ["the remainder on dividing by 2", "n % 2"],
      ["quotient and remainder rebuild n", "n == 2*(n//2) + n%2"]] },
    { name: "Quantifiers", code: "all(any(y > x for y in B) for x in A)",
      tex: `${P(0, "\\forall x \\in A")},\\ ${P(1, "\\exists y \\in B")} ${P(2, ":\\ y > x")}`, parts: [
      ["“for every x in A”", "all( … for x in A)"],
      ["“there is some y in B”", "any( … for y in B)"],
      ["“such that y > x”", "y > x"]] },
    { name: "Function", code: "def f(x: float) -> float:\n    return x**2",
      tex: `${P(0, "f")} ${P(1, ": \\mathbb R \\to \\mathbb R")},\\quad ${P(2, "x \\mapsto")} ${P(3, "x^2")}`, parts: [
      ["the function's name", "def f"],
      ["“from the reals to the reals”: input type and output type", "(x: float) -> float"],
      ["“x maps to…”: the rule", "return"],
      ["the output", "x**2"]] },
    { name: "Implication", code: "(not p) or q",
      tex: `${P(0, "p")} ${P(1, "\\Rightarrow")} ${P(2, "q")}`, parts: [
      ["the hypothesis, or condition", "p"],
      ["“implies”: false only when p is true and q is false", "(not p) or …"],
      ["the conclusion", "q"]] },
    { name: "Divides", code: "b % a == 0",
      tex: `${P(0, "a \\mid b")} \\ ${P(1, "\\iff")} \\ ${P(2, "b = ak \\text{ for some } k \\in \\mathbb Z")}`, parts: [
      ["“a divides b”: a statement, true or false", "b % a == 0"],
      ["“if and only if”: both directions", "=="],
      ["b is a whole multiple of a", "b == a * (b // a)"]] },
  ];
  const S = { f: 0, p: 0 };
  const formula = h("div", { class: "nt-formula" });
  const read = h("div", { class: "nt-read" });
  const code = h("pre", { class: "nt-code" });
  const whole = h("pre", { class: "nt-code nt-whole" });
  const pick = ui.chips(F.map(f => ({ label: f.name })), i => { S.f = i; S.p = 0; sync(); });
  const stageEl = h("div", { class: "viz-stage nt-stage" }, formula,
    h("div", { class: "nt-box" }, h("div", { class: "nt-label" }, "Reads as"), read, h("div", { class: "nt-label" }, "In Python"), code),
    h("div", { class: "viz-hint" }, "Click any part of the formula"));
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Formula", pick.el), ...ui.section("All together", whole))));

  function sync() {
    const f = F[S.f];
    if (window.katex) katex.render(f.tex, formula, { displayMode: true, throwOnError: false, strict: "ignore",
      trust: c => c.command === "\\htmlClass" });
    else formula.textContent = f.name;
    f.parts.forEach((_, i) => {
      for (const el of formula.querySelectorAll(`.nt-p${i}`)) {
        el.classList.add("nt-part"); el.classList.toggle("on", i === S.p);
        el.setAttribute("role", "button"); el.tabIndex = 0;
        const go = () => { S.p = i; sync(); };
        el.onclick = go; el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
      }
    });
    const [r, py] = f.parts[S.p];
    read.textContent = r; code.textContent = py; whole.textContent = f.code;
  }
  sync();
});
