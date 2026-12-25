/* Error-correcting codes: Hamming(7,4) drawn as three overlapping parity circles. Flip any bit; the syndrome finds it. */
CM.register("hamming", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  // Positions 1..7: parity at 1, 2, 4; data d1..d4 at 3, 5, 6, 7.
  // Circle p1 covers {1,3,5,7}, p2 covers {2,3,6,7}, p4 covers {4,5,6,7}.
  const COVER = { 1: [1, 3, 5, 7], 2: [2, 3, 6, 7], 4: [4, 5, 6, 7] };
  const S = { data: [1, 0, 1, 1], flips: new Set() };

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
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Data bits d₁ d₂ d₃ d₄", h("div", { class: "bits-row" }, ...dataBtns)),
    ...ui.section("Codeword (positions 1–7)", word), ...ui.section("Received", recv, h("div", { style: "display:flex;gap:.4rem;margin-top:.4rem" }, randomErr, clear)),
    readout)));

  let spots = [];
  function draw(ctx, w, hgt) {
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
    const hit = spots.find(([, sx, sy]) => Math.hypot(x - sx, y - sy) < 22);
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
