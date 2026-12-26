/* Derivatives: slide a secant line until it becomes the tangent. */
CM.register("derivative", root => {
  const { h, stage, draggable, tween, fmt, colors, tex } = CM;
  const C = colors();
  const FNS = [
    { key: "sq", tex: "x^2", dtex: "2x", f: x => x * x, df: x => 2 * x, xr: [-3.2, 3.2], yr: [-1.5, 8] },
    { key: "cubic", tex: "x^3 - 3x", dtex: "3x^2 - 3", f: x => x ** 3 - 3 * x, df: x => 3 * x * x - 3, xr: [-2.8, 2.8], yr: [-4.5, 4.5] },
    { key: "sin", tex: "\\sin x", dtex: "\\cos x", f: Math.sin, df: Math.cos, xr: [-6.5, 6.5], yr: [-2.2, 2.2] },
    { key: "exp", tex: "e^x", dtex: "e^x", f: Math.exp, df: Math.exp, xr: [-4, 2.6], yr: [-1, 8] },
    { key: "ln", tex: "\\ln x", dtex: "1/x", f: Math.log, df: x => 1 / x, xr: [-0.5, 6], yr: [-3, 2.5], dom: x => x > 0 },
    { key: "abs", tex: "|x|", dtex: "\\operatorname{sgn} x", f: Math.abs, df: x => x === 0 ? NaN : Math.sign(x), xr: [-3, 3], yr: [-1, 3.5], kink: 0 },
  ];
  const S = { fn: FNS[1], x0: 1.6, h: 1, showSec: true, showTan: true, showD: false, showMVT: false };
  let stopAnim = null;

  // ---------- Layout ----------
  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint" }, "Drag the dots · use the slider to shrink h"));
  const title = h("div", { style: "font-size:1.15rem" });
  const chips = h("div", { class: "chips" }, FNS.map(fn => {
    const b = h("button", { class: "chip", type: "button", onclick: () => pick(fn) });
    tex(b, fn.tex);
    fn.chip = b;
    return b;
  }));
  const hSlider = h("input", { type: "range", min: "-2", max: "2", step: "0.001", value: "1", "aria-label": "h" });
  const hOut = h("output");
  const toggle = (labelText, key) => {
    const input = h("input", { type: "checkbox" }); input.checked = S[key];
    input.addEventListener("change", () => {
      S[key] = input.checked;
      if (key === "showMVT" && input.checked) {   // a wide interval shows the theorem best
        stopAnim?.();
        const [lo, hi] = S.fn.key === "ln" ? [0.5, 4] : S.fn.key === "abs" ? [-1.5, 2] : S.fn.key === "exp" ? [-2, 1.8] : [S.fn.xr[0] * 0.55, S.fn.xr[1] * 0.55];
        S.x0 = Math.round(lo * 100) / 100; S.h = Math.round((hi - lo) * 100) / 100; S.showSec = true; secBox.checked = true;
      }
      sync();
    });
    if (key === "showSec") secBox = input;
    return h("label", { class: "toggle" }, input, labelText);
  };
  let secBox = null;
  const readout = h("div", { class: "viz-readout" });
  const limitBtn = h("button", { class: "btn small", type: "button", onclick: () => {
    stopAnim?.();
    const start = Math.abs(S.h) < 0.05 ? 1.5 : S.h;
    stopAnim = tween([start], [start > 0 ? 0.001 : -0.001], 1800, ([v]) => { S.h = v; sync(); });
  } }, "▶ Let h → 0");

  const panel = h("div", { class: "viz-panel" },
    h("h3", {}, "Function"), title, chips,
    h("h3", {}, "Step size h"),
    h("div", { class: "slider" }, h("label", {}, "h"), hSlider, hOut),
    limitBtn,
    h("h3", {}, "Show"),
    h("div", { style: "display:grid;gap:.4rem" }, toggle("Secant line", "showSec"), toggle("Tangent line", "showTan"), toggle("Graph of f′(x)", "showD"), toggle("Mean value point c", "showMVT")),
    readout);
  root.append(h("div", { class: "viz-grid" }, stageEl, panel));

  hSlider.addEventListener("input", () => {
    stopAnim?.();
    // Cube the slider value so fine control is available near 0.
    const s = +hSlider.value; S.h = Math.sign(s) * Math.max(0.001, Math.abs(s) ** 3 / 4);
    sync(false);
  });

  // ---------- Geometry ----------
  let W = 1, H = 1;
  const sx = x => (x - S.fn.xr[0]) / (S.fn.xr[1] - S.fn.xr[0]) * W;
  const sy = y => H - (y - S.fn.yr[0]) / (S.fn.yr[1] - S.fn.yr[0]) * H;
  const wx = px => S.fn.xr[0] + px / W * (S.fn.xr[1] - S.fn.xr[0]);
  const ok = x => !S.fn.dom || S.fn.dom(x);

  function plot(ctx, f, color, width, dash = []) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
    let pen = false;
    for (let px = 0; px <= W; px += 1.5) {
      const x = wx(px), y = ok(x) ? f(x) : NaN;
      if (!isFinite(y) || Math.abs(y) > 1e4) { pen = false; continue; }
      pen ? ctx.lineTo(px, sy(y)) : ctx.moveTo(px, sy(y)); pen = true;
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
  function lineThrough(ctx, x, y, m, color, width, dash = []) {
    if (!isFinite(m) || !isFinite(y)) return;
    const [x1, x2] = S.fn.xr;
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(sx(x1), sy(y + m * (x1 - x))); ctx.lineTo(sx(x2), sy(y + m * (x2 - x))); ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(ctx, x, y, color, r = 6) {
    ctx.beginPath(); ctx.arc(sx(x), sy(y), r, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = color; ctx.stroke();
  }

  /** Points c strictly between x0 and x0 + h where f'(c) equals the secant slope (the mean value theorem). */
  function mvtPoints() {
    const { f, df } = S.fn, a = Math.min(S.x0, S.x0 + S.h), b = Math.max(S.x0, S.x0 + S.h);
    if (!ok(a) || !ok(b) || (S.fn.kink !== undefined && a < S.fn.kink && S.fn.kink < b)) return null;
    const m = (f(b) - f(a)) / (b - a), g = x => df(x) - m, N = 400, out = [];
    let x1 = a + (b - a) / N, g1 = g(x1);
    for (let i = 2; i < N; i++) {
      const x2 = a + (b - a) * i / N, g2 = g(x2);
      if (Math.abs(g1) < 1e-12) out.push(x1);
      else if (g1 * g2 < 0) { let lo = x1, hi = x2; for (let k = 0; k < 50; k++) { const md = (lo + hi) / 2; (g(lo) * g(md) <= 0) ? hi = md : lo = md; } out.push((lo + hi) / 2); }
      x1 = x2; g1 = g2;
    }
    if (!out.length && Math.abs(g((a + b) / 2)) < 1e-9) out.push((a + b) / 2);   // f linear on the interval: every c works
    return { m, cs: out.filter((c, i) => i === 0 || Math.abs(c - out[i - 1]) > (b - a) / 100).slice(0, 4) };
  }

  function grid(ctx) {
    const [x1, x2] = S.fn.xr, [y1, y2] = S.fn.yr;
    ctx.lineWidth = 1; ctx.strokeStyle = C.grid; ctx.beginPath();
    for (let x = Math.ceil(x1); x <= x2; x++) { ctx.moveTo(sx(x), 0); ctx.lineTo(sx(x), H); }
    for (let y = Math.ceil(y1); y <= y2; y++) { ctx.moveTo(0, sy(y)); ctx.lineTo(W, sy(y)); }
    ctx.stroke();
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(0, sy(0)); ctx.lineTo(W, sy(0)); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), H); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center";
    const step = x2 - x1 > 9 ? 2 : 1;
    for (let x = Math.ceil(x1 / step) * step; x <= x2; x += step) if (x) ctx.fillText(x, sx(x), sy(0) + 14);
    ctx.textAlign = "right";
    for (let y = Math.ceil(y1); y <= y2; y++) if (y) ctx.fillText(y, sx(0) - 6, sy(y) + 4);
    ctx.textAlign = "left";
  }

  function draw(ctx, w, hgt) {
    W = w; H = hgt;
    const { f, df } = S.fn, x0 = S.x0, y0 = f(x0), x1 = x0 + S.h, y1 = ok(x1) ? f(x1) : NaN;
    grid(ctx);
    if (S.showD) plot(ctx, df, C.amber, 2, [6, 4]);
    plot(ctx, f, C.ink, 2.6);

    const secSlope = (y1 - y0) / S.h;
    if (S.showSec && isFinite(y1)) {
      lineThrough(ctx, x0, y0, secSlope, C.blue, 2);
      // rise / run triangle
      ctx.strokeStyle = C.lineBlue; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(sx(x0), sy(y0)); ctx.lineTo(sx(x1), sy(y0)); ctx.lineTo(sx(x1), sy(y1)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.blue; ctx.font = `italic 13px ${C.serif}`;
      ctx.fillText("h", (sx(x0) + sx(x1)) / 2 - 3, sy(y0) + (y1 > y0 ? 16 : -8));
    }
    if (S.showTan) lineThrough(ctx, x0, y0, df(x0), C.red, 2, [7, 5]);
    if (S.showMVT && S.showSec && Math.abs(S.h) > 0.02) {
      const r = mvtPoints();
      if (r) r.cs.forEach(c => {
        lineThrough(ctx, c, f(c), r.m, C.green, 1.8, [3, 4]);
        dot(ctx, c, f(c), C.green, 5);
        ctx.fillStyle = C.green; ctx.font = `italic 14px ${C.serif}`; ctx.fillText("c", sx(c) - 4, sy(f(c)) - 12);
      });
    }
    if (S.showD && isFinite(df(x0))) dot(ctx, x0, df(x0), C.amber, 4.5);
    if (S.showSec && isFinite(y1)) dot(ctx, x1, y1, C.blue, 5.5);
    dot(ctx, x0, y0, C.red, 7);
  }

  const st = stage(stageEl, draw);
  const clampX = x => {
    const [a, b] = S.fn.xr, pad = (b - a) * 0.02;
    x = Math.min(b - pad, Math.max(a + pad, x));
    return S.fn.dom && !S.fn.dom(x) ? 0.05 : x;
  };
  draggable(st.canvas, () => [
    { hit: (x, y) => Math.hypot(x - sx(S.x0), y - sy(S.fn.f(S.x0))) < 16,
      move: x => { stopAnim?.(); S.x0 = Math.round(clampX(wx(x)) * 100) / 100; } },
    { hit: (x, y) => S.showSec && Math.hypot(x - sx(S.x0 + S.h), y - sy(S.fn.f(S.x0 + S.h))) < 14,
      move: x => { stopAnim?.(); const v = clampX(wx(x)) - S.x0; S.h = Math.abs(v) < 0.001 ? 0.001 : v; } },
  ], () => sync());

  function pick(fn) {
    stopAnim?.();
    S.fn = fn;
    S.x0 = clampX(fn.key === "ln" ? 1.5 : fn.key === "abs" ? 0.8 : S.x0);
    sync();
  }

  function sync(updateSlider = true) {
    FNS.forEach(fn => fn.chip.classList.toggle("on", fn === S.fn));
    tex(title, `f(x) = ${S.fn.tex}, \\quad f'(x) = ${S.fn.dtex}`);
    if (updateSlider) hSlider.value = Math.sign(S.h) * Math.cbrt(Math.abs(S.h) * 4);
    hOut.textContent = fmt(S.h, Math.abs(S.h) < 0.1 ? 3 : 2);
    const { f, df } = S.fn, y0 = f(S.x0), y1 = ok(S.x0 + S.h) ? f(S.x0 + S.h) : NaN;
    const sec = (y1 - y0) / S.h, d = df(S.x0);
    readout.innerHTML =
      `<div><span class="k">x₀</span> = ${fmt(S.x0)}  <span class="k">f(x₀)</span> = ${fmt(y0, 3)}</div>` +
      `<div style="color:var(--v-blue)"><span class="k">secant</span> ${isFinite(sec) ? fmt(sec, 4) : "—"}</div>` +
      `<div style="color:var(--v-red)"><span class="k">f′(x₀)</span> ${isFinite(d) ? fmt(d, 4) : "undefined (corner!)"}</div>` +
      (isFinite(sec) && isFinite(d) ? `<div><span class="k">gap</span> ${fmt(Math.abs(sec - d), 4)}</div>` : "") +
      (S.showMVT ? (() => { const r = Math.abs(S.h) > 0.02 ? mvtPoints() : null;
        if (Math.abs(S.h) <= 0.02) return `<div class="k">Widen h to see the mean value theorem.</div>`;
        if (!r) return `<div style="color:var(--v-green)"><span class="k">MVT</span> fails: f isn't differentiable on the whole interval, and no tangent is parallel to the secant.</div>`;
        return `<div style="color:var(--v-green)"><span class="k">MVT</span> f′(c) = ${fmt(r.m, 4)} at c = ${r.cs.map(c => fmt(c, 3)).join(", ")}</div>`; })() : "");
    st.redraw();
  }
  sync();
});
