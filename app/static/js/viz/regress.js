/* Regression & classification: least-squares line with residuals and R², and logistic regression trained by gradient descent. Click to add points. */
CM.register("regress", root => {
  const { h, stage, fmt, colors, ui } = CM;
  const C = colors();
  const XR = [0, 10], YR = [0, 10];
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const linData = () => Array.from({ length: 14 }, () => { const x = 0.6 + rand() * 8.8; return [x, 1.4 + 0.7 * x + gauss() * 0.9]; });
  const logData = () => {
    const pts = [];
    for (let i = 0; i < 26; i++) { const c = i % 2, cx = c ? 6.6 : 3.4, cy = c ? 6.2 : 3.8; pts.push([cx + gauss() * 1.3, cy + gauss() * 1.3, c]); }
    return pts;
  };
  const S = { mode: 0, lin: linData(), log: logData(), cls: 0, w: [0, 0, 0], steps: 0, lr: 0.5, resid: true };

  const stageEl = h("div", { class: "viz-stage" });
  const modeC = ui.chips([{ label: "Least squares" }, { label: "Logistic regression" }], i => { S.mode = i; sync(); });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const residT = ui.toggle("Show residuals", true, v => { S.resid = v; sync(); });
  const linBox = h("div", {}, ...ui.section("Data: click to add a point, click a point to remove it",
    h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
      btn("New sample", () => { S.lin = linData(); sync(); }, "btn small primary"),
      btn("Add an outlier", () => { S.lin.push([9.2, 1]); sync(); }),
      btn("Clear", () => { S.lin = []; sync(); })), h("div", { style: "margin-top:.5rem" }, residT)));
  const clsC = ui.chips([{ label: "click adds ○ class 0" }, { label: "click adds ● class 1" }], i => { S.cls = i; });
  const lrS = ui.slider({ label: "\\eta", min: 0.05, max: 2, step: 0.05, value: S.lr, format: v => v.toFixed(2), onInput: v => { S.lr = v; } });
  const train = n => { for (let k = 0; k < n; k++) gdStep(); sync(); };
  const logBox = h("div", {},
    ...ui.section("Data", clsC.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap;margin:.3rem 0 .8rem" },
      btn("New sample", () => { S.log = logData(); resetW(); sync(); }), btn("Clear", () => { S.log = []; resetW(); sync(); }))),
    ...ui.section("Gradient descent on the cross-entropy loss", lrS.el, h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
      btn("1 step", () => train(1), "btn small primary"), btn("+50 steps", () => train(50)), btn("Reset weights", () => { resetW(); sync(); }))));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), linBox, logBox, readout)));

  // ---------- least squares
  function fit(P) {
    const n = P.length; if (n < 2) return null;
    const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, sxy = 0, syy = 0; for (const [x, y] of P) { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; }
    if (sxx < 1e-12) return null;
    const b = sxy / sxx, a = my - b * mx, sse = P.reduce((s, [x, y]) => s + (y - a - b * x) ** 2, 0);
    return { a, b, r: syy > 0 ? sxy / Math.sqrt(sxx * syy) : 1, R2: syy > 0 ? 1 - sse / syy : 1, sse, mx, my };
  }
  // ---------- logistic: features scaled to [-1, 1] so one learning rate suits all
  const sc = v => (v - 5) / 5;
  const sig = z => 1 / (1 + Math.exp(-z));
  const prob = (x, y) => sig(S.w[0] + S.w[1] * sc(x) + S.w[2] * sc(y));
  const resetW = () => { S.w = [0, 0, 0]; S.steps = 0; };
  function loss() {
    if (!S.log.length) return 0;
    return S.log.reduce((s, [x, y, c]) => { const p = Math.min(1 - 1e-12, Math.max(1e-12, prob(x, y))); return s - (c ? Math.log(p) : Math.log(1 - p)); }, 0) / S.log.length;
  }
  function gdStep() {
    const n = S.log.length; if (!n) return;
    const g = [0, 0, 0];
    for (const [x, y, c] of S.log) { const e = prob(x, y) - c; g[0] += e; g[1] += e * sc(x); g[2] += e * sc(y); }
    S.w = S.w.map((wi, i) => wi - S.lr * g[i] / n); S.steps++;
  }

  let G = null;
  function draw(ctx, w, hgt) {
    const pad = 30, side = Math.min(w, hgt) - 2 * pad, ox = (w - side) / 2, oy = (hgt - side) / 2;
    const X = x => ox + (x - XR[0]) / (XR[1] - XR[0]) * side, Y = y => oy + side - (y - YR[0]) / (YR[1] - YR[0]) * side;
    G = { X, Y, wx: px => XR[0] + (px - ox) / side * (XR[1] - XR[0]), wy: py => YR[0] + (oy + side - py) / side * (YR[1] - YR[0]) };
    if (S.mode === 1) {   // probability shading
      const N = 40, cs = side / N;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const p = prob(XR[0] + (i + 0.5) * 10 / N, YR[0] + (j + 0.5) * 10 / N);
        ctx.fillStyle = p > 0.5 ? `rgba(35,80,150,${(p - 0.5) * 0.5})` : `rgba(190,120,20,${(0.5 - p) * 0.5})`;
        ctx.fillRect(ox + i * cs, oy + side - (j + 1) * cs, cs + 0.5, cs + 0.5);
      }
    }
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (let k = 0; k <= 10; k++) { ctx.moveTo(X(k), Y(0)); ctx.lineTo(X(k), Y(10)); ctx.moveTo(X(0), Y(k)); ctx.lineTo(X(10), Y(k)); }
    ctx.stroke(); ctx.strokeStyle = C.axis; ctx.strokeRect(X(0), Y(10), side, side);
    ctx.save(); ctx.beginPath(); ctx.rect(X(0), Y(10), side, side); ctx.clip();
    if (S.mode === 0) {
      const F = fit(S.lin);
      if (F) {
        if (S.resid) for (const [x, y] of S.lin) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x), Y(F.a + F.b * x)); ctx.stroke(); }
        ctx.strokeStyle = C.blue; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(X(0), Y(F.a)); ctx.lineTo(X(10), Y(F.a + 10 * F.b)); ctx.stroke();
        ctx.beginPath(); ctx.arc(X(F.mx), Y(F.my), 6, 0, 7); ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.stroke();
      }
      for (const [x, y] of S.lin) { ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); }
    } else {
      const [w0, w1, w2] = S.w;   // boundary: w0 + w1 (x-5)/5 + w2 (y-5)/5 = 0
      if (Math.hypot(w1, w2) > 1e-6) {
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; ctx.setLineDash([8, 5]); ctx.beginPath();
        if (Math.abs(w2) > Math.abs(w1)) { const yAt = x => 5 - 5 * (w0 + w1 * sc(x)) / w2; ctx.moveTo(X(0), Y(yAt(0))); ctx.lineTo(X(10), Y(yAt(10))); }
        else { const xAt = y => 5 - 5 * (w0 + w2 * sc(y)) / w1; ctx.moveTo(X(xAt(0)), Y(0)); ctx.lineTo(X(xAt(10)), Y(10)); }
        ctx.stroke(); ctx.setLineDash([]);
      }
      for (const [x, y, c] of S.log) {
        const wrong = (prob(x, y) > 0.5 ? 1 : 0) !== c;
        ctx.beginPath(); ctx.arc(X(x), Y(y), 6, 0, 7);
        if (c) { ctx.fillStyle = C.blue; ctx.fill(); } else { ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.amber; ctx.lineWidth = 2.4; ctx.stroke(); }
        if (wrong && S.steps) { ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(x), Y(y), 10, 0, 7); ctx.stroke(); }
      }
    }
    ctx.restore();
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText(S.mode === 0 ? "blue: least-squares line (passes through the mean, circled) · red: residuals" : "shading: P(class 1) · dashed: P = ½ boundary · red rings: misclassified", 10, 16);
  }
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("click", ev => {
    if (!G) return;
    const rc = st.canvas.getBoundingClientRect(), px = ev.clientX - rc.left, py = ev.clientY - rc.top, x = G.wx(px), y = G.wy(py);
    if (x < 0 || x > 10 || y < 0 || y > 10) return;
    const arr = S.mode === 0 ? S.lin : S.log;
    const k = arr.findIndex(p => Math.hypot(G.X(p[0]) - px, G.Y(p[1]) - py) < 9);
    if (k >= 0) arr.splice(k, 1); else arr.push(S.mode === 0 ? [x, y] : [x, y, S.cls]);
    sync();
  });

  function sync() {
    linBox.style.display = S.mode === 0 ? "" : "none"; logBox.style.display = S.mode === 1 ? "" : "none";
    if (S.mode === 0) {
      const F = fit(S.lin);
      readout.innerHTML = F
        ? `<div><span class="k">fit</span> ŷ = ${fmt(F.a, 3)} ${F.b < 0 ? "−" : "+"} ${fmt(Math.abs(F.b), 3)}x · n = ${S.lin.length}</div>` +
          `<div><span class="k">correlation</span> r = ${fmt(F.r, 3)} · <span class="k">R²</span> = ${fmt(F.R2, 3)}</div>` +
          `<div><span class="k">SSE</span> Σ residual² = ${fmt(F.sse, 4)} (the smallest any line can do)</div>` +
          `<div class="k">Slope b = Sxy/Sxx; intercept chosen so the line passes through (x̄, ȳ). One outlier can drag it a long way.</div>`
        : `<div class="k">Add at least two points with different x.</div>`;
    } else {
      const n = S.log.length, acc = n ? S.log.filter(([x, y, c]) => (prob(x, y) > 0.5 ? 1 : 0) === c).length / n : 0;
      readout.innerHTML = `<div><span class="k">steps</span> ${S.steps} · <span class="k">loss</span> ${fmt(loss(), 4)} (log 2 = 0.693 at w = 0)</div>` +
        `<div><span class="k">accuracy</span> ${(acc * 100).toFixed(0)}% of ${n}</div>` +
        `<div><span class="k">weights</span> w₀ ${fmt(S.w[0], 3)}, w₁ ${fmt(S.w[1], 3)}, w₂ ${fmt(S.w[2], 3)}</div>` +
        `<div class="k">P(class 1) = sig(w₀ + w₁x₁ + w₂x₂), features scaled to [−1, 1]. Each step moves w against the gradient Σ(p − y)x / n.</div>`;
    }
    st.redraw();
  }
  sync();
});
