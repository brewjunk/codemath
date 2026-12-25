/* Predicate logic: evaluate quantified statements over a small world you can edit; nested quantifiers on a relation grid. */
CM.register("quantifier", root => {
  const { h, tex, ui } = CM;
  const SHAPES = ["circle", "square", "triangle"], COLS = ["red", "blue", "green"];
  const S = { mode: 0, stmt: 0, nstmt: 0,
    world: [["circle", "red", 1], ["circle", "red", 0], ["square", "blue", 1], ["triangle", "green", 0], ["square", "red", 0], ["circle", "blue", 1]],
    rel: [[1, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 1], [1, 0, 0, 0]] };
  const is = (o, p) => p === "Big" ? !!o[2] : SHAPES.includes(p.toLowerCase()) ? o[0] === p.toLowerCase() : o[1] === p.toLowerCase();
  const STMTS = [
    { tex: "\\forall x\\; (\\text{Circle}(x) \\to \\text{Red}(x))", eng: "Every circle is red.", q: "all", test: o => !is(o, "Circle") || is(o, "Red"), dom: o => is(o, "Circle") },
    { tex: "\\exists x\\; (\\text{Square}(x) \\land \\text{Big}(x))", eng: "Some square is big.", q: "some", test: o => is(o, "Square") && is(o, "Big") },
    { tex: "\\forall x\\; (\\text{Big}(x) \\lor \\text{Blue}(x))", eng: "Everything is big or blue.", q: "all", test: o => is(o, "Big") || is(o, "Blue") },
    { tex: "\\neg\\exists x\\; (\\text{Triangle}(x) \\land \\text{Red}(x))", eng: "No triangle is red.", q: "none", test: o => is(o, "Triangle") && is(o, "Red") },
    { tex: "\\exists x\\; (\\text{Circle}(x) \\land \\neg\\text{Big}(x))", eng: "Some circle is small.", q: "some", test: o => is(o, "Circle") && !is(o, "Big") },
  ];
  const NSTMTS = [
    { tex: "\\forall x\\,\\exists y\\; L(x, y)", eng: "Everyone likes someone.", f: R => R.every(row => row.some(Boolean)) },
    { tex: "\\exists y\\,\\forall x\\; L(x, y)", eng: "Someone is liked by everyone.", f: R => R[0].some((_, y) => R.every(row => row[y])) },
    { tex: "\\exists x\\,\\forall y\\; L(x, y)", eng: "Someone likes everyone.", f: R => R.some(row => row.every(Boolean)) },
    { tex: "\\forall y\\,\\exists x\\; L(x, y)", eng: "Everyone is liked by someone.", f: R => R[0].every((_, y) => R.some(row => row[y])) },
    { tex: "\\forall x\\; L(x, x)", eng: "Everyone likes themselves.", f: R => R.every((row, i) => row[i]) },
  ];
  const PEOPLE = ["Ana", "Ben", "Cai", "Dee"];

  const stageEl = h("div", { class: "viz-stage", style: "overflow:auto;padding:1.25rem;display:grid;gap:1rem;align-content:center;justify-items:center" });
  const modeChips = ui.chips([{ label: "One quantifier" }, { label: "Nested quantifiers" }], i => { S.mode = i; sync(); });
  const stmtChips = ui.chips(STMTS.map(s => ({ tex: s.tex })), i => { S.stmt = i; sync(); });
  const nChips = ui.chips(NSTMTS.map(s => ({ tex: s.tex })), i => { S.nstmt = i; sync(); });
  const negT = ui.toggle("Show the negation", false, v => { S.neg = v; sync(); });
  const formula = h("div", { style: "font-size:1rem;line-height:1.9" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Statement", stmtChips.el), ...ui.section("Statement ", nChips.el),
    ...ui.section("Truth", formula, negT), readout)));

  function shapeSVG(o, mark) {
    const fill = { red: "var(--v-red)", blue: "var(--v-blue)", green: "var(--v-green)" }[o[1]], s = o[2] ? 46 : 28, c = 30;
    const body = o[0] === "circle" ? `<circle cx="${c}" cy="${c}" r="${s / 2}"/>` : o[0] === "square" ? `<rect x="${c - s / 2}" y="${c - s / 2}" width="${s}" height="${s}"/>` : `<polygon points="${c},${c - s / 2} ${c + s / 2},${c + s / 2} ${c - s / 2},${c + s / 2}"/>`;
    return `<svg viewBox="0 0 60 60" width="60" height="60" style="fill:${fill};stroke:${mark ? "var(--ink)" : "none"};stroke-width:${mark ? 3 : 0}">${body}</svg>`;
  }
  function sync() {
    stmtChips.el.hidden = stmtChips.el.previousElementSibling.hidden = S.mode !== 0;
    nChips.el.hidden = nChips.el.previousElementSibling.hidden = S.mode !== 1;
    stageEl.innerHTML = "";
    if (S.mode === 0) {
      const st = STMTS[S.stmt], hits = S.world.map(st.test);
      const truth = st.q === "all" ? hits.every(Boolean) : st.q === "some" ? hits.some(Boolean) : !hits.some(Boolean);
      // witnesses (for ∃) or counterexamples (for ∀ / ¬∃)
      const flag = S.world.map((o, i) => st.q === "all" ? !hits[i] : hits[i]);
      const grid = h("div", { class: "q-world" });
      S.world.forEach((o, i) => {
        const card = h("div", { class: `q-obj${flag[i] ? (st.q === "some" ? " witness" : " counter") : ""}` });
        card.innerHTML = shapeSVG(o, flag[i]);
        const ctr = h("div", { class: "q-ctrl" },
          h("button", { type: "button", class: "btn small ghost", title: "Change shape", onclick: () => { o[0] = SHAPES[(SHAPES.indexOf(o[0]) + 1) % 3]; sync(); } }, "shape"),
          h("button", { type: "button", class: "btn small ghost", title: "Change colour", onclick: () => { o[1] = COLS[(COLS.indexOf(o[1]) + 1) % 3]; sync(); } }, "colour"),
          h("button", { type: "button", class: "btn small ghost", title: "Toggle size", onclick: () => { o[2] = 1 - o[2]; sync(); } }, "size"));
        card.append(h("div", { class: "k", style: "font-size:.72rem" }, `x${i + 1}`), ctr); grid.append(card);
      });
      stageEl.append(h("div", { style: "font-family:var(--serif);font-style:italic" }, `“${st.eng}”`), grid);
      tex(formula, `${st.tex} \\;\\text{ is }\\; \\textbf{${truth ? "true" : "false"}}` + (S.neg ? `\\\\[4pt] \\text{negation: } ${negTex(S.stmt)}` : ""), true);
      const n = flag.filter(Boolean).length;
      readout.innerHTML = st.q === "some"
        ? `<div>${n ? `${n} witness${n > 1 ? "es" : ""} (outlined): one is enough for ∃.` : "No witness exists, so ∃ is false."}</div>`
        : `<div>${n ? `${n} counterexample${n > 1 ? "s" : ""} (outlined): one is enough to break it.` : "No counterexample, so it holds for every object."}</div>`;
      readout.innerHTML += `<div class="k">Change objects with the buttons and watch the truth value update. ${st.dom ? "Objects that aren't circles make the implication vacuously true." : ""}</div>`;
    } else {
      const st = NSTMTS[S.nstmt], truth = st.f(S.rel);
      const tbl = h("table", { class: "q-rel" });
      tbl.append(h("tr", {}, h("th", {}, "x likes y →"), ...PEOPLE.map(p => h("th", {}, p))));
      S.rel.forEach((row, i) => tbl.append(h("tr", {}, h("th", {}, PEOPLE[i]), ...row.map((v, j) => h("td", {}, h("button", { type: "button", class: `q-cell${v ? " on" : ""}`, "aria-label": `${PEOPLE[i]} likes ${PEOPLE[j]}`, onclick: () => { S.rel[i][j] ^= 1; sync(); } }, v ? "♥" : "·"))))));
      stageEl.append(h("div", { style: "font-family:var(--serif);font-style:italic" }, `“${st.eng}”`), tbl);
      tex(formula, `${st.tex} \\;\\text{ is }\\; \\textbf{${truth ? "true" : "false"}}`, true);
      readout.innerHTML = `<div class="k">Rows are x and columns are y. ∀x∃y: every <b>row</b> has a ♥. ∃y∀x: some <b>column</b> is all ♥. The order of quantifiers matters!</div>`;
    }
  }
  function negTex(i) {
    return ["\\exists x\\; (\\text{Circle}(x) \\land \\neg\\text{Red}(x))", "\\forall x\\; (\\text{Square}(x) \\to \\neg\\text{Big}(x))", "\\exists x\\; (\\neg\\text{Big}(x) \\land \\neg\\text{Blue}(x))", "\\exists x\\; (\\text{Triangle}(x) \\land \\text{Red}(x))", "\\forall x\\; (\\text{Circle}(x) \\to \\text{Big}(x))"][i];
  }
  sync();
});
