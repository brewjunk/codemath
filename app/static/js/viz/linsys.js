/* Systems of equations: two lines meeting (or not), and Gaussian elimination step by step. */
CM.register("linsys", root => {
  const { h, stage, fmt, colors, tex, plot, ui } = CM;
  const C = colors();

  // ---------- Exact fractions (BigInt-free; inputs are small) ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d), fmul = (a, b) => F(a.n * b.n, a.d * b.d), fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
  const isZ = a => a.n === 0;
  const fplain = a => a.d === 1 ? `${a.n}` : `${a.n}/${a.d}`;
  const ftex = a => a.d === 1 ? `${a.n}` : `${a.n < 0 ? "-" : ""}\\tfrac{${Math.abs(a.n)}}{${a.d}}`;

  const SYSTEMS = [
    { name: "Unique solution", m: [[1, 1, 1, 6], [0, 2, 5, -4], [2, 5, -1, 27]] },
    { name: "No solution", m: [[1, 2, -1, 3], [2, 4, -2, 5], [1, -1, 1, 2]] },
    { name: "Infinitely many", m: [[1, 2, 3, 6], [2, 4, 6, 12], [1, 1, 1, 3]] },
    { name: "Needs a swap", m: [[0, 1, 2, 4], [1, 1, 1, 3], [2, 1, 3, 7]] },
  ];
  const LINES = [
    { name: "One point", e: [[1, 1, 4], [1, -1, 0]] },
    { name: "Parallel", e: [[1, -2, -2], [1, -2, 2]] },
    { name: "Same line", e: [[1, 2, 4], [2, 4, 8]] },
  ];
  const S = { mode: 0, sys: 0, step: 0, lines: LINES[0].e.map(r => r.slice()) };

  /** Run Gauss–Jordan elimination, recording each matrix and the operation that produced it. */
  function eliminate(rows) {
    let M = rows.map(r => r.map(v => F(v)));
    const steps = [{ M: M.map(r => r.slice()), op: "Start with the augmented matrix [A | b].", piv: null }];
    const nr = M.length, nc = M[0].length - 1;
    let r = 0;
    for (let c = 0; c < nc && r < nr; c++) {
      let p = r; while (p < nr && isZ(M[p][c])) p++;
      if (p === nr) continue;
      if (p !== r) { [M[p], M[r]] = [M[r], M[p]]; steps.push({ M: M.map(x => x.slice()), op: `Swap R${r + 1} ↔ R${p + 1} to get a non-zero pivot.`, piv: [r, c] }); }
      const pv = M[r][c];
      if (!(pv.n === 1 && pv.d === 1)) { M[r] = M[r].map(v => fdiv(v, pv)); steps.push({ M: M.map(x => x.slice()), op: `R${r + 1} ← R${r + 1} ÷ (${fplain(pv)}) to make the pivot 1.`, piv: [r, c], tex: true }); }
      for (let i = 0; i < nr; i++) {
        if (i === r || isZ(M[i][c])) continue;
        const f = M[i][c];
        M[i] = M[i].map((v, j) => fsub(v, fmul(f, M[r][j])));
        steps.push({ M: M.map(x => x.slice()), op: `R${i + 1} ← R${i + 1} − (${fplain(f)})·R${r + 1} to clear column ${c + 1}.`, piv: [r, c], tex: true });
      }
      r++;
    }
    // Verdict
    const bad = M.some(row => row.slice(0, nc).every(isZ) && !isZ(row[nc]));
    const rank = M.filter(row => row.slice(0, nc).some(v => !isZ(v))).length;
    const verdict = bad ? "A row reads 0 = (non-zero): the system is inconsistent, so there is no solution."
      : rank < nc ? `Rank ${rank} < ${nc} unknowns: ${nc - rank} free variable${nc - rank > 1 ? "s" : ""}, so infinitely many solutions.`
      : `Reduced row echelon form: x = ${fplain(M[0][nc])}, y = ${fplain(M[1][nc])}, z = ${fplain(M[2][nc])}.`;
    steps.push({ M: M.map(x => x.slice()), op: verdict, piv: null, final: true });
    return steps;
  }

  // ---------- UI ----------
  const stageEl = h("div", { class: "viz-stage wide" });
  const tableBox = h("div", { style: "position:absolute;inset:0;padding:1.5rem;display:grid;gap:1.1rem;align-content:center;justify-items:center;text-align:center;background:var(--paper);overflow:auto" });
  stageEl.append(tableBox);
  const modeChips = ui.chips([{ label: "Two lines" }, { label: "Row reduction" }], i => { S.mode = i; sync(); });
  // Two-lines controls: coefficient inputs
  const cells = [0, 1].map(r => [0, 1, 2].map(c => {
    const inp = h("input", { type: "number", step: "1", value: S.lines[r][c], style: "width:3.4rem;text-align:center;font-family:var(--mono)" });
    inp.addEventListener("input", () => { const v = parseFloat(inp.value); if (!isNaN(v)) { S.lines[r][c] = v; sync(); } });
    return inp;
  }));
  const eqRow = r => h("div", { style: "display:flex;gap:.35rem;align-items:center;font-style:italic" }, cells[r][0], "x +", cells[r][1], "y =", cells[r][2]);
  const lineChips = ui.chips(LINES.map(l => ({ label: l.name })), i => { S.lines = LINES[i].e.map(r => r.slice()); cells.forEach((row, r) => row.forEach((c, k) => c.value = S.lines[r][k])); sync(); });
  const linesBox = h("div", { style: "display:grid;gap:.6rem" }, eqRow(0), eqRow(1), lineChips.el);
  // Row-reduction controls
  const sysChips = ui.chips(SYSTEMS.map(s => ({ label: s.name })), i => { S.sys = i; S.step = 0; sync(); });
  const prev = h("button", { class: "btn small", type: "button", onclick: () => { S.step = Math.max(0, S.step - 1); sync(); } }, "← Back");
  const next = h("button", { class: "btn small primary", type: "button", onclick: () => { S.step++; sync(); } }, "Next step →");
  const all = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.step = 999; sync(); } }, "Jump to end");
  const rrBox = h("div", { style: "display:grid;gap:.6rem" }, sysChips.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, prev, next, all));
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.5" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Equations", linesBox), ...ui.section("System", rrBox), readout)));

  function lineInfo() {
    const [[a1, b1, c1], [a2, b2, c2]] = S.lines, det = a1 * b2 - a2 * b1;
    if (Math.abs(det) > 1e-12) return { kind: "one", x: (c1 * b2 - c2 * b1) / det, y: (a1 * c2 - a2 * c1) / det };
    const same = Math.abs(a1 * c2 - a2 * c1) < 1e-12 && Math.abs(b1 * c2 - b2 * c1) < 1e-12;
    return { kind: same ? "same" : "none" };
  }
  function drawLines(ctx, w, hgt) {
    const P = plot(ctx, w, hgt, { xr: [-6, 6], yr: [-6 * hgt / w, 6 * hgt / w] });
    P.grid();
    S.lines.forEach(([a, b, c], i) => {
      const col = i ? C.red : C.blue, wd = i ? 2.4 : 4.2;
      if (Math.abs(b) > 1e-12) P.curve(x => (c - a * x) / b, col, wd, i ? [8, 5] : []);
      else if (Math.abs(a) > 1e-12) P.line(c / a, -50, c / a, 50, col, wd, i ? [8, 5] : []);
    });
    const info = lineInfo();
    if (info.kind === "one") { P.dot(info.x, info.y, C.ink, 6, true); P.text(`(${fmt(info.x)}, ${fmt(info.y)})`, info.x, info.y, C.ink, { dx: 10, dy: -10 }); }
  }
  const st = stage(stageEl, drawLines);

  function renderTable(step) {
    const n = step.M[0].length;
    const rows = step.M.map((row, i) => row.map((v, j) => {
      const on = step.piv && step.piv[0] === i && step.piv[1] === j;
      return `${on ? "\\boxed{" : ""}${ftex(v)}${on ? "}" : ""}`;
    }).join(" & ")).join(" \\\\ ");
    return `\\left[\\begin{array}{${"r".repeat(n - 1)}|r} ${rows} \\end{array}\\right]`;
  }

  function sync() {
    tableBox.hidden = S.mode !== 1;
    linesBox.previousElementSibling.hidden = linesBox.hidden = S.mode !== 0;
    rrBox.previousElementSibling.hidden = rrBox.hidden = S.mode !== 1;
    if (S.mode === 0) {
      const info = lineInfo();
      readout.innerHTML = info.kind === "one" ? `The lines cross once: the unique solution is <b>x = ${fmt(info.x, 3)}, y = ${fmt(info.y, 3)}</b>. det = ${fmt(S.lines[0][0] * S.lines[1][1] - S.lines[1][0] * S.lines[0][1], 3)} ≠ 0.`
        : info.kind === "none" ? "Same slope, different intercepts: the lines are parallel and never meet. <b>No solution</b> (det = 0)."
        : "Both equations describe the same line: every point on it works. <b>Infinitely many solutions</b> (det = 0).";
      st.redraw();
    } else {
      const steps = eliminate(SYSTEMS[S.sys].m);
      S.step = Math.min(S.step, steps.length - 1);
      const step = steps[S.step];
      const sysTex = SYSTEMS[S.sys].m.map(([a, b, c, d]) => {
        const t = (k, v, first) => k === 0 ? "" : `${k < 0 ? "-" : first ? "" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}${v}`;
        return `${t(a, "x", true)} ${t(b, "y", !a)} ${t(c, "z", !a && !b)} &= ${d}`;
      }).join("\\\\");
      tableBox.innerHTML = "";
      const sysEl = h("div"), mEl = h("div", { style: "font-size:1.25rem" }), opEl = h("p", { style: "margin:0;font-style:italic" });
      tex(sysEl, `\\begin{aligned}${sysTex}\\end{aligned}`, true);
      tex(mEl, renderTable(step), true);
      opEl.textContent = `Step ${S.step} of ${steps.length - 1}: ${step.op}`;
      tableBox.append(sysEl, mEl, opEl);
      prev.disabled = S.step === 0; next.disabled = S.step === steps.length - 1;
      readout.innerHTML = "Allowed row operations: swap two rows, scale a row by a non-zero number, add a multiple of one row to another. None of them change the solution set.";
    }
  }
  sync();
});
