/* Diagonalisation & Markov chains: iterate a distribution to the steady state; watch Aⁿv swing onto the dominant eigenvector. */
CM.register("markov", root => {
  const { h, stage, draggable, fmt, colors, tex, plot, ui } = CM;
  const C = colors();
  const CHAINS = [
    { name: "Weather", states: ["Sunny", "Cloudy", "Rainy"], P: [[0.7, 0.2, 0.1], [0.3, 0.4, 0.3], [0.2, 0.4, 0.4]] },
    { name: "Web surfer", states: ["Home", "Blog", "Shop"], P: [[0.1, 0.6, 0.3], [0.5, 0.2, 0.3], [0.6, 0.1, 0.3]] },
    { name: "Two-state", states: ["A", "B"], P: [[0.9, 0.1], [0.5, 0.5]] },
  ];
  const S = { mode: 0, chain: 0, start: 0, n: 0, playing: false, timer: null, A: [[1.2, 0.3], [0.6, 0.9]], v: [-1.2, 1.6], k: 0 };

  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, ""));
  const hint = stageEl.firstChild;
  const modeChips = ui.chips([{ label: "Markov chain" }, { label: "Matrix powers" }], i => { S.mode = i; stop(); S.n = S.k = 0; sync(); });
  const chainChips = ui.chips(CHAINS.map(c => ({ label: c.name })), i => { S.chain = i; S.start = 0; S.n = 0; stop(); sync(); });
  const startChips = h("div");
  const stepBtn = h("button", { class: "btn small primary", type: "button", onclick: () => { S.mode ? S.k++ : S.n++; sync(); } }, "Step");
  const playBtn = h("button", { class: "btn small", type: "button", onclick: () => S.timer ? stop() : play() }, "▶ Run");
  const resetBtn = h("button", { class: "btn small ghost", type: "button", onclick: () => { stop(); S.n = S.k = 0; sync(); } }, "Reset");
  const presetA = ui.chips([{ label: "λ = 1.5, 0.6" }, { label: "λ = 1, 0.5" }, { label: "λ = 0.9, 0.4" }], i => {
    S.A = [[[1.2, 0.3], [0.6, 0.9]], [[0.75, 0.25], [0.25, 0.75]], [[0.6, 0.3], [0.2, 0.7]]][i]; S.k = 0; sync();
  });
  const chainBox = h("div", { style: "display:grid;gap:.5rem" }, chainChips.el, h("div", { class: "k", style: "font-size:.8rem" }, "Start in state:"), startChips);
  const powBox = h("div", { style: "display:grid;gap:.5rem" }, presetA.el);
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Chain", chainBox), ...ui.section("Matrix", powBox),
    ...ui.section("Iterate", h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, stepBtn, playBtn, resetBtn)),
    ...ui.section("Algebra", formula), readout)));

  function play() { playBtn.textContent = "❚❚ Pause"; S.timer = setInterval(() => { if (S.mode ? S.k >= 12 : S.n >= 30) { stop(); return; } S.mode ? S.k++ : S.n++; sync(); }, 450); }
  function stop() { clearInterval(S.timer); S.timer = null; playBtn.textContent = "▶ Run"; }

  // distribution after n steps (row vector times P^n)
  function dist(n) { const ch = CHAINS[S.chain]; let x = ch.states.map((_, i) => i === S.start ? 1 : 0); for (let k = 0; k < n; k++) x = x.map((_, j) => x.reduce((a, xi, i) => a + xi * ch.P[i][j], 0)); return x; }
  function stationary() { // solve π P = π, Σπ = 1 by power iteration (chains here are regular)
    let x = dist(0).map(() => 1 / CHAINS[S.chain].states.length); const P = CHAINS[S.chain].P;
    for (let k = 0; k < 2000; k++) x = x.map((_, j) => x.reduce((a, xi, i) => a + xi * P[i][j], 0));
    return x;
  }
  function eig2(A) { const [[a, b], [c, d]] = A, tr = a + d, dt = a * d - b * c, disc = Math.sqrt(Math.max(0, tr * tr / 4 - dt)); const l1 = tr / 2 + disc, l2 = tr / 2 - disc; const vec = l => Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : (l === a ? [1, 0] : [0, 1]); return [[l1, vec(l1)], [l2, vec(l2)]]; }
  const mul = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];

  let P = null;
  function draw(ctx, w, hgt) {
    if (S.mode === 0) {
      const ch = CHAINS[S.chain], n = ch.states.length, x = dist(S.n), pi = stationary();
      const cx = w * 0.36, cy = hgt * 0.52, R = Math.min(w * 0.24, hgt * 0.32);
      const pos = ch.states.map((_, i) => n === 2 ? [cx + (i ? 1 : -1) * R * 0.8, cy] : [cx + R * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 3), cy + R * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 3)]);
      // edges
      ch.P.forEach((row, i) => row.forEach((p, j) => {
        if (p <= 0) return;
        ctx.strokeStyle = C.ink3; ctx.fillStyle = C.ink2; ctx.lineWidth = 0.6 + 4 * p;
        if (i === j) { const [X, Y] = pos[i], ang = Math.atan2(Y - cy, X - cx) || (i ? 0 : Math.PI); ctx.beginPath(); ctx.arc(X + Math.cos(ang) * 40, Y + Math.sin(ang) * 40, 16, 0, 7); ctx.stroke(); ctx.font = `11px ${C.mono}`; ctx.fillText(fmt(p, 2), X + Math.cos(ang) * 62 - 10, Y + Math.sin(ang) * 62 + 4); return; }
        const [x1, y1] = pos[i], [x2, y2] = pos[j], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny), off = 26;
        const qx = mx + nx / L * off, qy = my + ny / L * off;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(qx, qy, x2, y2); ctx.stroke();
        // arrow head near target
        const t = 0.72, ax = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * qx + t * t * x2, ay = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * qy + t * t * y2;
        const dx = 2 * (1 - t) * (qx - x1) + 2 * t * (x2 - qx), dy = 2 * (1 - t) * (qy - y1) + 2 * t * (y2 - qy), a = Math.atan2(dy, dx);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 9 * Math.cos(a - .45), ay - 9 * Math.sin(a - .45)); ctx.lineTo(ax - 9 * Math.cos(a + .45), ay - 9 * Math.sin(a + .45)); ctx.fill();
        ctx.font = `11px ${C.mono}`; ctx.fillText(fmt(p, 2), qx + nx / L * 4 - 10, qy + ny / L * 4 + 4);
      }));
      // nodes sized by probability
      pos.forEach(([X, Y], i) => {
        ctx.beginPath(); ctx.arc(X, Y, 26, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, 26, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * x[i]); ctx.closePath(); ctx.fillStyle = C.fillBlue; ctx.fill();
        ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.font = `600 12px ${C.serif}`; ctx.fillText(ch.states[i], X, Y + 4); ctx.textAlign = "left";
      });
      // bars: current vs stationary
      const bx = w * 0.7, bw = w * 0.26, bh = Math.min(28, hgt / (n * 2.6));
      ctx.font = `italic 12px ${C.serif}`; ctx.fillStyle = C.ink3; ctx.fillText(`after ${S.n} step${S.n === 1 ? "" : "s"}`, bx, cy - n * bh * 1.4 - 10);
      ch.states.forEach((s, i) => {
        const y = cy - n * bh * 1.4 + i * bh * 2.8;
        ctx.fillStyle = C.ink; ctx.font = `12px ${C.serif}`; ctx.fillText(s, bx, y + 4);
        ctx.fillStyle = C.fillBlue; ctx.fillRect(bx, y + 8, bw * x[i], bh); ctx.strokeStyle = C.blue; ctx.lineWidth = 1; ctx.strokeRect(bx, y + 8, bw * x[i], bh);
        ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + bw * pi[i], y + 4); ctx.lineTo(bx + bw * pi[i], y + 12 + bh); ctx.stroke();
        ctx.fillStyle = C.ink2; ctx.font = `11px ${C.mono}`; ctx.fillText(fmt(x[i], 3), bx + bw * x[i] + 4, y + 8 + bh * 0.7);
      });
      return;
    }
    P = plot(ctx, w, hgt, { xr: [-5, 5], yr: [-5 * hgt / w, 5 * hgt / w] });
    P.grid();
    const [[l1, e1], [l2, e2]] = eig2(S.A);
    [[e1, C.green, `λ₁ = ${fmt(l1, 3)}`], [e2, C.amber, `λ₂ = ${fmt(l2, 3)}`]].forEach(([e, col, lab]) => { const L = 20 / Math.hypot(...e); P.line(-e[0] * L, -e[1] * L, e[0] * L, e[1] * L, col, 1.6, [6, 4]); P.text(lab, e[0] / Math.hypot(...e) * 3.6, e[1] / Math.hypot(...e) * 3.6, col, { dx: 6 }); });
    let v = S.v.slice(), pts = [v];
    for (let k = 0; k < S.k; k++) { v = mul(S.A, v); pts.push(v); }
    ctx.strokeStyle = C.red; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(P.sx(p[0]), P.sy(p[1])) : ctx.moveTo(P.sx(p[0]), P.sy(p[1]))); ctx.stroke(); ctx.setLineDash([]);
    pts.forEach((p, k) => P.dot(p[0], p[1], k === pts.length - 1 ? C.red : C.ink3, k === pts.length - 1 ? 6 : 3.5));
    P.text(S.k ? `A${sup(S.k)}v` : "v", pts[pts.length - 1][0], pts[pts.length - 1][1], C.red, { dx: 8, dy: -8 });
  }
  const sup = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const st = stage(stageEl, draw);
  draggable(st.canvas, () => P && S.mode === 1 && S.k === 0 ? [{ hit: (x, y) => Math.hypot(x - P.sx(S.v[0]), y - P.sy(S.v[1])) < 14, move: (x, y) => { S.v = [Math.round(P.wx(x) * 4) / 4, Math.round(P.wy(y) * 4) / 4]; } }] : [], () => sync());

  function sync() {
    chainBox.hidden = chainBox.previousElementSibling.hidden = S.mode !== 0;
    powBox.hidden = powBox.previousElementSibling.hidden = S.mode !== 1;
    hint.textContent = S.mode === 0 ? "Pie fill = probability of being in each state" : "Drag v (before stepping), then step: Aᵏv lines up with the dominant eigenvector";
    const ch = CHAINS[S.chain], f = v => fmt(v, 3).replace("−", "-");
    startChips.innerHTML = ""; startChips.append(ui.chips(ch.states.map(s => ({ label: s })), i => { S.start = i; S.n = 0; sync(); }, S.start).el);
    if (S.mode === 0) {
      const x = dist(S.n), pi = stationary();
      tex(formula, `\\begin{aligned} T &= \\begin{pmatrix}${ch.P.map(r => r.map(f).join(" & ")).join("\\\\")}\\end{pmatrix} \\\\ \\pi T &= \\pi \\\\ \\pi &\\approx (${pi.map(v => fmt(v, 2)).join(",\\ ")}) \\end{aligned}`, true);
      const gap = Math.max(...x.map((v, i) => Math.abs(v - pi[i])));
      readout.innerHTML = `<div><span class="k">x${sub(S.n)} = x₀Tⁿ</span> (${x.map(v => fmt(v, 3)).join(", ")})</div>` +
        `<div><span class="k">distance to steady state</span> ${gap.toExponential(2)}</div>` +
        `<div class="k">Green marks: the stationary distribution π, the left eigenvector for λ = 1. Every start converges to it.</div>`;
    } else {
      const [[l1, e1], [l2, e2]] = eig2(S.A), n1 = Math.hypot(...e1), n2 = Math.hypot(...e2);
      tex(formula, `\\begin{aligned} A &= \\begin{pmatrix}${S.A.map(r => r.map(f).join(" & ")).join("\\\\")}\\end{pmatrix} = PDP^{-1} \\\\ D &= \\begin{pmatrix}${f(l1)} & 0\\\\ 0 & ${f(l2)}\\end{pmatrix},\\; P = \\begin{pmatrix}${f(e1[0] / n1)} & ${f(e2[0] / n2)}\\\\ ${f(e1[1] / n1)} & ${f(e2[1] / n2)}\\end{pmatrix} \\\\ A^k &= PD^kP^{-1},\\quad D^k = \\text{diag}(${f(l1)}^k, ${f(l2)}^k) \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">k</span> ${S.k}  <span class="k">λ₁ᵏ</span> ${fmt(l1 ** S.k, 4)}  <span class="k">λ₂ᵏ</span> ${fmt(l2 ** S.k, 4)}</div>` +
        `<div class="k">Write v = c₁e₁ + c₂e₂. Then Aᵏv = c₁λ₁ᵏe₁ + c₂λ₂ᵏe₂, and the λ₁ term dominates (when |λ₁| is strictly the largest). That's the idea behind power iteration and PageRank.</div>` +
        (Math.abs(l1 - 1) < 1e-9 ? `<div style="color:var(--v-green)">λ₁ = 1: Aᵏv converges to a fixed vector on the green line (a steady state).</div>` : l1 < 1 ? `<div class="k">All |λ| < 1, so Aᵏv → 0.</div>` : "");
    }
    st.redraw();
  }
  const sub = k => String(k).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);
  sync();
});
