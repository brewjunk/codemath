/* Countability: Cantor's diagonal argument on a list of binary sequences, and zig-zag enumerations of ℕ×ℕ and ℚ⁺. */
CM.register("diagonal", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const N = 8;
  const rnd = () => Array.from({ length: N + 4 }, () => Math.random() < 0.5 ? 1 : 0);
  const S = { mode: 0, rows: Array.from({ length: N }, rnd), k: 0, steps: 15, onlyReduced: true, timer: null };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Cantor's diagonal" }, { label: "Enumerate ℕ × ℕ" }, { label: "Enumerate ℚ⁺" }], i => { S.mode = i; S.k = 0; stop(); sync(); });
  const addBtn = h("button", { class: "btn small primary", type: "button", onclick: () => { S.rows.unshift(diag()); S.rows = S.rows.slice(0, N); S.k++; sync(); } }, "Add d to the list");
  const shuffleBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.rows = Array.from({ length: N }, rnd); S.k = 0; sync(); } }, "New list");
  const diagBox = h("div", { style: "display:grid;gap:.4rem" }, addBtn, shuffleBtn);
  const stepS = ui.slider({ label: "n", min: 1, max: 45, step: 1, value: S.steps, onInput: v => { S.steps = v; stop(); sync(); } });
  const play = h("button", { class: "btn small", type: "button", onclick: () => S.timer ? stop() : start() }, "▶ Animate");
  const zigBox = h("div", { style: "display:grid;gap:.4rem" }, stepS.el, play);
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Diagonal", diagBox), ...ui.section("Enumerate", zigBox), readout)));

  function start() { play.textContent = "❚❚ Pause"; S.steps = 1; S.timer = setInterval(() => { S.steps++; stepS.set(S.steps); if (S.steps >= 45) stop(); sync(); }, 220); }
  function stop() { clearInterval(S.timer); S.timer = null; play.textContent = "▶ Animate"; }
  const diag = () => { const d = S.rows.map((r, i) => 1 - r[i]); return [...d, ...rnd().slice(N)]; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  // Cantor's zig-zag order over pairs (i, j) with i, j >= 1, by anti-diagonals
  function zig(count, rationals) {
    const out = []; let skipped = [];
    for (let s = 2; out.length < count && s < 40; s++) {
      const diagPairs = []; for (let i = 1; i < s; i++) diagPairs.push([i, s - i]);
      if (s % 2) diagPairs.reverse();
      for (const p of diagPairs) { if (out.length >= count) break; if (rationals && gcd(p[0], p[1]) !== 1) { skipped.push(p); continue; } out.push(p); }
    }
    return { out, skipped };
  }

  function draw(ctx, w, hgt) {
    if (S.mode === 0) {
      const d = diag(), cols = N + 3, cell = Math.min((w - 120) / (cols + 1), (hgt - 60) / (N + 2.4)), ox = 80, oy = 26;
      ctx.font = `600 ${Math.round(cell * .42)}px ${C.mono}`; ctx.textAlign = "center";
      S.rows.forEach((r, i) => {
        ctx.fillStyle = C.ink3; ctx.textAlign = "right"; ctx.font = `italic ${Math.round(cell * .38)}px ${C.serif}`; ctx.fillText(`s${i + 1} =`, ox - 10, oy + (i + .62) * cell);
        ctx.textAlign = "center"; ctx.font = `600 ${Math.round(cell * .42)}px ${C.mono}`;
        for (let j = 0; j < cols; j++) {
          const x = ox + j * cell, y = oy + i * cell;
          if (i === j) { ctx.fillStyle = C.fillAmber; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2); ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2); }
          ctx.fillStyle = i === j ? C.ink : C.ink2; ctx.fillText(String(r[j]), x + cell / 2, y + cell * .66);
        }
        ctx.fillStyle = C.ink3; ctx.fillText("…", ox + cols * cell + cell / 2, oy + (i + .66) * cell);
      });
      ctx.fillStyle = C.ink3; ctx.fillText("⋮", ox + cell * 2, oy + N * cell + cell * .5);
      const yd = oy + (N + 1.1) * cell;
      ctx.textAlign = "right"; ctx.fillStyle = C.red; ctx.font = `italic 600 ${Math.round(cell * .38)}px ${C.serif}`; ctx.fillText("d =", ox - 10, yd + cell * .62);
      ctx.textAlign = "center"; ctx.font = `700 ${Math.round(cell * .42)}px ${C.mono}`;
      for (let j = 0; j < cols; j++) { const x = ox + j * cell; ctx.strokeStyle = j < N ? C.red : C.rule; ctx.lineWidth = j < N ? 2 : 1; ctx.strokeRect(x + 1, yd + 1, cell - 2, cell - 2); ctx.fillStyle = j < N ? C.red : C.ink3; ctx.fillText(j < N ? String(d[j]) : "…", x + cell / 2, yd + cell * .66); }
      ctx.textAlign = "left";
      return;
    }
    const rat = S.mode === 2, M = 7, cell = Math.min((w - 70) / M, (hgt - 60) / M), ox = 50, oy = 34;
    const { out, skipped } = zig(S.steps, rat);
    ctx.font = `${Math.round(cell * .26)}px ${C.mono}`; ctx.textAlign = "center";
    for (let i = 1; i <= M; i++) { ctx.fillStyle = C.ink3; ctx.fillText(String(i), ox + (i - .5) * cell, oy - 10); ctx.fillText(String(i), ox - 16, oy + (i - .5) * cell + 4); }
    ctx.fillText(rat ? "q (denominator) →" : "j →", ox + M * cell / 2, oy - 24); ctx.save(); ctx.translate(ox - 34, oy + M * cell / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(rat ? "p (numerator) →" : "i →", 0, 0); ctx.restore();
    const center = ([i, j]) => [ox + (j - .5) * cell, oy + (i - .5) * cell];
    for (let i = 1; i <= M; i++) for (let j = 1; j <= M; j++) {
      const [x, y] = center([i, j]), k = out.findIndex(p => p[0] === i && p[1] === j), sk = skipped.some(p => p[0] === i && p[1] === j);
      ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(x - cell / 2, y - cell / 2, cell, cell);
      ctx.fillStyle = sk ? C.ink3 : k >= 0 ? C.ink : C.ink3; ctx.font = `${k >= 0 ? 600 : 400} ${Math.round(cell * .27)}px ${C.mono}`;
      ctx.fillText(rat ? `${i}/${j}` : `(${i},${j})`, x, y + 4);
      if (sk) { ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.moveTo(x - cell * .3, y + cell * .3); ctx.lineTo(x + cell * .3, y - cell * .3); ctx.stroke(); }
      if (k >= 0) { ctx.fillStyle = C.blue; ctx.font = `600 ${Math.round(cell * .2)}px ${C.mono}`; ctx.fillText(String(k + 1), x + cell * .32, y - cell * .26); }
    }
    ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.globalAlpha = .7; ctx.beginPath();
    // path through all visited cells, including skipped ones, in order
    const all = []; for (let s = 2; s < 40 && all.length < out.length + skipped.length; s++) { const dp = []; for (let i = 1; i < s; i++) dp.push([i, s - i]); if (s % 2) dp.reverse(); all.push(...dp); }
    all.slice(0, out.length + skipped.length).forEach((p, k) => { const [x, y] = center(p); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);

  function sync() {
    diagBox.hidden = diagBox.previousElementSibling.hidden = S.mode !== 0;
    zigBox.hidden = zigBox.previousElementSibling.hidden = S.mode === 0;
    if (S.mode === 0) {
      const d = diag();
      readout.innerHTML = `<div>d flips the k-th digit of the k-th sequence, so d ≠ s<sub>k</sub> for every k: it differs at position k.</div>` +
        `<div class="k">So d is missing from the list, and that's true of <b>any</b> list. The set of infinite binary sequences (equivalently, ℝ) is <b>uncountable</b>.</div>` +
        (S.k ? `<div class="k">You've added ${S.k} new sequence${S.k > 1 ? "s" : ""}, and each time a new diagonal escapes.</div>` : "") +
        `<div><span class="k">d starts</span> ${d.slice(0, N).join("")}…</div>`;
    } else {
      const { out } = zig(S.steps, S.mode === 2);
      readout.innerHTML = `<div><span class="k">first ${out.length}</span> ${out.map(p => S.mode === 2 ? `${p[0]}/${p[1]}` : `(${p[0]},${p[1]})`).join(", ")}</div>` +
        `<div class="k">Walking the anti-diagonals reaches every cell after finitely many steps, so this is a bijection with ℕ.${S.mode === 2 ? " Non-reduced fractions like 2/4 are skipped (struck out), since they're already listed as 1/2." : " An explicit formula: Cantor's pairing function π(i, j) = (i + j)(i + j + 1)/2 + j is a bijection ℕ × ℕ → ℕ (counting from 0)."}</div>`;
    }
    st.redraw();
  }
  sync();
});
