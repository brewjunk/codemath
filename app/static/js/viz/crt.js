/* Chinese remainder theorem: pick residues for two or three coprime moduli; see the unique solution mod M as the column where every pattern lines up, and the constructive formula. */
CM.register("crt", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const inv = (a, m) => { for (let x = 1; x < m; x++) if (a * x % m === 1) return x; return null; };
  const SETS = [[3, 5], [4, 7], [5, 6], [3, 4, 5], [3, 5, 7], [4, 6]];
  const S = { set: 3, r: [2, 3, 1] };
  const COLS = [C.blue, C.amber, C.green];

  const stageEl = h("div", { class: "viz-stage" });
  const setChips = ui.chips(SETS.map(s => ({ tex: s.join(", ") })), i => { S.set = i; buildSliders(); sync(); }, 3);
  const sliderBox = h("div", { style: "display:grid;gap:.4rem" });
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Moduli", setChips.el), ...ui.section("Residues", sliderBox), ...ui.section("Construction", formula), readout)));

  function buildSliders() {
    sliderBox.innerHTML = "";
    SETS[S.set].forEach((m, i) => { S.r[i] = Math.min(S.r[i] ?? 0, m - 1); sliderBox.append(ui.slider({ label: `a_${i + 1}`, min: 0, max: m - 1, step: 1, value: S.r[i], format: v => `${v} mod ${m}`, onInput: v => { S.r[i] = v; sync(); } }).el); });
  }
  const ms = () => SETS[S.set];
  const coprime = () => { const m = ms(); for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) if (gcd(m[i], m[j]) !== 1) return false; return true; };
  const M = () => ms().reduce((a, b) => a * b, 1);
  const sols = () => { const out = []; for (let x = 0; x < M(); x++) if (ms().every((m, i) => x % m === S.r[i])) out.push(x); return out; };

  function draw(ctx, w, hgt) {
    const m = ms(), N = M(), padL = 64, top = 26;
    // pick the row length that makes cells as large as possible while every block fits
    let best = null;
    for (let per = 6; per <= Math.min(N, 40); per++) {
      const rows = Math.ceil(N / per), cw = Math.min(46, (w - padL - 12) / per), lh = Math.min(26, cw * .8), blockH = (m.length + 1) * lh + 14;
      if (rows * blockH <= hgt - top - 6 && (!best || cw > best.cw)) best = { per, rows, cw, lh, blockH };
    }
    if (!best) { const per = Math.min(N, 40), cw = (w - padL - 12) / per, lh = cw * .8; best = { per, rows: Math.ceil(N / per), cw, lh, blockH: (m.length + 1) * lh + 14 }; }
    const { per, rows, cw, lh, blockH } = best;
    const sol = new Set(sols());
    ctx.font = `italic 12px ${C.serif}`; ctx.fillStyle = C.ink3; ctx.fillText(`x = 0 … ${N - 1}  (M = ${m.join(" × ")} = ${N})`, padL, 16);
    for (let r = 0; r < rows; r++) {
      const y0 = top + r * blockH;
      for (let k = 0; k < per; k++) {
        const x = r * per + k; if (x >= N) break;
        const cx = padL + k * cw;
        if (sol.has(x)) { ctx.fillStyle = C.fillRed; ctx.fillRect(cx, y0, cw - 1, blockH - 8); ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.strokeRect(cx, y0, cw - 1, blockH - 8); }
        ctx.fillStyle = sol.has(x) ? C.red : C.ink2; ctx.font = `${sol.has(x) ? "600 " : ""}${Math.min(13, cw * .42)}px ${C.mono}`; ctx.textAlign = "center";
        ctx.fillText(String(x), cx + cw / 2, y0 + lh * .7);
        m.forEach((mm, i) => { const on = x % mm === S.r[i]; ctx.fillStyle = on ? COLS[i] : C.rule; ctx.beginPath(); ctx.arc(cx + cw / 2, y0 + lh * (i + 1) + lh * .5, on ? Math.min(7, cw * .25) : 2, 0, 7); ctx.fill(); });
        ctx.textAlign = "left";
      }
      m.forEach((mm, i) => { ctx.fillStyle = COLS[i]; ctx.font = `12px ${C.mono}`; ctx.fillText(`≡${S.r[i]} (${mm})`, 2, y0 + lh * (i + 1) + lh * .5 + 4); });
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    const m = ms(), N = M(), s = sols();
    if (!coprime()) {
      tex(formula, `\\gcd \\text{ of some moduli} > 1`, true);
      readout.innerHTML = `<div>Moduli ${m.join(", ")} are <b>not coprime</b>: ${s.length ? `${s.length} solutions mod ${N} (or none for other residues)` : "this system has <b>no solution</b>"}. The CRT needs pairwise coprime moduli.</div><div class="k">x ≡ a (mod 4) and x ≡ b (mod 6) only agree when a ≡ b (mod 2).</div>`;
    } else {
      const parts = m.map((mm, i) => { const Mi = N / mm, yi = inv(Mi % mm, mm); return { mm, Mi, yi, a: S.r[i] }; });
      tex(formula, `\\begin{aligned} x &= \\textstyle\\sum a_i M_i y_i \\bmod M \\\\ ` + parts.map(p => `M_{${p.mm}} &= ${p.Mi},\\ y = ${p.Mi}^{-1} \\bmod ${p.mm} = ${p.yi}`).join(" \\\\ ") +
        ` \\\\ x &\\equiv ${parts.map(p => p.a * p.Mi * p.yi).join(" + ")} \\\\ &= ${parts.reduce((t, p) => t + p.a * p.Mi * p.yi, 0)} \\equiv ${s[0]} \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">unique solution</span> <b>x = ${s[0]}</b> (mod ${N})</div><div class="k">Each coloured row marks the numbers satisfying one congruence. Exactly one column in every block of ${N} has all of them. That's the theorem.</div>`;
    }
    st.redraw();
  }
  buildSliders(); sync();
});
