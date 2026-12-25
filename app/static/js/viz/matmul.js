/* Matrix algebra: row-times-column. Hover a cell of AB to light up its row of A and column of B;
   step through the product; compare with BA. Entries are editable. */
CM.register("matmul", root => {
  const { h, tex, ui } = CM;
  const SHAPES = [[2, 2, 2], [2, 3, 2], [3, 2, 3], [1, 3, 1], [3, 1, 3]];
  const rnd = () => Math.floor(Math.random() * 9) - 4;
  const make = (r, c, f = rnd) => Array.from({ length: r }, () => Array.from({ length: c }, f));
  const S = { shape: 0, A: [[1, 2], [3, 4]], B: [[0, 1], [5, -2]], hi: [0, 0], step: -1, ba: false, timer: 0 };
  const mul = (X, Y) => X.map(row => Y[0].map((_, j) => row.reduce((s, v, k) => s + v * Y[k][j], 0)));

  const grid = h("div", { class: "mm-grid" });
  const sum = h("div", { class: "mm-sum" });
  const baBox = h("div", { class: "mm-ba" });
  const stageEl = h("div", { class: "viz-stage mm-stage" }, grid, sum, baBox, h("div", { class: "viz-hint" }, "Hover a cell of AB, or click an entry of A or B to edit it"));
  const shapes = ui.chips(SHAPES.map(([m, n, p]) => ({ label: `${m}×${n} · ${n}×${p}` })), i => {
    S.shape = i; const [m, n, p] = SHAPES[i]; S.A = make(m, n); S.B = make(n, p); S.hi = [0, 0]; stop(); build();
  });
  const stepBtn = h("button", { class: "btn small", type: "button", onclick: () => { if (S.timer) return stop(); S.step = -1; tick(); S.timer = setInterval(tick, 900); stepBtn.textContent = "Stop"; } }, "Step through");
  const newBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { const [m, n, p] = SHAPES[S.shape]; S.A = make(m, n); S.B = make(n, p); stop(); build(); } }, "New numbers");
  const shapeNote = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Sizes", shapes.el), ...ui.section("Animate", h("div", { style: "display:flex;gap:.5rem" }, stepBtn, newBtn)),
    ...ui.section("Order", ui.toggle("Compare BA", false, v => { S.ba = v; build(); })), shapeNote)));

  function stop() { clearInterval(S.timer); S.timer = 0; S.step = -1; stepBtn.textContent = "Step through"; build(); }
  function tick() {
    const m = S.A.length, p = S.B[0].length;
    S.step++;
    if (S.step >= m * p) { clearInterval(S.timer); S.timer = 0; stepBtn.textContent = "Step through"; S.step = m * p; build(); return; }
    S.hi = [Math.floor(S.step / p), S.step % p]; build();
  }

  function matrix(M, name, cls, opts = {}) {
    const t = h("table", { class: "mm-mat " + cls, "aria-label": name });
    M.forEach((row, i) => t.append(h("tr", {}, ...row.map((v, j) => {
      const td = h("td", { "data-i": i, "data-j": j });
      if (opts.editable) {
        const inp = h("input", { type: "number", value: v, step: 1, "aria-label": `${name} row ${i + 1} column ${j + 1}` });
        inp.addEventListener("change", () => { const x = parseInt(inp.value, 10); M[i][j] = Number.isFinite(x) ? Math.max(-99, Math.min(99, x)) : 0; build(); });
        td.append(inp);
      } else if (opts.hidden && opts.hidden(i, j)) td.textContent = "·";
      else td.textContent = String(v).replace("-", "−");
      if (opts.hover) td.addEventListener("mouseenter", () => { if (!S.timer) { S.hi = [i, j]; paint(); } });
      return td;
    }))));
    return h("div", { class: "mm-block" }, h("div", { class: "mm-name" }, name, h("span", {}, ` ${M.length}×${M[0].length}`)), t);
  }
  let parts = null;
  function build() {
    const C = mul(S.A, S.B), m = S.A.length, p = S.B[0].length;
    const hidden = S.timer || (S.step >= 0 && S.step < m * p) ? (i, j) => i * p + j > S.step : null;
    grid.innerHTML = "";
    parts = { A: matrix(S.A, "A", "mm-a", { editable: true }), B: matrix(S.B, "B", "mm-b", { editable: true }), C: matrix(C, "AB", "mm-c", { hover: true, hidden }) };
    grid.append(parts.A, h("div", { class: "mm-op" }, "×"), parts.B, h("div", { class: "mm-op" }, "="), parts.C);
    const [mm, n, pp] = [S.A.length, S.A[0].length, S.B[0].length];
    shapeNote.innerHTML = `<div>(${mm}×${n})(${n}×${pp}) → ${mm}×${pp}</div><div class="k">inner sizes must match: ${n} = ${n}</div>`
      + `<div class="k">BA: (${n}×${pp})(${mm}×${n}) ${pp === mm ? `→ ${n}×${n}` : "is not defined"}</div>`;
    baBox.innerHTML = "";
    if (S.ba) {
      if (pp !== mm) baBox.append(h("div", { class: "mm-note" }, `BA is not defined: B has ${pp} column${pp > 1 ? "s" : ""} but A has ${mm} row${mm > 1 ? "s" : ""}.`));
      else {
        const D = mul(S.B, S.A), same = D.length === C.length && D[0].length === C[0].length && D.every((r, i) => r.every((v, j) => v === C[i][j]));
        baBox.append(h("div", { class: "mm-block" }, h("div", { class: "mm-name" }, "BA", h("span", {}, ` ${D.length}×${D[0].length}`)), matrix(D, "", "mm-d").querySelector("table")),
          h("div", { class: "mm-note" }, same ? "This time AB = BA: these two happen to commute." : D.length !== C.length ? "AB and BA aren't even the same size." : "AB ≠ BA: order matters."));
      }
    }
    paint();
  }
  function paint() {
    const [i, j] = S.hi, n = S.A[0].length;
    for (const td of grid.querySelectorAll("td")) td.classList.remove("on");
    parts.A.querySelectorAll(`td[data-i="${i}"]`).forEach(td => td.classList.add("on"));
    parts.B.querySelectorAll(`td[data-j="${j}"]`).forEach(td => td.classList.add("on"));
    const cell = parts.C.querySelector(`td[data-i="${i}"][data-j="${j}"]`); if (cell) cell.classList.add("on");
    const terms = Array.from({ length: n }, (_, k) => `${S.A[i][k]}\\cdot${S.B[k][j] < 0 ? `(${S.B[k][j]})` : S.B[k][j]}`);
    const val = S.A[i].reduce((s, v, k) => s + v * S.B[k][j], 0);
    tex(sum, `(AB)_{${i + 1}${j + 1}} = \\text{row } ${i + 1} \\cdot \\text{column } ${j + 1} = ${terms.join(" + ")} = ${val}`, true);
  }
  build();
});
