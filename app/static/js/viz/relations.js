/* Relations & functions: build a relation on {1..n} (matrix ↔ arrow diagram) and check its properties;
   build a function A → B and check injective / surjective. */
CM.register("relations", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const PRESETS = [
    ["a ≤ b", (a, b) => a <= b], ["a = b", (a, b) => a === b], ["a | b", (a, b) => b % a === 0],
    ["a ≡ b (mod 2)", (a, b) => (a - b) % 2 === 0], ["a < b", (a, b) => a < b], ["|a − b| ≤ 1", (a, b) => Math.abs(a - b) <= 1], ["Empty", () => false],
  ];
  const S = { mode: 0, n: 5, R: null, f: [1, 3, 3, 4], nA: 4, nB: 4 };
  const setPreset = i => { S.R = Array.from({ length: S.n }, (_, a) => Array.from({ length: S.n }, (_, b) => PRESETS[i][1](a + 1, b + 1))); };
  setPreset(0);

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Relation on a set" }, { label: "Function A → B" }], i => { S.mode = i; sync(); });
  const matrixBox = h("div", { class: "rel-matrix" });
  const presets = ui.chips(PRESETS.map(([l]) => ({ label: l })), i => { setPreset(i); sync(); }, 0);
  const relBox = h("div", { style: "display:grid;gap:.6rem" }, h("div", { class: "k", style: "font-size:.82rem" }, "Click a cell: row a, column b means a R b"), matrixBox, presets.el);
  const funRows = h("div", { style: "display:grid;gap:.35rem" });
  const bS = ui.slider({ label: "|B|", min: 2, max: 6, step: 1, value: S.nB, onInput: v => { S.nB = v; S.f = S.f.map(x => Math.min(x, v)); sync(); } });
  const funPresets = ui.chips([{ label: "Bijection" }, { label: "Not injective" }, { label: "Not surjective" }], i => {
    S.nA = 4; if (i === 0) { S.nB = 4; S.f = [2, 4, 1, 3]; } else if (i === 1) { S.nB = 3; S.f = [1, 2, 3, 3]; } else { S.nB = 5; S.f = [1, 2, 4, 5]; }
    bS.set(S.nB); sync();
  });
  const funBox = h("div", { style: "display:grid;gap:.6rem" }, bS.el, funRows, funPresets.el);
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.55" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Relation", relBox), ...ui.section("Function", funBox), readout)));

  // ---------- properties ----------
  function props(R) {
    const n = R.length, idx = [...Array(n).keys()];
    const refl = idx.every(a => R[a][a]);
    const symFail = idx.flatMap(a => idx.filter(b => R[a][b] && !R[b][a]).map(b => [a, b]))[0];
    const antiFail = idx.flatMap(a => idx.filter(b => a !== b && R[a][b] && R[b][a]).map(b => [a, b]))[0];
    let transFail = null;
    for (const a of idx) for (const b of idx) for (const c of idx) if (!transFail && R[a][b] && R[b][c] && !R[a][c]) transFail = [a, b, c];
    const reflFail = idx.find(a => !R[a][a]);
    return { refl, reflFail, sym: !symFail, symFail, anti: !antiFail, antiFail, trans: !transFail, transFail };
  }

  const ALPHA = "abcdef";
  function draw(ctx, w, hgt) {
    if (S.mode === 0) {
      const n = S.n, R = S.R, cx = w / 2, cy = hgt / 2, rad = Math.min(w, hgt) * 0.33;
      const pos = [...Array(n).keys()].map(i => [cx + rad * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / n), cy + rad * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / n)]);
      const nodeR = 18;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        if (!R[a][b]) continue;
        ctx.strokeStyle = ctx.fillStyle = R[b][a] && a !== b ? C.blue : C.ink; ctx.lineWidth = 1.6;
        if (a === b) { // loop
          const [x, y] = pos[a], ang = Math.atan2(y - cy, x - cx), lx = x + Math.cos(ang) * (nodeR + 12), ly = y + Math.sin(ang) * (nodeR + 12);
          ctx.beginPath(); ctx.arc(lx, ly, 12, 0, 7); ctx.stroke(); continue;
        }
        const [x1, y1] = pos[a], [x2, y2] = pos[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const bend = R[b][a] ? 14 : 0, mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
        const sx = x1 + ux * nodeR, sy = y1 + uy * nodeR, ex = x2 - ux * (nodeR + 2), ey = y2 - uy * (nodeR + 2);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
        const ta = Math.atan2(ey - my, ex - mx);
        ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 9 * Math.cos(ta - .4), ey - 9 * Math.sin(ta - .4)); ctx.lineTo(ex - 9 * Math.cos(ta + .4), ey - 9 * Math.sin(ta + .4)); ctx.fill();
      }
      pos.forEach(([x, y], i) => {
        ctx.beginPath(); ctx.arc(x, y, nodeR, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = `600 15px ${C.serif}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(i + 1), x, y);
      });
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    } else {
      const { nA, nB, f } = S, colA = w * 0.3, colB = w * 0.7, top = hgt * 0.15, H = hgt * 0.7;
      const yA = i => top + H * (nA === 1 ? .5 : i / (nA - 1)), yB = j => top + H * (nB === 1 ? .5 : j / (nB - 1));
      for (const [x, n, lab] of [[colA, nA, "A"], [colB, nB, "B"]]) {
        ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, top + H / 2, 48, H / 2 + 34, 0, 0, 7); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = `italic bold 20px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(lab, x, top - 46);
      }
      const hits = Array(nB).fill(0); f.forEach(j => hits[j - 1]++);
      f.forEach((j, i) => {
        const x1 = colA + 14, y1 = yA(i), x2 = colB - 16, y2 = yB(j - 1);
        ctx.strokeStyle = ctx.fillStyle = hits[j - 1] > 1 ? C.red : C.blue; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        const a = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 10 * Math.cos(a - .4), y2 - 10 * Math.sin(a - .4)); ctx.lineTo(x2 - 10 * Math.cos(a + .4), y2 - 10 * Math.sin(a + .4)); ctx.fill();
      });
      ctx.font = `600 15px ${C.serif}`; ctx.textBaseline = "middle";
      for (let i = 0; i < nA; i++) { ctx.beginPath(); ctx.arc(colA, yA(i), 12, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(String(i + 1), colA, yA(i)); }
      for (let j = 0; j < nB; j++) {
        ctx.beginPath(); ctx.arc(colB, yB(j), 12, 0, 7); ctx.fillStyle = hits[j] ? C.paper : C.fillAmber; ctx.fill(); ctx.strokeStyle = hits[j] ? C.ink : C.amber; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.fillText(ALPHA[j], colB, yB(j));
      }
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    }
  }
  const st = stage(stageEl, draw);

  function buildMatrix() {
    const n = S.n; matrixBox.innerHTML = "";
    matrixBox.style.gridTemplateColumns = `repeat(${n + 1}, 2rem)`;
    matrixBox.append(h("span"));
    for (let b = 0; b < n; b++) matrixBox.append(h("span", { class: "rel-h" }, String(b + 1)));
    for (let a = 0; a < n; a++) {
      matrixBox.append(h("span", { class: "rel-h" }, String(a + 1)));
      for (let b = 0; b < n; b++) {
        matrixBox.append(h("button", { class: "rel-cell" + (S.R[a][b] ? " on" : ""), type: "button", "aria-label": `${a + 1} R ${b + 1}`, onclick: () => { S.R[a][b] = !S.R[a][b]; sync(); } }, S.R[a][b] ? "1" : "0"));
      }
    }
  }
  function buildFun() {
    funRows.innerHTML = "";
    for (let i = 0; i < S.nA; i++) {
      const sel = h("select", { "aria-label": `f(${i + 1})`, style: "font-family:var(--mono);padding:.2rem .4rem" },
        ...[...Array(S.nB).keys()].map(j => { const o = h("option", { value: j + 1 }, ALPHA[j]); if (S.f[i] === j + 1) o.selected = true; return o; }));
      sel.addEventListener("change", () => { S.f[i] = +sel.value; sync(); });
      funRows.append(h("label", { style: "display:flex;gap:.5rem;align-items:center;font-style:italic" }, `f(${i + 1}) =`, sel));
    }
  }

  const yes = (ok, label, why) => `<div><span style="color:${ok ? "var(--v-green)" : "var(--v-red)"}">${ok ? "✓" : "✗"}</span> <b>${label}</b>${why ? ` <span class="k">${why}</span>` : ""}</div>`;
  function sync() {
    relBox.hidden = relBox.previousElementSibling.hidden = S.mode !== 0;
    funBox.hidden = funBox.previousElementSibling.hidden = S.mode !== 1;
    if (S.mode === 0) {
      buildMatrix();
      const p = props(S.R), N = k => k + 1;
      let html = yes(p.refl, "Reflexive", p.refl ? "" : `(${N(p.reflFail)}, ${N(p.reflFail)}) missing`) +
        yes(p.sym, "Symmetric", p.sym ? "" : `${N(p.symFail[0])} R ${N(p.symFail[1])} but not ${N(p.symFail[1])} R ${N(p.symFail[0])}`) +
        yes(p.anti, "Antisymmetric", p.anti ? "" : `${N(p.antiFail[0])} R ${N(p.antiFail[1])} and ${N(p.antiFail[1])} R ${N(p.antiFail[0])}`) +
        yes(p.trans, "Transitive", p.trans ? "" : `${N(p.transFail[0])} R ${N(p.transFail[1])} R ${N(p.transFail[2])} but not ${N(p.transFail[0])} R ${N(p.transFail[2])}`);
      if (p.refl && p.sym && p.trans) {
        const seen = new Set(), classes = [];
        for (let a = 0; a < S.n; a++) if (!seen.has(a)) { const cl = [...Array(S.n).keys()].filter(b => S.R[a][b]); cl.forEach(b => seen.add(b)); classes.push(cl.map(N)); }
        html += `<div style="margin-top:.5rem"><b>Equivalence relation.</b> Classes: ${classes.map(c => `{${c.join(", ")}}`).join(" ")}</div>`;
      } else if (p.refl && p.anti && p.trans) html += `<div style="margin-top:.5rem"><b>Partial order</b> (reflexive, antisymmetric, transitive).</div>`;
      readout.innerHTML = html + `<div class="k" style="margin-top:.4rem;font-size:.85rem">Blue arrows go both ways.</div>`;
    } else {
      buildFun();
      const img = new Set(S.f), inj = img.size === S.f.length, sur = img.size === S.nB;
      const dup = !inj && [...Array(S.nB).keys()].find(j => S.f.filter(x => x === j + 1).length > 1);
      const miss = !sur && [...Array(S.nB).keys()].find(j => !img.has(j + 1));
      readout.innerHTML = yes(true, "Function", "every element of A has exactly one arrow") +
        yes(inj, "Injective (one-to-one)", inj ? "no two arrows share a target" : `two arrows hit ${ALPHA[dup]} (red)`) +
        yes(sur, "Surjective (onto)", sur ? "every element of B is hit" : `${ALPHA[miss]} is never hit (amber)`) +
        yes(inj && sur, "Bijective", inj && sur ? "it has an inverse" : S.nA !== S.nB ? `|A| = ${S.nA} ≠ |B| = ${S.nB}, so it can't be` : "") +
        `<div class="k" style="margin-top:.4rem">Range = {${[...img].sort().map(j => ALPHA[j - 1]).join(", ")}}</div>`;
    }
    st.redraw();
  }
  sync();
});
