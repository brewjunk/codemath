/* SVD & PCA: principal axes of a point cloud with projection to k = 1, and an image rebuilt from its top k singular values. */
CM.register("svdpca", root => {
  const { h, stage, fmt, colors, ui } = CM;
  const C = colors();
  const S = { mode: 0, ang: 30, ratio: 0.35, seed: 3, proj: false, k: 5 };

  const stageEl = h("div", { class: "viz-stage" });
  const modeC = ui.chips([{ label: "PCA on a point cloud" }, { label: "Image compression" }], i => { S.mode = i; sync(); });
  const angS = ui.slider({ label: "\\text{angle}", min: 0, max: 180, step: 1, value: S.ang, format: v => `${v}°`, onInput: v => { S.ang = v; makeCloud(); sync(); } });
  const ratS = ui.slider({ label: "\\text{spread ratio}", min: 0.05, max: 1, step: 0.01, value: S.ratio, format: v => v.toFixed(2), onInput: v => { S.ratio = v; makeCloud(); sync(); } });
  const projT = ui.toggle("Project onto PC1 (k = 1)", S.proj, v => { S.proj = v; sync(); });
  const newB = h("button", { class: "btn small", type: "button", onclick: () => { S.seed++; makeCloud(); sync(); } }, "New sample");
  const kS = ui.slider({ label: "k", min: 1, max: 64, step: 1, value: S.k, format: v => String(v), onInput: v => { S.k = v; sync(); } });
  const pcaBox = h("div", {}, ...ui.section("Cloud", angS.el, ratS.el, projT.el, newB));
  const imgBox = h("div", {}, ...ui.section("Rank of the approximation", kS.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modeC.el), pcaBox, imgBox, readout)));

  // ---- point cloud
  let pts = [], pca = null;
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function makeCloud() {
    const r = rng(S.seed * 7919), g = () => { const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const a = S.ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), s1 = 1.6, s2 = 1.6 * S.ratio;
    pts = Array.from({ length: 70 }, () => { const x = g() * s1, y = g() * s2; return [0.4 + c * x - s * y, -0.2 + s * x + c * y]; });
    const n = pts.length, mx = pts.reduce((t, p) => t + p[0], 0) / n, my = pts.reduce((t, p) => t + p[1], 0) / n;
    let sxx = 0, sxy = 0, syy = 0;
    pts.forEach(([x, y]) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; });
    sxx /= n - 1; sxy /= n - 1; syy /= n - 1;
    const m = (sxx + syy) / 2, d = Math.hypot((sxx - syy) / 2, sxy), l1 = m + d, l2 = m - d;
    let v = Math.abs(sxy) > 1e-12 ? [sxy, l1 - sxx] : (sxx >= syy ? [1, 0] : [0, 1]); const L = Math.hypot(...v); v = [v[0] / L, v[1] / L];
    pca = { mx, my, sxx, sxy, syy, l1, l2, v1: v, v2: [-v[1], v[0]] };
  }

  function drawPCA(ctx, w, hgt) {
    const R = 4.2, sc = Math.min(w, hgt) / (2 * R), cx = w / 2, cy = hgt / 2, X = x => cx + x * sc, Y = y => cy - y * sc;
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(X(k), 0); ctx.lineTo(X(k), hgt); ctx.moveTo(0, Y(k)); ctx.lineTo(w, Y(k)); ctx.stroke(); }
    const P = pca;
    if (S.proj) {
      pts.forEach(([x, y]) => {
        const t = (x - P.mx) * P.v1[0] + (y - P.my) * P.v1[1], px = P.mx + t * P.v1[0], py = P.my + t * P.v1[1];
        ctx.strokeStyle = C.red; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(px), Y(py)); ctx.stroke();
        ctx.beginPath(); ctx.arc(X(px), Y(py), 3, 0, 7); ctx.fillStyle = C.red; ctx.fill();
      });
    }
    pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(X(x), Y(y), 3.5, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.fillStyle = S.proj ? C.fillBlue : C.blue; ctx.fill(); ctx.strokeStyle = C.blue; ctx.lineWidth = 1; ctx.stroke(); });
    const axis = (v, l, col, wd) => {
      const r = 2 * Math.sqrt(Math.max(l, 0));
      ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(X(P.mx - v[0] * r), Y(P.my - v[1] * r)); ctx.lineTo(X(P.mx + v[0] * r), Y(P.my + v[1] * r)); ctx.stroke();
    };
    axis(P.v1, P.l1, C.ink, 3); axis(P.v2, P.l2, C.amber, 3);
    ctx.beginPath(); ctx.arc(X(P.mx), Y(P.my), 5, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`;
    ctx.fillText("black: PC1 · amber: PC2 (each ±2√λ from the mean)" + (S.proj ? " · red: projection onto PC1" : ""), 10, 18);
  }

  // ---- image
  const N = 64;
  let img = null, svd = null;
  function makeImage() {
    const c = document.createElement("canvas"); c.width = N; c.height = N; const o = c.getContext("2d");
    const g = o.createLinearGradient(0, 0, N, N); g.addColorStop(0, "#f2f2f2"); g.addColorStop(1, "#8a8a8a"); o.fillStyle = g; o.fillRect(0, 0, N, N);
    o.fillStyle = "#222"; o.beginPath(); o.arc(46, 18, 11, 0, 7); o.fill();
    o.fillStyle = "#555"; o.fillRect(6, 40, 24, 16);
    o.fillStyle = "#111"; o.font = "bold 26px serif"; o.fillText("Σ", 8, 30);
    o.strokeStyle = "#333"; o.lineWidth = 3; o.beginPath(); o.moveTo(34, 60); o.lineTo(60, 34); o.stroke();
    const d = o.getImageData(0, 0, N, N).data;
    img = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => d[(i * N + j) * 4] / 255));
    svd = jacobiSVD(img);
  }
  function jacobiSVD(A) {   // one-sided Jacobi: orthogonalise the columns of U = A·V
    const m = A.length, n = A[0].length, U = A.map(r => r.slice()), V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
    for (let sweep = 0; sweep < 40; sweep++) {
      let off = 0;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        let a = 0, b = 0, g = 0;
        for (let i = 0; i < m; i++) { a += U[i][p] ** 2; b += U[i][q] ** 2; g += U[i][p] * U[i][q]; }
        if (Math.abs(g) <= 1e-12 * Math.sqrt(a * b) || g === 0) continue;
        off++;
        const z = (b - a) / (2 * g), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (let i = 0; i < m; i++) { const up = U[i][p], uq = U[i][q]; U[i][p] = c * up - s * uq; U[i][q] = s * up + c * uq; }
        for (let i = 0; i < n; i++) { const vp = V[i][p], vq = V[i][q]; V[i][p] = c * vp - s * vq; V[i][q] = s * vp + c * vq; }
      }
      if (!off) break;
    }
    const sig = Array.from({ length: n }, (_, j) => Math.sqrt(U.reduce((t, r) => t + r[j] ** 2, 0)));
    const order = sig.map((s, j) => j).sort((x, y) => sig[y] - sig[x]);
    return { s: order.map(j => sig[j]), u: order.map(j => U.map(r => (sig[j] > 1e-12 ? r[j] / sig[j] : 0))), v: order.map(j => V.map(r => r[j])) };
  }
  function rebuild(k) {
    const R = Array.from({ length: N }, () => new Float64Array(N));
    for (let t = 0; t < k; t++) { const s = svd.s[t], u = svd.u[t], v = svd.v[t]; for (let i = 0; i < N; i++) { const su = s * u[i]; for (let j = 0; j < N; j++) R[i][j] += su * v[j]; } }
    return R;
  }
  function drawImage(ctx, w, hgt) {
    if (!svd) makeImage();
    const k = S.k, R = rebuild(k), side = Math.min((w - 36) / 2, hgt * 0.58), px = side / N, top = 30;
    const paint = (M, x0, label) => {
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = Math.max(0, Math.min(1, M[i][j])) * 255 | 0; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x0 + j * px, top + i * px, px + 0.6, px + 0.6); }
      ctx.strokeStyle = C.rule; ctx.strokeRect(x0, top, side, side);
      ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(label, x0, top - 8);
    };
    paint(img, 12, "original, rank " + svd.s.filter(s => s > 1e-9 * svd.s[0]).length);
    paint(R, 24 + side, `rank ${k} approximation`);
    // singular values, log scale
    const bx = 12, by = top + side + 26, bw = w - 24, bh = Math.max(50, hgt - by - 30), lo = Math.log10(svd.s[0]) - 5, hi = Math.log10(svd.s[0]);
    ctx.strokeStyle = C.rule; ctx.strokeRect(bx, by, bw, bh);
    svd.s.forEach((s, t) => {
      const v = Math.max(lo, Math.log10(Math.max(s, 1e-30))), bhh = bh * (v - lo) / (hi - lo), x = bx + t * bw / N;
      ctx.fillStyle = t < k ? C.blue : C.fillBlue; ctx.fillRect(x + 1, by + bh - bhh, bw / N - 2, bhh);
    });
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText("singular values σ₁ ≥ σ₂ ≥ … (log scale; dark: kept)", bx, by - 6);
  }

  const st = stage(stageEl, (ctx, w, hgt) => (S.mode ? drawImage : drawPCA)(ctx, w, hgt));

  function sync() {
    pcaBox.style.display = S.mode ? "none" : ""; imgBox.style.display = S.mode ? "" : "none";
    if (!S.mode) {
      const P = pca, tot = P.l1 + P.l2;
      readout.innerHTML = `<div><span class="k">covariance</span> [[${fmt(P.sxx, 3)}, ${fmt(P.sxy, 3)}], [${fmt(P.sxy, 3)}, ${fmt(P.syy, 3)}]]</div>` +
        `<div><span class="k">eigenvalues</span> λ₁ = ${fmt(P.l1, 3)}, λ₂ = ${fmt(P.l2, 3)}</div>` +
        `<div><span class="k">PC1 explains</span> ${(100 * P.l1 / tot).toFixed(1)}% of the variance</div>` +
        `<div class="k">${S.proj ? "Keeping one coordinate per point (its position along PC1) loses only the red residuals: the smallest possible total squared error for a line." : "PC1 is the direction of greatest variance; PC2 is perpendicular to it."}</div>`;
    } else {
      if (!svd) makeImage();
      const k = S.k, tot = svd.s.reduce((t, s) => t + s * s, 0), kept = svd.s.slice(0, k).reduce((t, s) => t + s * s, 0);
      const err = Math.sqrt(Math.max(0, tot - kept)), store = k * (2 * N + 1);
      readout.innerHTML = `<div><span class="k">storage</span> k(m + n + 1) = ${store} numbers vs mn = ${N * N} (${(100 * store / (N * N)).toFixed(1)}%)</div>` +
        `<div><span class="k">‖A − A_k‖₂</span> = σ_${k + 1} = ${k < N ? fmt(svd.s[k], 3) : 0}</div>` +
        `<div><span class="k">‖A − A_k‖_F / ‖A‖_F</span> ${fmt(err / Math.sqrt(tot), 3)}</div>` +
        `<div class="k">Eckart–Young: no rank-k matrix is closer to A. The gradient alone is nearly rank 1; the sharp diagonal line and the letter need many more terms.</div>`;
    }
    st.redraw();
  }
  makeCloud(); sync();
});
