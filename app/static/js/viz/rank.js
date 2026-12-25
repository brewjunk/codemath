/* Rank & inverses: edit a matrix, reduce it to RREF, read off rank, null space and column space; or invert via [A | I]. */
CM.register("rank", root => {
  const { h, tex, ui } = CM;

  // ---------- exact fractions ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d), fmul = (a, b) => F(a.n * b.n, a.d * b.d), fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
  const isZ = a => a.n === 0, isOne = a => a.n === 1 && a.d === 1, neg = a => F(-a.n, a.d);
  const ftex = a => a.d === 1 ? `${a.n}` : `${a.n < 0 ? "-" : ""}\\tfrac{${Math.abs(a.n)}}{${a.d}}`;
  const fplain = a => a.d === 1 ? `${a.n}` : `${a.n}/${a.d}`;

  const PRESETS = [
    { name: "Rank 2 (3×3)", m: [[1, 2, 3], [2, 4, 6], [1, 0, 1]] },
    { name: "Invertible", m: [[2, 1, 1], [1, 3, 2], [1, 0, 0]] },
    { name: "Rank 1", m: [[1, 2, 3], [2, 4, 6], [3, 6, 9]] },
    { name: "Wide 3×4", m: [[1, 2, 0, 3], [2, 4, 1, 8], [1, 2, 1, 5]] },
  ];
  const S = { mode: 0, m: PRESETS[0].m.map(r => r.slice()), step: 0 };

  const modeChips = ui.chips([{ label: "Rank & null space" }, { label: "Inverse via [A | I]" }], i => { S.mode = i; S.step = 0; if (i === 1 && S.m.length !== S.m[0].length) load(1); sync(); });
  const presetChips = ui.chips(PRESETS.map(p => ({ label: p.name })), i => { load(i); sync(); });
  const grid = h("div", { class: "rank-input" });
  const stageEl = h("div", { class: "viz-stage", style: "overflow:auto;padding:1.1rem 1.25rem;display:grid;gap:.9rem;align-content:start" });
  const prev = h("button", { class: "btn small", type: "button", onclick: () => { S.step = Math.max(0, S.step - 1); sync(); } }, "← Back");
  const next = h("button", { class: "btn small primary", type: "button", onclick: () => { S.step++; sync(); } }, "Next step →");
  const all = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.step = 999; sync(); } }, "Finish");
  const stepper = h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, prev, next, all);
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Matrix A (click to edit)", presetChips.el, grid), ...ui.section("Elimination", stepper), readout)));

  function load(i) { S.m = PRESETS[i].m.map(r => r.slice()); S.step = 0; buildGrid(); }
  function buildGrid() {
    grid.innerHTML = ""; grid.style.gridTemplateColumns = `repeat(${S.m[0].length}, 3.1rem)`;
    S.m.forEach((row, i) => row.forEach((v, j) => {
      const inp = h("input", { type: "text", value: String(v), inputmode: "numeric", "aria-label": `A[${i + 1},${j + 1}]` });
      inp.addEventListener("input", () => { const n = parseInt(inp.value, 10); if (!isNaN(n) && Math.abs(n) < 100) { S.m[i][j] = n; S.step = 0; sync(false); } });
      grid.append(inp);
    }));
  }

  /** Gauss–Jordan on the given rows (fractions), recording steps. */
  function rref(rows, ncols) {
    const M = rows.map(r => r.slice()), steps = [{ M: M.map(r => r.slice()), op: "Start", piv: [] }], pivots = [];
    const nr = M.length; let r = 0;
    for (let c = 0; c < ncols && r < nr; c++) {
      let p = r; while (p < nr && isZ(M[p][c])) p++;
      if (p === nr) continue;
      if (p !== r) { [M[p], M[r]] = [M[r], M[p]]; steps.push({ M: M.map(x => x.slice()), op: `R${r + 1} ↔ R${p + 1}`, piv: [...pivots, [r, c]] }); }
      const pv = M[r][c];
      if (!isOne(pv)) { M[r] = M[r].map(v => fdiv(v, pv)); steps.push({ M: M.map(x => x.slice()), op: `R${r + 1} ← R${r + 1} ÷ ${fplain(pv)}`, piv: [...pivots, [r, c]] }); }
      const ops = [];
      for (let i = 0; i < nr; i++) { if (i === r || isZ(M[i][c])) continue; const k = M[i][c]; M[i] = M[i].map((v, j) => fsub(v, fmul(k, M[r][j]))); ops.push(`R${i + 1} ← R${i + 1} − (${fplain(k)})R${r + 1}`); }
      pivots.push([r, c]);
      if (ops.length) steps.push({ M: M.map(x => x.slice()), op: ops.join(";  "), piv: pivots.slice() });
      r++;
    }
    return { M, steps, pivots };
  }

  function matTex(M, piv, split) {
    const nc = M[0].length, isPiv = (i, j) => piv.some(([a, b]) => a === i && b === j);
    const spec = split ? "c".repeat(split) + "|" + "c".repeat(nc - split) : "c".repeat(nc);
    return `\\left[\\begin{array}{${spec}}${M.map((row, i) => row.map((v, j) => isPiv(i, j) ? `\\boxed{${ftex(v)}}` : ftex(v)).join(" & ")).join(" \\\\ ")}\\end{array}\\right]`;
  }

  function sync(rebuild = true) {
    if (rebuild && grid.childElementCount !== S.m.length * S.m[0].length) buildGrid();
    const nr = S.m.length, nc = S.m[0].length, A = S.m.map(r => r.map(v => F(v)));
    const square = nr === nc;
    const aug = S.mode === 1 ? A.map((r, i) => [...r, ...Array.from({ length: nr }, (_, j) => F(i === j ? 1 : 0))]) : A;
    const { M, steps, pivots } = rref(aug, nc);
    S.step = Math.min(S.step, steps.length - 1);
    const cur = steps[S.step];
    prev.disabled = S.step === 0; next.disabled = all.disabled = S.step === steps.length - 1;
    stageEl.innerHTML = "";
    const op = h("div", { class: "k", style: "font-family:var(--mono);font-size:.82rem" }, `Step ${S.step}/${steps.length - 1}: ${cur.op}`);
    const mat = h("div", { style: "font-size:1.35rem;overflow-x:auto" });
    tex(mat, (S.mode === 1 ? "[A \\mid I] \\to " : "A \\to ") + matTex(cur.M, cur.piv, S.mode === 1 ? nc : 0), true);
    stageEl.append(op, mat);
    const done = S.step === steps.length - 1, rank = pivots.length, pc = pivots.map(p => p[1]);
    let info = "";
    if (S.mode === 0) {
      const free = [...Array(nc).keys()].filter(j => !pc.includes(j));
      if (done) {
        const basis = free.map(fj => { const v = Array(nc).fill(F(0)); v[fj] = F(1); pivots.forEach(([r, c]) => { v[c] = neg(M[r][fj]); }); return v; });
        const box = h("div", { style: "display:grid;gap:.6rem;font-size:1rem" });
        const colT = h("div"), nulT = h("div");
        tex(colT, `\\text{Col}(A) = \\text{span}\\left\\{${pc.map(j => `\\begin{pmatrix}${S.m.map(r => r[j]).join("\\\\")}\\end{pmatrix}`).join(", ")}\\right\\}`, true);
        tex(nulT, basis.length ? `\\text{Null}(A) = \\text{span}\\left\\{${basis.map(v => `\\begin{pmatrix}${v.map(ftex).join("\\\\")}\\end{pmatrix}`).join(", ")}\\right\\}` : `\\text{Null}(A) = \\{\\mathbf 0\\}`, true);
        box.append(colT, nulT); stageEl.append(box);
      }
      info = `<div><span class="k">rank</span> ${rank}  <span class="k">nullity</span> ${nc - rank}  <span class="k">columns</span> ${nc}</div>` +
        `<div class="k">Rank–nullity: ${rank} + ${nc - rank} = ${nc}. Pivot columns ${pc.map(j => j + 1).join(", ") || "none"}; free variables ${free.map(j => "x" + (j + 1)).join(", ") || "none"}.</div>` +
        (done ? `<div class="k">Column space uses the <b>original</b> pivot columns; null-space vectors come from setting one free variable to 1.</div>` : "");
    } else {
      const inv = rank === nr;
      if (done && inv) { const it = h("div", { style: "font-size:1.05rem;overflow-x:auto" }); tex(it, `A^{-1} = ${matTex(M.map(r => r.slice(nc)), [], 0)}`, true); stageEl.append(it); }
      info = !square ? `<div>Only square matrices have inverses.</div>` : done
        ? (inv ? `<div style="color:var(--v-green)">The left block became I, so A is invertible and the right block is A⁻¹.</div><div class="k">Check: A·A⁻¹ = I. det A ≠ 0 and rank = ${nr}.</div>` : `<div style="color:var(--v-red)">The left block can't reach I (rank ${rank} < ${nr}), so A is <b>singular</b>: det A = 0.</div>`)
        : `<div class="k">Row-reduce the left block to I; the same operations turn I into A⁻¹.</div>`;
    }
    readout.innerHTML = info;
  }
  buildGrid(); sync();
});
