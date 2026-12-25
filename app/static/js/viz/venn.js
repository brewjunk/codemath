/* Sets: shade any expression in A, B, C on a three-circle Venn diagram; compare two expressions. */
CM.register("venn", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();

  // Region = bitmask over (A, B, C). 8 regions incl. outside-everything (0).
  // ---------- expression parser: ∪ ∩ − Δ ' (complement) ----------
  const TOK = [[/^(∪|u(?![a-z])|\+|\|)/, "or"], [/^(∩|n(?![a-z])|&|\*)/, "and"], [/^(−|-|\\)/, "minus"], [/^(Δ|\^|xor\b)/, "sym"],
    [/^('|ᶜ)/, "comp"], [/^(~|¬|!)/, "pre"], [/^\(/, "("], [/^\)/, ")"], [/^[ABC]/, "set"], [/^(U|Ω)/, "U"], [/^(∅|\{\})/, "E"]];
  function parse(src) {
    const t = []; let s = src.trim();
    while (s.length) {
      s = s.replace(/^\s+/, ""); if (!s) break;
      const m = TOK.find(([re]) => re.test(s)); if (!m) throw new Error(`Unexpected “${s[0]}”`);
      const tx = s.match(m[0])[0]; t.push({ k: m[1], v: tx }); s = s.slice(tx.length);
    }
    let i = 0; const pk = () => t[i]?.k;
    // precedence: ∪ / − / Δ (left) < ∩ < complement
    const expr = () => { let a = term(); while (["or", "minus", "sym"].includes(pk())) { const op = t[i++].k; a = { op, a, b: term() }; } return a; };
    const term = () => { let a = fac(); while (pk() === "and") { i++; a = { op: "and", a, b: fac() }; } return a; };
    const fac = () => {
      let a;
      if (pk() === "pre") { i++; return { op: "comp", a: fac() }; }
      if (pk() === "(") { i++; a = expr(); if (pk() !== ")") throw new Error("Missing “)”"); i++; }
      else if (pk() === "set") a = { op: "set", v: t[i++].v };
      else if (pk() === "U") { i++; a = { op: "U" }; }
      else if (pk() === "E") { i++; a = { op: "E" }; }
      else throw new Error(i < t.length ? `Unexpected “${t[i].v}”` : "Expression ends too soon");
      while (pk() === "comp") { i++; a = { op: "comp", a }; }
      return a;
    };
    if (!t.length) throw new Error("Type an expression");
    const e = expr(); if (i < t.length) throw new Error(`Unexpected “${t[i].v}”`); return e;
  }
  const IDX = { A: 4, B: 2, C: 1 };
  const inSet = (e, r) => {
    switch (e.op) {
      case "set": return !!(r & IDX[e.v]); case "U": return true; case "E": return false;
      case "comp": return !inSet(e.a, r); case "or": return inSet(e.a, r) || inSet(e.b, r);
      case "and": return inSet(e.a, r) && inSet(e.b, r); case "minus": return inSet(e.a, r) && !inSet(e.b, r);
      case "sym": return inSet(e.a, r) !== inSet(e.b, r);
    }
  };
  const regionsOf = e => [0, 1, 2, 3, 4, 5, 6, 7].filter(r => inSet(e, r));

  const PRESETS = [["A ∪ B", ""], ["A ∩ B", ""], ["A − B", ""], ["(A ∪ B)'", "A' ∩ B'"], ["A ∩ (B ∪ C)", "(A ∩ B) ∪ (A ∩ C)"], ["A Δ B", ""], ["A − (B ∩ C)", "(A − B) ∪ (A − C)"], ["A ∪ B ∩ C", "(A ∪ B) ∩ C"]];
  const S = { a: PRESETS[0][0], b: "", picked: new Set(), hide: false };

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Click regions to shade your own guess"));
  const mkIn = (v, ph) => h("input", { type: "text", value: v, placeholder: ph, spellcheck: "false", style: "width:100%;font-family:var(--mono);font-size:1rem;padding:.45rem .6rem" });
  const inA = mkIn(S.a, ""), inB = mkIn(S.b, "optional: compare with…");
  let last = inA; [inA, inB].forEach(el => { el.addEventListener("focus", () => last = el); el.addEventListener("input", () => sync()); });
  const keys = h("div", { class: "chips" }, ...["∪", "∩", "−", "Δ", "'", "(", ")", "A", "B", "C"].map(sym => h("button", {
    class: "chip", type: "button", onmousedown: e => e.preventDefault(),
    onclick: () => { const el = last, p = el.selectionStart ?? el.value.length; el.value = el.value.slice(0, p) + sym + el.value.slice(el.selectionEnd ?? p); el.focus(); el.selectionStart = el.selectionEnd = p + sym.length; sync(); },
  }, sym)));
  const presets = ui.chips(PRESETS.map(([a, b]) => ({ label: b ? `${a} = ${b}?` : a })), i => { inA.value = PRESETS[i][0]; inB.value = PRESETS[i][1]; S.picked.clear(); sync(); });
  const clear = h("button", { class: "btn small ghost", type: "button", onclick: () => { S.picked.clear(); sync(); } }, "Clear my shading");
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.5" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Expression", inA), ...ui.section("Compare with", inB),
    ...ui.section("Insert", keys, h("div", { class: "k", style: "font-size:.8rem;margin-top:.3rem" }, "Or type: u n - ^ ' ( )")),
    ...ui.section("Examples", presets.el),
    ...ui.section("Test yourself", ui.toggle("Hide the answer, then click regions", false, v => { S.hide = v; S.picked.clear(); sync(); }), clear), readout)));

  let geo = null;
  function draw(ctx, w, hgt) {
    const r = Math.min(w * 0.2, hgt * 0.3), cx = w / 2, cy = hgt / 2 + r * 0.12;
    const cs = { A: [cx - r * 0.58, cy - r * 0.38], B: [cx + r * 0.58, cy - r * 0.38], C: [cx, cy + r * 0.62] };
    geo = { r, cs, box: [cx - r * 2.3, cy - r * 1.75, r * 4.6, r * 3.35] };
    const [bx, by, bw, bh] = geo.box;
    const regA = S.ea && !S.hide ? regionsOf(S.ea) : [], regB = S.eb ? regionsOf(S.eb) : [];
    // Shade by testing region membership on a fine grid of cells.
    const step = 2;
    for (let y = by; y < by + bh; y += step) {
      for (let x = bx; x < bx + bw; x += step) {
        const reg = regionAt(x, y);
        const inA_ = regA.includes(reg), inB_ = regB.includes(reg), mine = S.picked.has(reg);
        if (!inA_ && !inB_ && !mine) continue;
        ctx.fillStyle = mine && !inA_ ? C.fillAmber : inA_ && S.eb && !inB_ ? C.fillRed : C.fillBlue;
        ctx.fillRect(x, y, step, step);
      }
    }
    // Hatch the regions of B so the comparison is visible
    if (S.eb && !S.hide) {
      ctx.save(); ctx.beginPath();
      for (let y = by; y < by + bh; y += 4) for (let x = bx; x < bx + bw; x += 4) if (regB.includes(regionAt(x, y)) && (x + y) % 12 < 4) ctx.rect(x, y, 2, 2);
      ctx.fillStyle = C.purple; ctx.globalAlpha = .45; ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = C.ink3; ctx.font = `italic 15px ${C.serif}`; ctx.fillText("U", bx + 8, by + 18);
    for (const [k, [x, y]] of Object.entries(cs)) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `italic bold 20px ${C.serif}`; ctx.textAlign = "center";
      const lx = x + (k === "A" ? -r * 0.95 : k === "B" ? r * 0.95 : -r * 0.95), ly = y + (k === "C" ? r * 0.85 : -r * 0.85);
      ctx.fillText(k, lx, ly); ctx.textAlign = "left";
    }
  }
  function regionAt(x, y) {
    const { r, cs } = geo; let m = 0;
    if (Math.hypot(x - cs.A[0], y - cs.A[1]) < r) m |= 4;
    if (Math.hypot(x - cs.B[0], y - cs.B[1]) < r) m |= 2;
    if (Math.hypot(x - cs.C[0], y - cs.C[1]) < r) m |= 1;
    return m;
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    if (!geo) return;
    const b = st.canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, [bx, by, bw, bh] = geo.box;
    if (x < bx || y < by || x > bx + bw || y > by + bh) return;
    const reg = regionAt(x, y); S.picked.has(reg) ? S.picked.delete(reg) : S.picked.add(reg); sync();
  });

  const NAME = r => r === 0 ? "outside all three" : ["A", "B", "C"].filter((_, j) => r & [4, 2, 1][j]).join("∩") + " only";
  function sync() {
    S.ea = S.eb = null;
    try { S.ea = parse(inA.value); inA.style.borderColor = ""; } catch (err) { inA.style.borderColor = "var(--v-red)"; readout.innerHTML = `<div style="color:var(--v-red)">${err.message}</div>`; st.redraw(); return; }
    if (inB.value.trim()) { try { S.eb = parse(inB.value); inB.style.borderColor = ""; } catch (err) { inB.style.borderColor = "var(--v-red)"; readout.innerHTML = `<div style="color:var(--v-red)">${err.message}</div>`; st.redraw(); return; } }
    const ra = regionsOf(S.ea);
    let msg = S.hide ? `<div class="k">Answer hidden: shade the regions you think belong to the set.</div>` : `<div>Shaded: ${ra.length ? ra.length + " of 8 regions" : "nothing (the empty set)"}.</div>`;
    if (S.eb && !S.hide) {
      const rb = regionsOf(S.eb), same = ra.length === rb.length && ra.every(r => rb.includes(r));
      msg += same ? `<div style="color:var(--v-green);margin-top:.35rem"><b>Equal sets.</b> Both expressions cover exactly the same regions, so this is an identity.</div>`
        : `<div style="color:var(--v-red);margin-top:.35rem"><b>Different sets.</b> They disagree on: ${[0, 1, 2, 3, 4, 5, 6, 7].filter(r => ra.includes(r) !== rb.includes(r)).map(NAME).join("; ")}. (Red: only in the first; dots: the second.)</div>`;
    }
    if (S.picked.size) {
      const mine = [...S.picked], ok = mine.length === ra.length && mine.every(r => ra.includes(r));
      msg += ok ? `<div style="color:var(--v-green);margin-top:.35rem">Your shading matches!</div>` : `<div class="k" style="margin-top:.35rem">Your shading (amber) doesn't match yet.</div>`;
    }
    readout.innerHTML = msg;
    st.redraw();
  }
  sync();
});
