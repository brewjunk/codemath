/* Entropy & information: entropy of a distribution, Huffman coding step by step, and cross-entropy / KL divergence. */
CM.register("entropy", root => {
  const { h, stage, fmt, colors, ui } = CM;
  const C = colors();
  const TEXTS = ["ABRACADABRA", "MISSISSIPPI RIVER", "AAAAAAAB", "ABCDEFGH", "THE QUICK BROWN FOX"];
  const QS = [{ label: "uniform", q: [0.25, 0.25, 0.25, 0.25] }, { label: "q = p", q: null }, { label: "skewed", q: [0.7, 0.1, 0.1, 0.1] }, { label: "reversed", q: null, rev: true }];
  const S = { mode: 0, w: [0.5, 0.25, 0.125, 0.125], t: 0, step: 99, qi: 0 };

  const stageEl = h("div", { class: "viz-stage" });
  const modeC = ui.chips([{ label: "Entropy" }, { label: "Huffman code" }, { label: "Cross-entropy & KL" }], i => { S.mode = i; sync(); });
  const sl = [0, 1, 2, 3].map(k => ui.slider({ label: `w_${k + 1}`, min: 0, max: 1, step: 0.005, value: S.w[k], format: v => v.toFixed(3), onInput: v => { S.w[k] = v; sync(); } }));
  const preC = ui.chips([{ label: "½ ¼ ⅛ ⅛" }, { label: "uniform" }, { label: "certain" }, { label: "0.9 / 0.1" }], i => {
    S.w = [[0.5, 0.25, 0.125, 0.125], [0.25, 0.25, 0.25, 0.25], [1, 0, 0, 0], [0.9, 0.1, 0, 0]][i].slice(); sl.forEach((s, k) => s.set(S.w[k])); sync(); });
  const distBox = h("div", {}, ...ui.section("Distribution p (weights are normalised)", preC.el, ...sl.map(s => s.el)));
  const textC = ui.chips(TEXTS.map(t => ({ label: t })), i => { S.t = i; S.step = 99; sync(); });
  const stepS = ui.slider({ label: "\\text{merges}", min: 0, max: 20, step: 1, value: 20, format: v => String(v), onInput: v => { S.step = v; sync(); } });
  const hufBox = h("div", {}, ...ui.section("Message", textC.el), ...ui.section("Build the tree", stepS.el));
  const qC = ui.chips(QS.map(q => ({ label: q.label })), i => { S.qi = i; sync(); });
  const qBox = h("div", {}, ...ui.section("Model q", qC.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), distBox, qBox, hufBox, readout)));

  const lg = x => Math.log2(x);
  const probs = () => { const t = S.w.reduce((a, b) => a + b, 0) || 1; return S.w.map(w => w / t); };
  const H = p => -p.reduce((t, x) => t + (x > 0 ? x * lg(x) : 0), 0);
  const qOf = p => { const Q = QS[S.qi]; return Q.rev ? p.slice().reverse() : Q.q || p.slice(); };

  // ---- Huffman
  function huffman(text) {
    const cnt = {}; for (const ch of text) cnt[ch] = (cnt[ch] || 0) + 1;
    let id = 0;
    let q = Object.entries(cnt).map(([s, c]) => ({ id: id++, s, c, leaf: true, born: -1 })).sort((a, b) => a.c - b.c || (a.s < b.s ? -1 : 1));
    const leaves = q.slice(), merges = [];
    while (q.length > 1) {
      q.sort((a, b) => a.c - b.c || a.id - b.id);
      const a = q.shift(), b = q.shift(), n = { id: id++, c: a.c + b.c, l: a, r: b, born: merges.length };
      merges.push(n); q.push(n);
    }
    const root = q[0], codes = {};
    const walk = (n, code) => { if (n.leaf) { codes[n.s] = code || "0"; return; } walk(n.l, code + "0"); walk(n.r, code + "1"); };
    walk(root, "");
    return { cnt, leaves, merges, root, codes, total: text.length };
  }

  function drawBars(ctx, w, hgt, p, q) {
    const n = 4, top = 40, bot = hgt - 60, bw = (w - 60) / n, maxS = 6;
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(q ? "blue: p (truth) · amber: q (model)" : "bars: probability p · red dots: surprisal −log₂ p bits (right scale)", 12, 18);
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(30, bot); ctx.lineTo(w - 20, bot); ctx.stroke();
    for (let k = 0; k < n; k++) {
      const x = 40 + k * bw;
      const bar = (v, off, wd, col) => { const hh = (bot - top) * v; ctx.fillStyle = C.paper; ctx.fillRect(x + off, bot - hh, wd, hh); ctx.fillStyle = col; ctx.fillRect(x + off, bot - hh, wd, hh); };
      if (q) { bar(p[k], bw * 0.1, bw * 0.38, C.fillBlue); bar(q[k], bw * 0.5, bw * 0.38, C.fillAmber); ctx.strokeStyle = C.blue; ctx.strokeRect(x + bw * 0.1, bot - (bot - top) * p[k], bw * 0.38, (bot - top) * p[k]); ctx.strokeStyle = C.amber; ctx.strokeRect(x + bw * 0.5, bot - (bot - top) * q[k], bw * 0.38, (bot - top) * q[k]); }
      else { bar(p[k], bw * 0.15, bw * 0.7, C.fillBlue); ctx.strokeStyle = C.blue; ctx.strokeRect(x + bw * 0.15, bot - (bot - top) * p[k], bw * 0.7, (bot - top) * p[k]); }
      ctx.fillStyle = C.ink; ctx.font = `14px ${C.mono}`; ctx.textAlign = "center";
      ctx.fillText(`x${k + 1}`, x + bw / 2, bot + 18);
      ctx.font = `11px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.fillText(p[k].toFixed(3), x + bw / 2, bot + 34);
      if (!q && p[k] > 0) {
        const s = -lg(p[k]), y = bot - (bot - top) * Math.min(s, maxS) / maxS;
        ctx.beginPath(); ctx.arc(x + bw / 2, y, 5, 0, 7); ctx.fillStyle = C.red; ctx.fill();
        ctx.fillText(`${s.toFixed(2)} bits`, x + bw / 2, y - 9);
      }
      ctx.textAlign = "left";
    }
    if (!q) { ctx.fillStyle = C.red; ctx.font = `11px ${C.mono}`; ctx.textAlign = "right"; ctx.fillText(`${maxS} bits`, w - 8, top + 4); ctx.textAlign = "left"; }
  }

  function drawTree(ctx, w, hgt) {
    const T = huffman(TEXTS[S.t]), shown = Math.min(S.step, T.merges.length);
    // layout: leaves in order of a DFS of the final tree
    const order = [], depth = new Map();
    const walk = (n, d) => { depth.set(n.id, d); if (n.leaf) order.push(n); else { walk(n.l, d + 1); walk(n.r, d + 1); } };
    walk(T.root, 0);
    const maxD = Math.max(...depth.values()), pos = new Map(), lw = (w - 40) / order.length;
    order.forEach((n, i) => pos.set(n.id, [20 + lw * (i + 0.5), hgt - 50]));
    const place = n => { if (n.leaf) return pos.get(n.id); const a = place(n.l), b = place(n.r); const p = [(a[0] + b[0]) / 2, 40 + (hgt - 110) * depth.get(n.id) / Math.max(1, maxD)]; pos.set(n.id, p); return p; };
    place(T.root);
    const vis = n => n.leaf || n.born < shown;
    const draw = n => {
      if (n.leaf) return;
      [n.l, n.r].forEach((c, k) => { draw(c); if (vis(n)) { const [x1, y1] = pos.get(n.id), [x2, y2] = pos.get(c.id);
        ctx.strokeStyle = n.born === shown - 1 ? C.red : C.ink3; ctx.lineWidth = n.born === shown - 1 ? 2.4 : 1.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.fillText(String(k), (x1 + x2) / 2 + (k ? 4 : -12), (y1 + y2) / 2); } });
    };
    draw(T.root);
    const node = n => {
      if (!vis(n)) return;
      const [x, y] = pos.get(n.id), r = n.leaf ? 15 : 12;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); if (n.leaf) { ctx.fillStyle = C.fillBlue; ctx.fill(); }
      ctx.strokeStyle = n.born === shown - 1 ? C.red : n.leaf ? C.blue : C.ink3; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.font = `12px ${C.mono}`; ctx.fillText(String(n.c), x, y + 4);
      if (n.leaf) { ctx.font = `bold 13px ${C.mono}`; ctx.fillText(n.s === " " ? "␣" : n.s, x, y + 32); if (shown >= T.merges.length) { ctx.font = `11px ${C.mono}`; ctx.fillStyle = C.blue; ctx.fillText(T.codes[n.s], x, y + 46); } }
      ctx.textAlign = "left";
    };
    const all = []; const col = n => { all.push(n); if (!n.leaf) { col(n.l); col(n.r); } }; col(T.root); all.forEach(node);
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(`Repeatedly merge the two smallest counts (red: the latest merge). Left edge 0, right edge 1.`, 12, 18);
    return T;
  }

  const st = stage(stageEl, (ctx, w, hgt) => {
    if (S.mode === 0) drawBars(ctx, w, hgt, probs(), null);
    else if (S.mode === 2) drawBars(ctx, w, hgt, probs(), qOf(probs()));
    else drawTree(ctx, w, hgt);
  });

  function sync() {
    distBox.style.display = S.mode === 1 ? "none" : ""; qBox.style.display = S.mode === 2 ? "" : "none"; hufBox.style.display = S.mode === 1 ? "" : "none";
    const p = probs();
    if (S.mode === 0) {
      const Hp = H(p);
      readout.innerHTML = `<div><span class="k">H(p)</span> = −Σ p log₂ p = <b>${Hp.toFixed(4)}</b> bits</div>` +
        `<div><span class="k">maximum</span> log₂ 4 = 2 bits (uniform) · <span class="k">minimum</span> 0 (certain)</div>` +
        `<div class="k">Entropy is the average surprisal: rare outcomes carry many bits, and roughly the least average number of yes/no questions (or bits per symbol) needed.</div>`;
    } else if (S.mode === 2) {
      const q = qOf(p), Hp = H(p);
      let ce = 0, bad = false;
      p.forEach((x, k) => { if (x > 0) { if (q[k] <= 0) bad = true; else ce -= x * lg(q[k]); } });
      readout.innerHTML = `<div><span class="k">H(p)</span> ${Hp.toFixed(4)} bits</div>` +
        `<div><span class="k">cross-entropy H(p, q)</span> ${bad ? "∞" : ce.toFixed(4)} bits</div>` +
        `<div><span class="k">KL divergence D(p‖q)</span> = H(p, q) − H(p) = <b>${bad ? "∞" : (ce - Hp).toFixed(4)}</b> bits</div>` +
        `<div class="k">${bad ? "q gives probability 0 to an outcome that happens, so the model is infinitely surprised." : "Coding with the wrong model q costs D(p‖q) extra bits per symbol. It's 0 exactly when q = p."}</div>`;
    } else {
      const T = huffman(TEXTS[S.t]), n = T.total, syms = Object.keys(T.cnt);
      stepS.el.querySelector("input").max = T.merges.length;
      S.step = Math.min(S.step, T.merges.length); stepS.set(S.step);
      const Hs = -syms.reduce((t, s) => t + (T.cnt[s] / n) * lg(T.cnt[s] / n), 0);
      const L = syms.reduce((t, s) => t + (T.cnt[s] / n) * T.codes[s].length, 0);
      const kraft = syms.reduce((t, s) => t + 2 ** -T.codes[s].length, 0), fixed = Math.max(1, Math.ceil(lg(syms.length)));
      const done = S.step >= T.merges.length;
      readout.innerHTML = (done ? `<div><span class="k">codes</span> ${syms.sort((a, b) => T.cnt[b] - T.cnt[a]).map(s => `${s === " " ? "␣" : s}=${T.codes[s]}`).join(" ")}</div>` +
          `<div><span class="k">average length</span> ${L.toFixed(3)} bits/symbol · <span class="k">entropy</span> ${Hs.toFixed(3)} · <span class="k">fixed-width</span> ${fixed}</div>` +
          `<div><span class="k">Kraft sum</span> Σ2^(−ℓ) = ${fmt(kraft, 4)}</div>` +
          `<div class="k">H ≤ L < H + 1, and no prefix code does better than Huffman's.</div>`
        : `<div><span class="k">merge</span> ${S.step} of ${T.merges.length}</div><div class="k">Each merge joins the two lightest trees. When one tree remains, read each code from the root down.</div>`);
    }
    st.redraw();
  }
  sync();
});
