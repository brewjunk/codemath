/* Divisibility & GCD: the Euclidean algorithm as square-tiling of a rectangle, plus extended Euclid / Bézout. */
CM.register("euclid", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const S = { a: 252, b: 198, step: 99 };

  const stageEl = h("div", { class: "viz-stage" });
  const num = (v, label) => {
    const inp = h("input", { type: "number", min: "1", max: "9999", value: v, "aria-label": label, style: "width:100%;min-width:0;font-family:var(--mono);font-size:1rem;padding:.35rem .5rem" });
    inp.addEventListener("input", () => { const x = Math.floor(+inp.value); if (x >= 1 && x <= 99999) { S[label] = x; S.step = 99; sync(); } });
    return inp;
  };
  const inA = num(S.a, "a"), inB = num(S.b, "b");
  const presets = ui.chips([{ label: "252, 198" }, { label: "89, 55 (Fibonacci)" }, { label: "1071, 462" }, { label: "17, 5" }, { label: "100, 75" }], i => {
    [[252, 198], [89, 55], [1071, 462], [17, 5], [100, 75]].forEach((p, j) => { if (j === i) { S.a = p[0]; S.b = p[1]; } });
    inA.value = S.a; inB.value = S.b; S.step = 99; sync();
  });
  const stepper = h("div", { style: "display:flex;gap:.4rem" },
    h("button", { class: "btn small", type: "button", onclick: () => { S.step = Math.max(0, Math.min(S.step, rows().length) - 1); sync(); } }, "← Back"),
    h("button", { class: "btn small primary", type: "button", onclick: () => { S.step = Math.min(rows().length, S.step + 1); sync(); } }, "Next step →"),
    h("button", { class: "btn small ghost", type: "button", onclick: () => { S.step = 0; sync(); } }, "Restart"));
  const table = h("div", { style: "font-size:.98rem;overflow-x:auto" });
  const bezout = h("div", { style: "font-size:.98rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Numbers", h("div", { style: "display:grid;grid-template-columns:auto 1fr auto 1fr;gap:.5rem;align-items:center;font-style:italic" }, "a", inA, "b", inB), presets.el, stepper),
    ...ui.section("Euclid's algorithm", table), ...ui.section("Bézout (extended Euclid)", bezout), readout)));

  // Division steps: a = q·b + r
  function rows() {
    let [a, b] = S.a >= S.b ? [S.a, S.b] : [S.b, S.a]; const out = [];
    while (b > 0) { out.push({ a, b, q: Math.floor(a / b), r: a % b }); [a, b] = [b, a % b]; }
    return out;
  }
  function extended(x, y) { // returns [g, s, t] with s·x + t·y = g
    let [r0, r1, s0, s1, t0, t1] = [x, y, 1, 0, 0, 1];
    while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; }
    return [r0, s0, t0];
  }

  function draw(ctx, w, hgt) {
    const R = rows(), big = Math.max(S.a, S.b), small = Math.min(S.a, S.b);
    const scale = Math.min((w - 40) / big, (hgt - 40) / small), W = big * scale, H = small * scale, ox = (w - W) / 2, oy = (hgt - H) / 2;
    const pal = [C.fillBlue, C.fillRed, C.fillAmber, "rgba(35,119,79,.16)", "rgba(110,64,170,.16)"];
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, W, H);
    // Tile: at each step, cut q squares of side b off the long side of the remaining a × b rectangle.
    let x = ox, y = oy, rw = W, rh = H, horiz = true;
    R.slice(0, S.step).forEach((row, i) => {
      const side = row.b * scale;
      for (let k = 0; k < row.q; k++) {
        const sx = horiz ? x + k * side : x, sy = horiz ? y : y + k * side;
        ctx.fillStyle = pal[i % pal.length]; ctx.fillRect(sx, sy, side, side);
        ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.strokeRect(sx, sy, side, side);
        if (side > 34) { ctx.fillStyle = C.ink; ctx.font = `12px ${C.mono}`; ctx.textAlign = "center"; ctx.fillText(String(row.b), sx + side / 2, sy + side / 2 + 4); ctx.textAlign = "left"; }
      }
      if (horiz) { x += row.q * side; rw -= row.q * side; } else { y += row.q * side; rh -= row.q * side; }
      horiz = !horiz;
    });
    if (S.step >= R.length && R.length) {
      ctx.fillStyle = C.ink; ctx.font = `italic 14px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillText(`The smallest square, ${R[R.length - 1].b} × ${R[R.length - 1].b}, tiles everything: gcd = ${R[R.length - 1].b}`, w / 2, oy + H + 22); ctx.textAlign = "left";
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    const R = rows(); S.step = Math.min(S.step, R.length);
    const big = Math.max(S.a, S.b), small = Math.min(S.a, S.b), g = R.length ? R[R.length - 1].b : big;
    const shown = R.slice(0, S.step).map((r, i) => `${r.a} &= ${r.q}\\cdot ${r.b} + ${i === R.length - 1 ? "\\boxed{0}" : r.r}`);
    if (S.step < R.length) shown.push("&\\;\\vdots");
    tex(table, `\\begin{aligned}${shown.join("\\\\")}\\end{aligned}`, true);
    const [, s, t] = extended(big, small);
    if (S.step >= R.length) {
      tex(bezout, `\\begin{aligned}\\gcd(${big}, ${small}) &= ${g} \\\\ &= (${s})\\cdot ${big} + (${t})\\cdot ${small}\\end{aligned}`, true);
    } else bezout.innerHTML = '<span class="k">Finish the algorithm to see the coefficients.</span>';
    const lcm = big / g * small;
    readout.innerHTML = `<div><span class="k">gcd</span> ${S.step >= R.length ? g : "?"}  <span class="k">lcm</span> ${S.step >= R.length ? lcm : "?"}</div>` +
      `<div><span class="k">steps</span> ${R.length}${g === 1 && S.step >= R.length ? '  <span class="k">coprime: ' + small + " has an inverse mod " + big + "</span>" : ""}</div>` +
      `<div class="k">Each step: gcd(a, b) = gcd(b, a mod b)</div>`;
    st.redraw();
  }
  sync();
});
