/* Conditional probability & Bayes: a medical-test area diagram. Prevalence, sensitivity and specificity split a population; see P(disease | positive). */
CM.register("bayes", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const S = { prev: 0.01, sens: 0.95, spec: 0.95, view: 0, second: false };

  const stageEl = h("div", { class: "viz-stage" });
  const presets = ui.chips([{ label: "Rare disease" }, { label: "Common condition" }, { label: "Spam filter" }], i => {
    [[0.01, 0.95, 0.95], [0.3, 0.9, 0.8], [0.5, 0.98, 0.99]][i].forEach((v, k) => { S[["prev", "sens", "spec"][k]] = v; [pS, seS, spS][k].set(v); }); sync();
  });
  const pS = ui.slider({ label: "P(D)", min: 0.001, max: 0.6, step: 0.001, value: S.prev, onInput: v => { S.prev = v; sync(); } });
  const seS = ui.slider({ label: "P(+ \\mid D)", min: 0.5, max: 0.999, step: 0.001, value: S.sens, onInput: v => { S.sens = v; sync(); } });
  const spS = ui.slider({ label: "P(- \\mid D^c)", min: 0.5, max: 0.999, step: 0.001, value: S.spec, onInput: v => { S.spec = v; sync(); } });
  const viewChips = ui.chips([{ label: "Area diagram" }, { label: "1000 people" }, { label: "Tree" }], i => { S.view = i; sync(); });
  const secondT = ui.toggle("Test again after a positive", false, v => { S.second = v; sync(); });
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Scenario", presets.el, pS.el, seS.el, spS.el, secondT), ...ui.section("View", viewChips.el),
    ...ui.section("Bayes' theorem", formula), readout)));

  const prior = () => S.second ? post(S.prev) : S.prev;
  const post = p => p * S.sens / (p * S.sens + (1 - p) * (1 - S.spec));

  function draw(ctx, w, hgt) {
    const p = prior(), tp = p * S.sens, fn = p * (1 - S.sens), fp = (1 - p) * (1 - S.spec), tn = (1 - p) * S.spec;
    ctx.font = `12px ${C.serif}`;
    if (S.view === 0) {
      // columns: D vs not D (width ∝ prior, with a minimum so it's visible); rows: test result
      const pad = 30, W = w - pad * 2, H = hgt - pad * 2 - 20, dw = Math.max(W * p, W * .16), x0 = pad, y0 = pad + 14;
      const rect = (x, y, ww, hh, fill, stroke) => { ctx.fillStyle = fill; ctx.fillRect(x, y, ww, hh); ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, ww, hh); };
      rect(x0, y0, dw, H * S.sens, C.fillRed, C.red); rect(x0, y0 + H * S.sens, dw, H * (1 - S.sens), C.paper, C.red);
      rect(x0 + dw, y0, W - dw, H * (1 - S.spec), C.fillAmber, C.amber); rect(x0 + dw, y0 + H * (1 - S.spec), W - dw, H * S.spec, C.paper, C.ink3);
      ctx.fillStyle = C.ink; ctx.font = `600 12px ${C.serif}`;
      ctx.fillText(`has it (${fmt(p * 100, 3)}%)`, x0, y0 - 4); ctx.textAlign = "right"; ctx.fillText(`doesn't (${fmt((1 - p) * 100, 3)}%)`, x0 + W, y0 - 4); ctx.textAlign = "left";
      ctx.font = `12px ${C.mono}`; ctx.fillStyle = C.red; ctx.fillText("true +", x0 + 6, y0 + H * S.sens / 2); ctx.fillText(`${fmt(tp * 100, 3)}%`, x0 + 6, y0 + H * S.sens / 2 + 16); ctx.fillStyle = C.ink3; if (H * (1 - S.sens) > 22) ctx.fillText("false −", x0 + 6, y0 + H * S.sens + 16);
      ctx.fillStyle = C.amber; ctx.fillText(`false + ${fmt(fp * 100, 3)}%`, x0 + dw + 8, y0 + Math.max(16, H * (1 - S.spec) / 2 + 4));
      ctx.fillStyle = C.ink3; ctx.fillText("true −", x0 + dw + 8, y0 + H * (1 - S.spec) + 22);
      ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(`Shaded = positive tests. Red share of the shaded area: ${fmt(100 * tp / (tp + fp), 3)}%`, pad, hgt - 10);
      if (dw > W * p + 1) { ctx.fillStyle = C.ink3; ctx.font = `italic 11px ${C.serif}`; ctx.fillText("(“has it” column widened to be visible; the shares are computed exactly)", pad, hgt - 26); }
    } else if (S.view === 1) {
      const N = 1000, cols = 40, rows = 25, cell = Math.min((w - 40) / cols, (hgt - 50) / rows), ox = (w - cell * cols) / 2, oy = 16;
      const nD = Math.round(N * p), nTP = Math.round(nD * S.sens), nFP = Math.round((N - nD) * (1 - S.spec));
      for (let k = 0; k < N; k++) {
        const x = ox + (k % cols) * cell, y = oy + Math.floor(k / cols) * cell, sick = k < nD, pos = sick ? k < nTP : k - nD < nFP;
        ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2, cell * .36, 0, 7);
        ctx.fillStyle = sick ? (pos ? C.red : C.fillRed) : pos ? C.amber : C.rule; ctx.fill();
      }
      ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`;
      ctx.fillText(`${nTP} true positives (red) vs ${nFP} false positives (amber): P(D | +) ≈ ${nTP}/${nTP + nFP} = ${fmt(nTP / ((nTP + nFP) || 1), 3)}`, ox, hgt - 10);
    } else {
      const lx = 40, mx = w * .42, rx = w * .78, cy = hgt / 2, dy = hgt * .26, dy2 = hgt * .12;
      const node = (x, y, t, col) => { ctx.fillStyle = col; ctx.font = `600 13px ${C.serif}`; ctx.fillText(t, x + 6, y + 4); };
      const edge = (x1, y1, x2, y2, lab) => { ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.fillStyle = C.ink2; ctx.font = `11px ${C.mono}`; ctx.fillText(lab, (x1 + x2) / 2 - 18, (y1 + y2) / 2 - 6); };
      edge(lx, cy, mx, cy - dy, fmt(p, 4)); edge(lx, cy, mx, cy + dy, fmt(1 - p, 4));
      edge(mx + 30, cy - dy, rx, cy - dy - dy2, fmt(S.sens, 3)); edge(mx + 30, cy - dy, rx, cy - dy + dy2, fmt(1 - S.sens, 3));
      edge(mx + 30, cy + dy, rx, cy + dy - dy2, fmt(1 - S.spec, 3)); edge(mx + 30, cy + dy, rx, cy + dy + dy2, fmt(S.spec, 3));
      node(mx, cy - dy, "D", C.red); node(mx, cy + dy, "Dᶜ", C.ink);
      node(rx, cy - dy - dy2, `+  ${fmt(tp, 4)}`, C.red); node(rx, cy - dy + dy2, `−  ${fmt(fn, 4)}`, C.ink3);
      node(rx, cy + dy - dy2, `+  ${fmt(fp, 4)}`, C.amber); node(rx, cy + dy + dy2, `−  ${fmt(tn, 4)}`, C.ink3);
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("multiply along branches", lx, 18);
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    const p = prior(), tp = p * S.sens, fp = (1 - p) * (1 - S.spec), f = v => fmt(v, 4);
    tex(formula, `\\begin{aligned} P(D \\mid +) &= \\frac{P(+ \\mid D)\\,P(D)}{P(+)} \\\\ P(+) &= ${f(S.sens)}(${f(p)}) \\\\ &\\quad + ${f(1 - S.spec)}(${f(1 - p)}) \\\\ &= ${f(tp + fp)} \\\\ P(D \\mid +) &= \\frac{${f(tp)}}{${f(tp + fp)}} = ${f(tp / (tp + fp))} \\end{aligned}`, true);
    readout.innerHTML = `<div class="k">P(D) is the prior (base rate), P(+ | D) the sensitivity and P(− | Dᶜ) the specificity. P(+) comes from the law of total probability.</div>` +
      `<div><b>${fmt(100 * tp / (tp + fp), 3)}%</b> of people who test positive actually have it${S.second ? " (after two positives: the first test's posterior becomes the new prior)" : ""}.</div>` +
      (p < 0.05 && tp / (tp + fp) < 0.5 ? `<div class="k">The base-rate fallacy: even a 95%-accurate test is usually wrong about a positive when the condition is rare, because false positives from the large healthy group swamp the true ones.</div>` : "");
    st.redraw();
  }
  sync();
});
