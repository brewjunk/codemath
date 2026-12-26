/* Homomorphisms: a map phi: G -> H, drawn as arrows you can re-aim, and two tables, phi(ab) and phi(a)phi(b). Cells where they differ turn red. */
CM.register("homom", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const sup = k => k === 1 ? "" : "²";
  // Every group is on indices 0..n-1.
  const Zn = n => ({ tex: `\\mathbb Z_{${n}}`, n, label: i => String(i), op: (a, b) => (a + b) % n });
  const Z5x = { tex: "\\mathbb Z_5^{*}", n: 4, label: i => String([1, 2, 3, 4][i]), op: (a, b) => [1, 2, 3, 4].indexOf([1, 2, 3, 4][a] * [1, 2, 3, 4][b] % 5) };
  const V4 = { tex: "V_4", n: 4, label: i => "eabc"[i], op: (a, b) => a ^ b };
  const D3 = { tex: "D_3", n: 6, label: i => { const k = i % 3, f = i >= 3; return !k && !f ? "e" : `${k ? "r" + sup(k) : ""}${f ? "s" : ""}`; },
    op: (x, y) => { const a = x % 3, f = x >= 3 ? 1 : 0, b = y % 3, g = y >= 3 ? 1 : 0; return ((f + g) % 2) * 3 + ((a + (f ? -b : b)) % 3 + 3) % 3; } };
  const Z2 = Zn(2), Z3 = Zn(3), Z4 = Zn(4), Z6 = Zn(6);
  const PRESETS = [
    { label: "x mod 3", G: Z6, H: Z3, map: [0, 1, 2, 0, 1, 2], tex: "\\mathbb Z_6 \\to \\mathbb Z_3,\\ x \\mapsto x \\bmod 3" },
    { label: "2ˣ mod 5", G: Z4, H: Z5x, map: [0, 1, 3, 2], tex: "\\mathbb Z_4 \\to \\mathbb Z_5^{*},\\ x \\mapsto 2^x \\bmod 5" },
    { label: "sign", G: D3, H: Z2, map: [0, 0, 0, 1, 1, 1], tex: "D_3 \\to \\mathbb Z_2:\\ \\text{rotations} \\mapsto 0,\\ \\text{reflections} \\mapsto 1" },
    { label: "x ↦ 2x", G: Z4, H: Z4, map: [0, 2, 0, 2], tex: "\\mathbb Z_4 \\to \\mathbb Z_4,\\ x \\mapsto 2x" },
    { label: "x ↦ x + 1", G: Z4, H: Z4, map: [1, 2, 3, 0], tex: "\\mathbb Z_4 \\to \\mathbb Z_4,\\ x \\mapsto x + 1" },
    { label: "ℤ₄ → V₄", G: Z4, H: V4, map: [0, 1, 2, 3], tex: "\\mathbb Z_4 \\to V_4,\\ 0, 1, 2, 3 \\mapsto e, a, b, c" },
  ];
  const S = { p: 0, map: PRESETS[0].map.slice(), hover: null };
  const P = () => PRESETS[S.p];

  const stageEl = h("div", { class: "viz-stage" });
  const pC = ui.chips(PRESETS.map(p => ({ label: p.label })), i => { S.p = i; S.map = PRESETS[i].map.slice(); sync(); });
  const reset = h("button", { class: "btn small", type: "button", onclick: () => { S.map = P().map.slice(); sync(); } }, "Reset the map");
  const formula = h("div", { style: "font-size:.95rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Map φ", pC.el, h("p", { class: "k", style: "margin:.4rem 0;font-size:.85rem" }, "Click an element of G to change where φ sends it."), h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, reset)), formula, readout)));

  function analyse() {
    const { G, H } = P(), f = S.map, bad = [];
    for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) if (f[G.op(a, b)] !== H.op(f[a], f[b])) bad.push([a, b]);
    const eH = 0;   // identity is index 0 in every group here
    const ker = [...Array(G.n).keys()].filter(a => f[a] === eH), im = [...new Set(f)].sort((x, y) => x - y);
    return { bad, ker, im, inj: new Set(f).size === G.n, surj: im.length === H.n };
  }

  let L = null;
  function draw(ctx, w, hgt) {
    const { G, H } = P(), f = S.map, A = analyse(), badSet = new Set(A.bad.map(([a, b]) => a * 10 + b));
    // map strip
    const top = 34, gy = top, hy = top + 62, gx = i => 30 + (i + 0.5) * (w - 60) / G.n, hx = i => 30 + (i + 0.5) * (w - 60) / H.n;
    ctx.font = `italic 14px ${C.serif}`; ctx.fillStyle = C.ink3; ctx.textAlign = "left"; ctx.fillText("G", 6, gy + 5); ctx.fillText("H", 6, hy + 5);
    for (let i = 0; i < G.n; i++) {
      const inKer = A.bad.length === 0 && f[i] === 0;
      ctx.strokeStyle = inKer ? C.blue : C.ink3; ctx.lineWidth = inKer ? 2 : 1.2;
      const x0 = gx(i), x1 = hx(f[i]); ctx.beginPath(); ctx.moveTo(x0, gy + 12); ctx.lineTo(x1, hy - 13); ctx.stroke();
      const ang = Math.atan2(hy - 13 - gy - 12, x1 - x0); ctx.beginPath(); ctx.moveTo(x1, hy - 13); ctx.lineTo(x1 - 7 * Math.cos(ang - .4), hy - 13 - 7 * Math.sin(ang - .4)); ctx.lineTo(x1 - 7 * Math.cos(ang + .4), hy - 13 - 7 * Math.sin(ang + .4)); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
    }
    const node = (x, y, t, on, col) => { ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = on ? C.fillBlue : C.paper; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = C.ink; ctx.font = `13px ${C.serif}`; ctx.textAlign = "center"; ctx.fillText(t, x, y + 4.5); };
    for (let i = 0; i < G.n; i++) node(gx(i), gy, G.label(i), A.bad.length === 0 && A.ker.includes(i), C.ink);
    for (let i = 0; i < H.n; i++) node(hx(i), hy, H.label(i), A.im.includes(i), A.im.includes(i) ? C.ink : C.rule);
    L = { gx, gy, n: G.n };
    // two tables
    const ty = hy + 34, n = G.n, cell = Math.max(16, Math.min((w - 36) / (2 * (n + 1)), (hgt - ty - 10) / (n + 1), 40)), tw = cell * (n + 1);
    const ox1 = Math.max(6, (w - 2 * tw - 20) / 2), ox2 = ox1 + tw + 20;
    const table = (ox, title, val) => {
      ctx.font = `italic 13px ${C.serif}`; ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.fillText(title, ox + tw / 2, ty - 6);
      for (let r = -1; r < n; r++) for (let c = -1; c < n; c++) {
        const x = ox + (c + 1) * cell, y = ty + (r + 1) * cell;
        const head = r < 0 || c < 0, bad = !head && badSet.has(r * 10 + c);
        ctx.fillStyle = head ? (r < 0 && c < 0 ? C.paper : C.grid) : bad ? C.fillRed : C.paper; ctx.fillRect(x, y, cell, cell);
        ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, cell, cell);
        const t = r < 0 && c < 0 ? "" : r < 0 ? G.label(c) : c < 0 ? G.label(r) : val(r, c);
        ctx.fillStyle = bad ? C.red : head ? C.ink3 : C.ink; ctx.font = `${Math.min(14, cell * .48)}px ${C.serif}`; ctx.fillText(t, x + cell / 2, y + cell / 2 + 4.5);
      }
    };
    table(ox1, "φ(a·b)", (a, b) => H.label(f[G.op(a, b)]));
    table(ox2, "φ(a)·φ(b)", (a, b) => H.label(H.op(f[a], f[b])));
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", e => {
    if (!L) return; const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (let i = 0; i < L.n; i++) if (Math.hypot(x - L.gx(i), y - L.gy) < 16) { S.map[i] = (S.map[i] + 1) % P().H.n; sync(); return; }
  });

  function sync() {
    const { G, H } = P(), A = analyse(), f = S.map, lab = i => G.label(i), set = (arr, g) => `{${arr.map(i => g.label(i)).join(", ")}}`;
    const same = f.every((v, i) => v === P().map[i]);
    tex(formula, same ? `\\varphi: ${P().tex}` : `\\varphi: ${G.tex} \\to ${H.tex}\\ (\\text{edited})`);
    if (A.bad.length) {
      const [a, b] = A.bad[0];
      readout.innerHTML = `<div><span class="k">homomorphism?</span> <b>no</b>: ${A.bad.length} of ${G.n * G.n} cells disagree</div>` +
        `<div><span class="k">first failure</span> φ(${lab(a)}·${lab(b)}) = φ(${lab(G.op(a, b))}) = ${H.label(f[G.op(a, b)])}, but φ(${lab(a)})·φ(${lab(b)}) = ${H.label(f[a])}·${H.label(f[b])} = ${H.label(H.op(f[a], f[b]))}</div>` +
        `<div class="k">${f[0] !== 0 ? "A homomorphism must send the identity to the identity, and this one doesn't." : "Click elements of G to re-aim the arrows and try to make both tables match."}</div>`;
    } else {
      readout.innerHTML = `<div><span class="k">homomorphism?</span> <b>yes</b>: the two tables agree everywhere</div>` +
        `<div><span class="k">kernel</span> ${set(A.ker, G)} (blue) · <span class="k">image</span> ${set(A.im, H)}</div>` +
        `<div><span class="k">first isomorphism theorem</span> |G| / |ker φ| = ${G.n} / ${A.ker.length} = ${G.n / A.ker.length} = |im φ|</div>` +
        `<div class="k">${A.inj && A.surj ? "Bijective too: an isomorphism. G and H are the same group with renamed elements." : A.inj ? "Injective (the kernel is just the identity), but not onto." : A.surj ? "Onto, but not injective: everything in the kernel collapses to the identity." : "Neither injective nor onto."}</div>`;
    }
    st.redraw();
  }
  sync();
});
