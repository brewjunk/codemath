/* Structural induction & invariants: grow a full binary tree by its constructor and watch the invariants hold; step through loops with an invariant and a decreasing variant. */
CM.register("structind", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const LOOPS = [
    { name: "Sum of an array", init: () => ({ a: [3, 1, 4, 1, 5, 9, 2, 6], i: 0, s: 0 }),
      done: v => v.i >= v.a.length, step: v => ({ ...v, s: v.s + v.a[v.i], i: v.i + 1 }),
      inv: v => v.s === v.a.slice(0, v.i).reduce((x, y) => x + y, 0), invTex: "s = a[0] + … + a[i − 1]", variant: v => v.a.length - v.i, varTex: "n − i",
      show: v => `i = ${v.i}, s = ${v.s}`, post: v => `s = ${v.s}, the sum of all ${v.a.length} entries` },
    { name: "Euclid's gcd", init: () => ({ a: 252, b: 105, a0: 252, b0: 105 }),
      done: v => v.b === 0, step: v => ({ ...v, a: v.b, b: v.a % v.b }),
      inv: v => gcd(v.a, v.b) === gcd(v.a0, v.b0), invTex: "gcd(a, b) = gcd(252, 105)", variant: v => v.b, varTex: "b",
      show: v => `a = ${v.a}, b = ${v.b}`, post: v => `b = 0, so gcd(252, 105) = gcd(${v.a}, 0) = ${v.a}` },
    { name: "Binary search", init: () => ({ a: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], t: 23, lo: 0, hi: 10 }),
      done: v => v.hi - v.lo <= 1, step: v => { const m = (v.lo + v.hi) >> 1; return v.a[m] <= v.t ? { ...v, lo: m } : { ...v, hi: m }; },
      inv: v => v.a[v.lo] <= v.t && (v.hi === v.a.length || v.t < v.a[v.hi]), invTex: "a[lo] ≤ 23 < a[hi]", variant: v => v.hi - v.lo, varTex: "hi − lo",
      show: v => `lo = ${v.lo}, hi = ${v.hi}`, post: v => `hi − lo = 1 and a[lo] = ${v.a[v.lo]} ≤ 23 < a[hi], so 23 ${v.a[v.lo] === 23 ? `is at index ${v.lo}` : "is absent"}` },
    { name: "Fast power", init: () => ({ x: 3, n: 13, r: 1, b: 3, e: 13 }),
      done: v => v.e === 0, step: v => (v.e % 2 ? { ...v, r: v.r * v.b, e: v.e - 1 } : { ...v, b: v.b * v.b, e: v.e / 2 }),
      inv: v => v.r * v.b ** v.e === v.x ** v.n, invTex: "r · bᵉ = 3¹³", variant: v => v.e, varTex: "e",
      show: v => `r = ${v.r}, b = ${v.b}, e = ${v.e}`, post: v => `e = 0, so r = 3¹³ = ${v.r}` },
  ];
  function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }

  const S = { mode: 0, tree: { leaf: true }, loop: 0, trace: [] };
  const stageEl = h("div", { class: "viz-stage" });
  const modeC = ui.chips([{ label: "Full binary trees" }, { label: "Loop invariants" }], i => { S.mode = i; sync(); });
  const resetT = h("button", { class: "btn small", type: "button", onclick: () => { S.tree = { leaf: true }; sync(); } }, "Back to one leaf");
  const randT = h("button", { class: "btn small primary", type: "button", onclick: () => { grow(S.tree, 6); sync(); } }, "Grow 6 at random");
  const treeBox = h("div", {}, ...ui.section("Constructor: replace a leaf by a node with two leaves", h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, randT, resetT)));
  const loopC = ui.chips(LOOPS.map(l => ({ label: l.name })), i => { S.loop = i; reset(); sync(); });
  const stepB = h("button", { class: "btn small primary", type: "button", onclick: () => { const L = LOOPS[S.loop], v = S.trace[S.trace.length - 1]; if (!L.done(v)) S.trace.push(L.step(v)); sync(); } }, "Step");
  const runB = h("button", { class: "btn small", type: "button", onclick: () => { const L = LOOPS[S.loop]; let k = 0; while (!L.done(S.trace[S.trace.length - 1]) && k++ < 50) S.trace.push(L.step(S.trace[S.trace.length - 1])); sync(); } }, "Run to the end");
  const rstB = h("button", { class: "btn small", type: "button", onclick: () => { reset(); sync(); } }, "Reset");
  const loopBox = h("div", {}, ...ui.section("Algorithm", loopC.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, stepB, runB, rstB)));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), treeBox, loopBox, readout)));

  const reset = () => { S.trace = [LOOPS[S.loop].init()]; };
  reset();
  const leaves = t => (t.leaf ? [t] : [...leaves(t.l), ...leaves(t.r)]);
  const count = t => (t.leaf ? { L: 1, I: 0, h: 0 } : (() => { const a = count(t.l), b = count(t.r); return { L: a.L + b.L, I: a.I + b.I + 1, h: 1 + Math.max(a.h, b.h) }; })());
  const expand = t => { delete t.leaf; t.l = { leaf: true }; t.r = { leaf: true }; t.fresh = true; };
  function grow(t, k) {
    for (let i = 0; i < k; i++) {
      const ls = leaves(t).filter(n => depthOf(t, n) < 5);
      if (!ls.length) return;
      expand(ls[Math.floor(Math.random() * ls.length)]);
    }
  }
  function depthOf(t, n, d = 0) { if (t === n) return d; if (t.leaf) return -1; const a = depthOf(t.l, n, d + 1); return a >= 0 ? a : depthOf(t.r, n, d + 1); }

  let hitList = [];
  function drawTree(ctx, w, hgt) {
    const order = leaves(S.tree), c = count(S.tree), dy = Math.min(70, (hgt - 90) / Math.max(1, c.h));
    const xs = new Map(); order.forEach((n, i) => xs.set(n, 20 + (w - 40) * (i + 0.5) / order.length));
    const pos = new Map();
    const place = (t, d) => { if (t.leaf) { pos.set(t, [xs.get(t), 50 + d * dy]); return; } place(t.l, d + 1); place(t.r, d + 1); pos.set(t, [(pos.get(t.l)[0] + pos.get(t.r)[0]) / 2, 50 + d * dy]); };
    place(S.tree, 0);
    const edges = t => { if (t.leaf) return; [t.l, t.r].forEach(ch => { const [x1, y1] = pos.get(t), [x2, y2] = pos.get(ch); ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); edges(ch); }); };
    edges(S.tree);
    hitList = [];
    const r = Math.max(6, Math.min(13, (w - 40) / order.length / 2.6));
    pos.forEach(([x, y], n) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
      if (n.leaf) { ctx.fillStyle = C.fillBlue; ctx.fill(); ctx.strokeStyle = C.blue; hitList.push([x, y, r, n]); } else ctx.strokeStyle = C.ink;
      ctx.lineWidth = n.leaf ? 1.6 : 2; ctx.stroke();
      if (!n.leaf) { ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); }
    });
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(w < 520 ? "Tap a leaf (blue) to split it." : "Click a leaf (blue) to apply the constructor: it becomes a node with two new leaves.", 12, 18);
  }
  const ROW = 22;
  function drawLoop(ctx, w, hgt) {
    const L = LOOPS[S.loop], tr = S.trace, x0 = 14;
    ctx.font = `13px ${C.mono}`; ctx.fillStyle = C.ink3;
    ctx.fillText(`invariant: ${L.invTex}`, x0, 22); ctx.fillText(`variant (must decrease, ≥ 0): ${L.varTex}`, x0, 40);
    const cols = [x0, x0 + 46, Math.min(w * 0.62, x0 + 330), Math.min(w * 0.62, x0 + 330) + 56];
    ctx.fillStyle = C.ink; ctx.font = `bold 12px ${C.mono}`;
    ["step", "state", "inv", L.varTex].forEach((t, k) => ctx.fillText(t, cols[k], 70));
    ctx.strokeStyle = C.rule; ctx.beginPath(); ctx.moveTo(x0, 78); ctx.lineTo(w - 14, 78); ctx.stroke();
    const maxRows = Math.floor((hgt - 130) / ROW), start = Math.max(0, tr.length - maxRows);
    tr.slice(start).forEach((v, j) => {
      const k = start + j, y = 96 + j * ROW, last = k === tr.length - 1;
      if (last) { ctx.fillStyle = C.fillAmber; ctx.fillRect(x0 - 4, y - 15, w - 20, ROW); }
      ctx.font = `13px ${C.mono}`; ctx.fillStyle = C.ink;
      ctx.fillText(String(k), cols[0], y); ctx.fillText(L.show(v), cols[1], y);
      const ok = L.inv(v); ctx.fillStyle = ok ? C.green : C.red; ctx.fillText(ok ? "✓" : "✗", cols[2], y);
      ctx.fillStyle = C.ink; ctx.fillText(String(L.variant(v)), cols[3], y);
    });
    const v = tr[tr.length - 1];
    if (L.done(v)) { ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(`Loop exits. Invariant + exit condition: ${L.post(v)}.`, x0, Math.min(hgt - 16, 96 + Math.min(tr.length, maxRows) * ROW + 10)); }
  }

  const st = stage(stageEl, (ctx, w, hgt) => (S.mode === 0 ? drawTree : drawLoop)(ctx, w, hgt));
  st.canvas.addEventListener("click", ev => {
    if (S.mode !== 0) return;
    const rc = st.canvas.getBoundingClientRect(), x = ev.clientX - rc.left, y = ev.clientY - rc.top;
    const hit = hitList.find(([px, py, r]) => Math.hypot(px - x, py - y) < r + 6);
    if (hit && depthOf(S.tree, hit[3]) < 6) { expand(hit[3]); sync(); }
  });

  function sync() {
    treeBox.style.display = S.mode === 0 ? "" : "none"; loopBox.style.display = S.mode === 1 ? "" : "none";
    if (S.mode === 0) {
      const c = count(S.tree), n = c.L + c.I;
      readout.innerHTML = `<div><span class="k">leaves</span> L = ${c.L} · <span class="k">internal</span> I = ${c.I} · <span class="k">nodes</span> ${n} · <span class="k">height</span> h = ${c.h}</div>` +
        `<div><span class="k">L = I + 1</span> ${c.L === c.I + 1 ? "✓" : "✗"} · <span class="k">L ≤ 2ʰ</span> ${c.L} ≤ ${2 ** c.h} ✓ · <span class="k">nodes = 2L − 1</span> ${2 * c.L - 1} ✓</div>` +
        `<div class="k">Base: one leaf has L = 1, I = 0. Step: the constructor adds one internal node and a net one leaf (two new, one gone), so L = I + 1 survives. That's structural induction.</div>`;
    } else {
      const L = LOOPS[S.loop], tr = S.trace, v = tr[tr.length - 1];
      stepB.disabled = L.done(v);
      readout.innerHTML = `<div><span class="k">initialisation</span> the invariant holds before the loop ✓</div>` +
        `<div><span class="k">maintenance</span> each step keeps it ${tr.every(L.inv) ? "✓" : "✗"}</div>` +
        `<div><span class="k">termination</span> the variant ${L.varTex} is a whole number that drops every step, so the loop must stop</div>` +
        `<div class="k">${L.done(v) ? `Done after ${tr.length - 1} steps.` : "Press Step and watch the invariant stay true while the variant falls."}</div>`;
    }
    st.redraw();
  }
  sync();
});
