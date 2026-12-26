/* Matrix calculus: forward pass and backpropagation through a 2-2-1 network, with every value and gradient on the graph. */
CM.register("backprop", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const ACTS = [
    { label: "sigmoid", f: z => 1 / (1 + Math.exp(-z)), d: (z, a) => a * (1 - a), tex: "sig′(z) = sig(z)(1 − sig(z))" },
    { label: "tanh", f: Math.tanh, d: (z, a) => 1 - a * a, tex: "tanh'(z) = 1 − tanh²(z)" },
    { label: "ReLU", f: z => Math.max(0, z), d: z => (z > 0 ? 1 : 0), tex: "ReLU'(z) = 1 if z > 0, else 0" },
  ];
  const STEPS = ["Start", "Hidden layer: z = W₁x + b₁, h = act(z)", "Output: ŷ = v·h + b₂", "Loss: L = ½(ŷ − y)²",
    "∂L/∂ŷ = ŷ − y", "∂L/∂v = (∂L/∂ŷ)·h and ∂L/∂h = (∂L/∂ŷ)·v", "∂L/∂z = ∂L/∂h ⊙ act'(z)", "∂L/∂W₁ = (∂L/∂z) xᵀ, ∂L/∂b₁ = ∂L/∂z"];
  const init = () => ({ W1: [[0.5, -0.4], [0.3, 0.8]], b1: [0.1, -0.2], w2: [0.7, -0.6], b2: 0.05 });
  const S = { a: 0, step: 7, eta: 0.5, x: [1, 2], y: 1, P: init(), hist: [] };

  const stageEl = h("div", { class: "viz-stage wide bp-stage" });
  const aChips = ui.chips(ACTS.map(a => ({ label: a.label })), i => { S.a = i; S.hist = []; sync(); });
  const stepS = ui.slider({ label: "\\text{step}", min: 0, max: 7, step: 1, value: S.step, format: v => String(v), onInput: v => { S.step = v; sync(); } });
  const etaS = ui.slider({ label: "\\eta", min: 0.05, max: 2, step: 0.05, value: S.eta, format: v => v.toFixed(2), onInput: v => { S.eta = v; } });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  let timer = null;
  const play = () => { clearInterval(timer); S.step = 0; stepS.set(0); sync(); timer = setInterval(() => { if (S.step >= 7) return clearInterval(timer); S.step++; stepS.set(S.step); sync(); }, 700); };
  const train = () => { clearInterval(timer); const g = compute(); const P = S.P;
    for (let i = 0; i < 2; i++) { for (let j = 0; j < 2; j++) P.W1[i][j] -= S.eta * g.dW1[i][j]; P.b1[i] -= S.eta * g.dz[i]; P.w2[i] -= S.eta * g.dw2[i]; }
    P.b2 -= S.eta * g.dy; S.hist.push(g.L); S.step = 7; stepS.set(7); sync(); };
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Activation", aChips.el),
    ...ui.section("Forward, then backward", stepS.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" }, btn("▶ Run both passes", play, "btn small primary"))),
    ...ui.section("Train (x = (1, 2), target y = 1)", etaS.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
      btn("Gradient step", train), btn("×10", () => { for (let k = 0; k < 10; k++) train(); }), btn("Reset", () => { S.P = init(); S.hist = []; sync(); }, "btn small ghost"))),
    readout)));

  function compute(P = S.P) {
    const A = ACTS[S.a], x = S.x;
    const z = [0, 1].map(i => P.W1[i][0] * x[0] + P.W1[i][1] * x[1] + P.b1[i]);
    const hh = z.map(A.f), yhat = P.w2[0] * hh[0] + P.w2[1] * hh[1] + P.b2, L = 0.5 * (yhat - S.y) ** 2;
    const dy = yhat - S.y, dw2 = hh.map(v => dy * v), dh = P.w2.map(w => dy * w), dz = [0, 1].map(i => dh[i] * A.d(z[i], hh[i]));
    const dW1 = [0, 1].map(i => [dz[i] * x[0], dz[i] * x[1]]);
    return { z, hh, yhat, L, dy, dw2, dh, dz, dW1 };
  }

  function draw(ctx, w, hgt) {
    const g = compute(), st = S.step, f = v => (Math.abs(v) < 1e-3 && v !== 0 ? v.toExponential(1) : v.toFixed(3));
    const narrow = w < 520, fs = narrow ? 10 : 12;
    const X = narrow ? [w * 0.1, w * 0.45, w * 0.72, w * 0.9] : [w * 0.09, w * 0.42, w * 0.72, w * 0.92];
    const Y2 = [hgt * 0.3, hgt * 0.7], Ym = hgt * 0.5, R = narrow ? Math.max(20, w / 15) : Math.min(34, w / 22);
    const nodes = { x0: [X[0], Y2[0]], x1: [X[0], Y2[1]], h0: [X[1], Y2[0]], h1: [X[1], Y2[1]], y: [X[2], Ym], L: [X[3], Ym] };
    const edge = (a, b, top, bot, hot) => {
      const [x1, y1] = nodes[a], [x2, y2] = nodes[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
      const sx = x1 + dx / L * R, sy = y1 + dy / L * R, ex = x2 - dx / L * (R + 3), ey = y2 - dy / L * (R + 3);
      ctx.strokeStyle = hot ? C.red : C.ink3; ctx.lineWidth = hot ? 2.2 : 1.3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      const ang = Math.atan2(ey - sy, ex - sx); ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 9 * Math.cos(ang - 0.4), ey - 9 * Math.sin(ang - 0.4)); ctx.lineTo(ex - 9 * Math.cos(ang + 0.4), ey - 9 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
      const cross = a.startsWith("x") && b === (a === "x0" ? "h1" : "h0");
      const t = cross ? 0.24 : 0.5;   // crossing edges meet in the middle: label them near their source
      const mx = sx + (ex - sx) * t, my = sy + (ey - sy) * t;
      ctx.font = `${fs}px ${C.mono}`; ctx.textAlign = "center";
      const tag = (txt, y, col) => {
        if (!txt) return;
        const tw = ctx.measureText(txt).width + 6;
        ctx.fillStyle = C.paper; ctx.fillRect(mx - tw / 2, y - fs, tw, fs + 4);
        ctx.fillStyle = col; ctx.fillText(txt, mx, y);
      };
      tag(top, my - 3, C.ink); tag(bot, my + fs + 3, C.red);
      ctx.textAlign = "left";
    };
    const P = S.P;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++)
      edge(`x${j}`, `h${i}`, `${narrow ? "" : `w${i + 1}${j + 1}=`}${P.W1[i][j].toFixed(2)}`, st >= 7 ? `∂=${f(g.dW1[i][j])}` : "", st >= 7);
    for (let i = 0; i < 2; i++) edge(`h${i}`, "y", `${narrow ? "" : `v${i + 1}=`}${P.w2[i].toFixed(2)}`, st >= 5 ? `∂=${f(g.dw2[i])}` : "", st >= 5);
    edge("y", "L", "", "", st >= 4);
    const node = (k, label, val, grad, on) => {
      const [x, y] = nodes[k];
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); if (on) { ctx.fillStyle = C.fillBlue; ctx.fill(); }
      ctx.strokeStyle = on ? C.blue : C.ink3; ctx.lineWidth = on ? 2 : 1.2; ctx.stroke();
      ctx.textAlign = "center"; ctx.fillStyle = C.ink; ctx.font = `italic ${narrow ? 13 : 15}px ${C.serif}`; ctx.fillText(label, x, y - 4);
      ctx.font = `${fs}px ${C.mono}`; ctx.fillStyle = on ? C.blue : C.ink3; ctx.fillText(on ? f(val) : "?", x, y + 13);
      if (grad !== null) { ctx.fillStyle = C.red; ctx.fillText(`∂L=${f(grad)}`, x, y + R + fs + 4); }
      ctx.textAlign = "left";
    };
    node("x0", "x₁", S.x[0], null, true); node("x1", "x₂", S.x[1], null, true);
    for (let i = 0; i < 2; i++) {
      node(`h${i}`, `h${i + 1}`, g.hh[i], st >= 5 ? g.dh[i] : null, st >= 1);
      if (st >= 1) { ctx.fillStyle = C.ink3; ctx.font = `${fs - 1}px ${C.mono}`; ctx.textAlign = "center";
        ctx.fillText(`z=${f(g.z[i])}`, nodes[`h${i}`][0], nodes[`h${i}`][1] - R - 8);
        if (st >= 6) { ctx.fillStyle = C.red; ctx.fillText(`∂L/∂z=${f(g.dz[i])}`, nodes[`h${i}`][0], nodes[`h${i}`][1] - R - 9 - fs); }
        ctx.textAlign = "left"; }
    }
    node("y", "ŷ", g.yhat, st >= 4 ? g.dy : null, st >= 2);
    node("L", "L", g.L, null, st >= 3);
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    if (narrow) ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(`Step ${st}: ${STEPS[st]}`, 12, 20);
    ctx.fillText(narrow ? "black: values. red: gradients ∂L/∂·." : "black: values (forward). red: gradients ∂L/∂· (backward).", 12, hgt - 12);
    if (narrow) { ctx.font = `${fs}px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.fillText("edges: weight, then its gradient", 12, 38); }
    // loss history
    if (S.hist.length) {
      const hw = Math.min(160, w * 0.25), hx = w - hw - 12, hy = hgt - 70, mx = Math.max(...S.hist, 1e-9);
      ctx.strokeStyle = C.rule; ctx.strokeRect(hx, hy, hw, 50);
      ctx.strokeStyle = C.green; ctx.lineWidth = 1.6; ctx.beginPath();
      S.hist.slice(-60).forEach((v, k, a) => { const px = hx + hw * k / Math.max(1, a.length - 1), py = hy + 50 - 46 * v / mx; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke(); ctx.fillStyle = C.green; ctx.font = `italic 11px ${C.serif}`; ctx.fillText("loss per step", hx + 4, hy - 4);
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    const g = compute(), A = ACTS[S.a];
    // finite-difference check of ∂L/∂w₁₁
    const e = 1e-6, P2 = JSON.parse(JSON.stringify(S.P)); P2.W1[0][0] += e;
    const num = (compute(P2).L - g.L) / e;
    readout.innerHTML = `<div><span class="k">loss</span> ${g.L.toFixed(6)}</div>` +
      `<div><span class="k">∂L/∂w₁₁</span> backprop ${g.dW1[0][0].toFixed(6)} · finite difference ${num.toFixed(6)}</div>` +
      `<div><span class="k">activation</span> ${A.tex}</div>` +
      `<div class="k">Backprop is the chain rule applied right to left, reusing each ∂L/∂node once: one backward pass costs only a small constant multiple of one forward pass.</div>`;
    st.redraw();
  }
  sync();
});
