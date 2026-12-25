/* Algebraic manipulation: algebra tiles. (x + a)(x + b) as a rectangle, and completing the square
   by cutting the bx strip in half and filling the missing corner. */
CM.register("tiles", root => {
  const { h, stage, colors, tex, ui, fmt } = CM;
  const C = colors();
  const S = { mode: 0, a: 3, b: 5, B: 6, c: 2 };
  const X = 4.2;  // how long "x" is drawn, in unit squares (x is a variable: any length works)

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "x is drawn at an arbitrary length: the areas add up for every x"));
  const title = h("div", { style: "font-size:1.05rem;min-height:2.6em" });
  const note = h("div", { class: "viz-readout" });
  const int = v => String(v);
  const aS = ui.slider({ label: "a", min: 1, max: 6, step: 1, value: S.a, format: int, onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: 1, max: 6, step: 1, value: S.b, format: int, onInput: v => { S.b = v; sync(); } });
  const BS = ui.slider({ label: "b", min: 1, max: 8, step: 1, value: S.B, format: int, onInput: v => { S.B = v; sync(); } });
  const cS = ui.slider({ label: "c", min: -9, max: 9, step: 1, value: S.c, format: int, onInput: v => { S.c = v; sync(); } });
  const boxes = [h("div", {}, ...ui.section("(x + a)(x + b)", aS.el, bS.el)), h("div", {}, ...ui.section("x² + bx + c", BS.el, cS.el))];
  const modes = ui.chips([{ label: "Expand" }, { label: "Complete the square" }], i => { S.mode = i; sync(); });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), ...boxes, title, note)));

  function draw(ctx, w, hgt) {
    const span = S.mode === 0 ? X + Math.max(S.a, S.b) : X + S.B / 2;
    const u = Math.min((w - 90) / span, (hgt - 90) / span), x0 = 60, y0 = 50;
    const rect = (x, y, ww, hh, fill, alpha = .7, dash = []) => {
      ctx.fillStyle = fill; ctx.globalAlpha = alpha; ctx.fillRect(x0 + x * u, y0 + y * u, ww * u, hh * u); ctx.globalAlpha = 1;
      ctx.setLineDash(dash); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.strokeRect(x0 + x * u + .5, y0 + y * u + .5, ww * u, hh * u); ctx.setLineDash([]);
    };
    const label = (str, x, y, color = C.ink, size = 16) => { ctx.fillStyle = color; ctx.font = `italic ${size}px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(str, x0 + x * u, y0 + y * u + 5); ctx.textAlign = "left"; };
    if (S.mode === 0) {
      const { a, b } = S;
      rect(0, 0, X, X, C.blue, .55); label("x²", X / 2, X / 2, C.ink, 22);
      for (let i = 0; i < a; i++) rect(X + i, 0, 1, X, C.red, .45);
      for (let j = 0; j < b; j++) rect(0, X + j, X, 1, C.green, .45);
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) rect(X + i, X + j, 1, 1, C.amber, .55);
      label(`${a}x`, X + a / 2, X / 2); label(`${b}x`, X / 2, X + b / 2); label(`${a * b}`, X + a / 2, X + b / 2);
      // side labels
      label("x", X / 2, -0.45, C.ink3, 14); label(`${a}`, X + a / 2, -0.45, C.ink3, 14);
      ctx.save(); ctx.fillStyle = C.ink3; ctx.font = `italic 14px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillText("x", x0 - 18, y0 + X / 2 * u + 5); ctx.fillText(`${b}`, x0 - 18, y0 + (X + b / 2) * u + 5); ctx.restore();
    } else {
      const hb = S.B / 2;
      rect(0, 0, X, X, C.blue, .55); label("x²", X / 2, X / 2, C.ink, 22);
      rect(X, 0, hb, X, C.red, .45); rect(0, X, X, hb, C.red, .45);
      label(`${fmt(hb, 1)}x`, X + hb / 2, X / 2); label(`${fmt(hb, 1)}x`, X / 2, X + hb / 2);
      rect(X, X, hb, hb, C.paper, 1, [5, 4]);
      label(`(${fmt(hb, 1)})² = ${fmt(hb * hb, 2)}`, X + hb / 2, X + hb / 2, C.ink3, 13);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(x0, y0, (X + hb) * u, (X + hb) * u);
      label(`x + ${fmt(hb, 1)}`, (X + hb) / 2, -0.45, C.ink3, 14);
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    boxes.forEach((b, i) => { b.style.display = i === S.mode ? "" : "none"; });
    if (S.mode === 0) {
      const { a, b } = S;
      tex(title, `(x + ${a})(x + ${b}) = x^2 + ${a}x + ${b}x + ${a * b} = x^2 + ${a + b}x + ${a * b}`);
      note.innerHTML = `<div>Factorising runs this backwards:</div><div class="k">find two numbers with sum ${a + b} and product ${a * b}</div><div class="k">→ ${a} and ${b}</div>`;
    } else {
      const { B, c } = S, hb = B / 2, k = c - hb * hb;
      const ht = Number.isInteger(hb) ? `${hb}` : `\\tfrac{${B}}{2}`, kt = Number.isInteger(k) ? `${k}` : fmt(k, 2).replace("−", "-");
      tex(title, `x^2 + ${B}x ${c < 0 ? "-" : "+"} ${Math.abs(c)} = \\left(x + ${ht}\\right)^2 ${k < 0 ? "-" : "+"} ${String(kt).replace("-", "")}`);
      note.innerHTML = `<div>Half of ${B} is ${fmt(hb, 1)}; the missing corner is ${fmt(hb * hb, 2)}.</div>`
        + `<div class="k">add it to make a square, subtract it to stay equal</div>`
        + `<div class="k">vertex of y = x² + ${B}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}: (${fmt(-hb, 1)}, ${fmt(k, 2)})</div>`
        + `<div class="k">${k < 0 ? `roots: x = ${fmt(-hb, 1)} ± √${fmt(-k, 2)}` : k === 0 ? `one repeated root: x = ${fmt(-hb, 1)}` : "no real roots: (x + …)² ≥ 0 > −" + fmt(k, 2)}</div>`;
    }
    st.redraw();
  }
  sync();
});
