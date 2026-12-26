/* Error-correcting codes: Hamming(7,4) drawn as three overlapping parity circles. Flip any bit; the syndrome finds it. */
CM.register("hamming", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  // Positions 1..7: parity at 1, 2, 4; data d1..d4 at 3, 5, 6, 7.
  // Circle p1 covers {1,3,5,7}, p2 covers {2,3,6,7}, p4 covers {4,5,6,7}.
  const COVER = { 1: [1, 3, 5, 7], 2: [2, 3, 6, 7], 4: [4, 5, 6, 7] };
  const S = { data: [1, 0, 1, 1], flips: new Set(), view: 0 };

  const encode = d => { const c = Array(8).fill(0); [c[3], c[5], c[6], c[7]] = d; for (const p of [1, 2, 4]) c[p] = COVER[p].filter(i => i !== p).reduce((s, i) => s ^ c[i], 0); return c; };
  const received = () => { const c = encode(S.data); S.flips.forEach(i => c[i] ^= 1); return c; };
  const syndrome = r => [1, 2, 4].reduce((s, p) => s + (COVER[p].reduce((x, i) => x ^ r[i], 0) ? p : 0), 0);

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Click any bit in the diagram to flip it (noise)"));
  const dataBtns = S.data.map((_, j) => h("button", { class: "bit", type: "button", onclick: () => { S.data[j] ^= 1; S.flips.clear(); sync(); } }));
  const word = h("div", { class: "bits-row" });
  const recv = h("div", { class: "bits-row" });
  const clear = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.flips.clear(); sync(); } }, "Clear noise");
  const randomErr = h("button", { class: "btn small", type: "button", onclick: () => { S.flips.clear(); S.flips.add(1 + Math.floor(Math.random() * 7)); sync(); } }, "Random 1-bit error");
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.55" });
  const viewC = ui.chips([{ label: "Circles" }, { label: "Matrices" }], i => { S.view = i; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("View", viewC.el),
    ...ui.section("Data bits d₁ d₂ d₃ d₄", h("div", { class: "bits-row" }, ...dataBtns)),
    ...ui.section("Codeword (positions 1–7)", word), ...ui.section("Received", recv, h("div", { style: "display:flex;gap:.4rem;margin-top:.4rem" }, randomErr, clear)),
    readout)));

  let spots = [];
  // Generator rows are the codewords of the unit data vectors; H's column i is i in binary (rows: 4s, 2s, 1s bit).
  const G = [0, 1, 2, 3].map(j => encode([0, 1, 2, 3].map(k => +(k === j))).slice(1));
  const Hm = [4, 2, 1].map(b => [1, 2, 3, 4, 5, 6, 7].map(i => +((i & b) > 0)));
  function drawMatrices(ctx, w, hgt) {
    const rv = received(), syn = syndrome(rv), c = encode(S.data).slice(1);
    const cs = Math.max(16, Math.min(30, (w - 60) / 17)), font = `700 ${Math.round(cs * 0.5)}px ${C.mono}`;
    const cell = (x, y, v, opt = {}) => {
      ctx.fillStyle = opt.fill || C.paper; ctx.fillRect(x, y, cs, cs);
      ctx.strokeStyle = opt.stroke || C.rule; ctx.lineWidth = opt.lw || 1; ctx.strokeRect(x + .5, y + .5, cs - 1, cs - 1);
      ctx.fillStyle = v ? C.ink : C.ink3; ctx.font = font; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(v), x + cs / 2, y + cs / 2 + 1);
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    };
    const lbl = (x, y, t, col = C.ink3) => { ctx.fillStyle = col; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(t, x, y); };
    // Encoding: d (1x4) times G (4x7) = c (1x7)
    let x0 = 14, y0 = 38;
    lbl(x0, y0 - 10, "Encode: c = dG (mod 2)");
    const yG = y0 + 4;
    S.data.forEach((b, j) => cell(x0, yG + j * cs, b, { fill: b ? C.fillBlue : C.paper }));
    lbl(x0 + 2, yG + 4 * cs + 16, "dᵀ");
    const xG = x0 + cs + 14;
    G.forEach((row, j) => row.forEach((v, i) => cell(xG + i * cs, yG + j * cs, v, { fill: S.data[j] ? C.fillBlue : C.paper })));
    lbl(xG + 3 * cs, yG + 4 * cs + 16, "G");
    const xc = xG + 7 * cs + 26;
    lbl(xc - 18, yG + 2 * cs + 4, "=", C.ink);
    c.forEach((v, i) => cell(xc + i * cs, yG + 1.5 * cs, v, { stroke: C.ink }));
    lbl(xc + 3 * cs, yG + 2.5 * cs + 18, "c");
    // Decoding: H (3x7) times r^T = s
    const yH = yG + 4 * cs + 52;
    lbl(x0, yH - 12, "Check: s = Hrᵀ (mod 2). Click a bit of r to flip it.");
    rv.slice(1).forEach((v, i) => cell(xG + i * cs, yH, v, { stroke: S.flips.has(i + 1) ? C.red : C.ink, lw: S.flips.has(i + 1) ? 3 : 1 }));
    lbl(xG - cs - 6, yH + cs * 0.7, "r");
    spots = rv.slice(1).map((_, i) => [i + 1, xG + i * cs + cs / 2, yH + cs / 2]);
    const yHm = yH + cs + 12;
    Hm.forEach((row, k) => row.forEach((v, i) => cell(xG + i * cs, yHm + k * cs, v, { fill: syn === i + 1 ? C.fillAmber : C.paper, stroke: syn === i + 1 ? C.amber : C.rule, lw: syn === i + 1 ? 2 : 1 })));
    lbl(xG - cs - 6, yHm + 1.7 * cs, "H");
    for (let i = 0; i < 7; i++) { ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(i + 1), xG + i * cs + cs / 2, yHm + 3 * cs + 14); }
    ctx.textAlign = "left";
    lbl(xc - 18, yHm + 1.7 * cs, "→", C.ink);
    const sv = [(syn >> 2) & 1, (syn >> 1) & 1, syn & 1];
    sv.forEach((v, k) => cell(xc, yHm + k * cs, v, { fill: syn ? C.fillAmber : C.paper, stroke: C.ink }));
    lbl(xc + cs + 10, yHm + 1.7 * cs, syn ? `s = column ${syn} of H` : "s = 0: a codeword", syn ? C.amber : C.ink3);
  }
  function draw(ctx, w, hgt) {
    if (S.view === 1) return drawMatrices(ctx, w, hgt);
    const r = Math.min(w * .2, hgt * .27), cx = w / 2, cy = hgt / 2 + r * .1;
    const cen = { 1: [cx - r * .58, cy - r * .36], 2: [cx + r * .58, cy - r * .36], 4: [cx, cy + r * .6] };
    const rv = received(), syn = syndrome(rv);
    // bit positions: inside the matching regions
    const pos = {
      7: [cx, cy - r * .03], 3: [cx, cy - r * .72], 5: [cx - r * .62, cy + r * .4], 6: [cx + r * .62, cy + r * .4],
      1: [cx - r * 1.05, cy - r * .62], 2: [cx + r * 1.05, cy - r * .62], 4: [cx, cy + r * 1.2],
    };
    for (const p of [1, 2, 4]) {
      const bad = COVER[p].reduce((x, i) => x ^ rv[i], 0) === 1, [x, y] = cen[p];
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = bad ? C.fillRed : "rgba(0,0,0,0)"; ctx.fill();
      ctx.strokeStyle = bad ? C.red : C.ink; ctx.lineWidth = bad ? 3 : 1.8; ctx.stroke();
      ctx.fillStyle = bad ? C.red : C.ink3; ctx.font = `italic 13px ${C.serif}`; ctx.textAlign = "center";
      const lx = x + (p === 1 ? -r * .7 : p === 2 ? r * .7 : r * .95), ly = y + (p === 4 ? r * .55 : -r * .95);
      ctx.fillText(`circle ${p}: ${bad ? "odd ✗" : "even ✓"}`, lx, ly);
    }
    spots = [];
    for (let i = 1; i <= 7; i++) {
      const [x, y] = pos[i], isPar = [1, 2, 4].includes(i), flipped = S.flips.has(i), found = syn === i;
      ctx.beginPath(); ctx.arc(x, y, 19, 0, 7);
      ctx.fillStyle = rv[i] ? C.ink : C.paper; ctx.fill();
      ctx.strokeStyle = found ? C.amber : flipped ? C.red : C.ink; ctx.lineWidth = found ? 5 : 2; ctx.stroke();
      ctx.fillStyle = rv[i] ? C.paper : C.ink; ctx.font = `700 16px ${C.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(rv[i]), x, y);
      ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textBaseline = "alphabetic";
      ctx.fillText(`${i}${isPar ? " p" : " d"}`, x, y + 33);
      spots.push([i, x, y]);
    }
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    const b = st.canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    const hit = spots.find(([, sx, sy]) => Math.hypot(x - sx, y - sy) < (S.view ? 14 : 22));
    if (hit) { S.flips.has(hit[0]) ? S.flips.delete(hit[0]) : S.flips.add(hit[0]); sync(); }
  });

  const bits = (arr, mark) => arr.map((b, i) => `<span class="bit${mark && mark(i + 1) ? " " + mark(i + 1) : ""}${[1, 2, 4].includes(i + 1) ? " par" : ""}">${b}</span>`).join("");
  function sync() {
    dataBtns.forEach((b, j) => { b.textContent = S.data[j]; b.classList.toggle("on", !!S.data[j]); });
    const c = encode(S.data), rv = received(), syn = syndrome(rv), nf = S.flips.size;
    word.innerHTML = bits(c.slice(1));
    recv.innerHTML = bits(rv.slice(1), i => S.flips.has(i) ? "err" : i === syn ? "fix" : "");
    const fixed = rv.slice(); if (syn) fixed[syn] ^= 1;
    const decoded = [fixed[3], fixed[5], fixed[6], fixed[7]], ok = decoded.every((b, j) => b === S.data[j]);
    readout.innerHTML =
      `<div><span class="k">syndrome</span> (circle 4, 2, 1 parity) = ${(syn >> 2) & 1}${(syn >> 1) & 1}${syn & 1}₂ = <b>${syn}</b></div>` +
      (syn === 0 ? `<div>${nf === 0 ? "All circles even: no error detected." : `<span style="color:var(--v-red)">${nf} flips but every circle is even: an undetected error!</span>`}</div>`
        : `<div>The odd circles point to position <b>${syn}</b>: the only bit inside exactly those circles. Flip it back.</div>`) +
      `<div style="margin-top:.35rem">Decoded data: <b>${decoded.join("")}</b> ${ok ? '<span style="color:var(--v-green)">✓ correct</span>' : '<span style="color:var(--v-red)">✗ wrong: Hamming(7,4) only corrects one error</span>'}</div>`;
    st.redraw();
  }
  sync();
});
