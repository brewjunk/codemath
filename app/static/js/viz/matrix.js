/* Matrix transformations: drag the basis vectors and watch the whole plane follow. */
CM.register("matrix", (root, opts = {}) => {
  const { h, stage, draggable, tween, fmt, colors, tex } = CM;
  const C = colors();
  const S = {
    m: opts.m || [1.5, -0.5, 0.5, 1], // [a, b, c, d]; columns are î = (a, c), ĵ = (b, d)
    v: opts.v || [1.5, 1],            // test vector (input space)
    showV: opts.showV ?? true, showEig: opts.showEig ?? false, showOrig: true, snap: true,
  };
  let stopAnim = null;

  // ---------- Layout ----------
  const stageEl = h("div", { class: "viz-stage" }, h("div", { class: "viz-hint" }, "Drag the red and green arrow tips"));
  const cells = [0, 1, 2, 3].map(i => h("input", {
    type: "number", step: "0.1", class: i % 2 === 0 ? "c1" : "c2",
    "aria-label": ["a (top left)", "b (top right)", "c (bottom left)", "d (bottom right)"][i],
  }));
  const readout = h("div", { class: "viz-readout" });
  const presets = [
    ["Identity", [1, 0, 0, 1]], ["Rotate 90°", [0, -1, 1, 0]],
    ["Rotate 30°", [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6), Math.sin(Math.PI / 6), Math.cos(Math.PI / 6)]],
    ["Shear", [1, 1, 0, 1]], ["Reflect y = x", [0, 1, 1, 0]], ["Scale ×2", [2, 0, 0, 2]],
    ["Stretch", [2, 0, 0, 0.5]], ["Squash (det 0)", [1, 2, 0.5, 1]],
  ];
  const chips = h("div", { class: "chips" }, presets.map(([name, m]) =>
    h("button", { class: "chip", type: "button", onclick: () => animateTo(m) }, name)));
  const toggle = (label, key) => {
    const input = h("input", { type: "checkbox" });
    input.checked = S[key];
    input.addEventListener("change", () => { S[key] = input.checked; sync(); });
    return h("label", { class: "toggle" }, input, label);
  };
  const playBtn = h("button", { class: "btn small", type: "button", onclick: () => {
    const target = S.m.slice(); S.m = [1, 0, 0, 1]; animateTo(target, 1100);
  } }, "▶ Play from identity");

  const panel = h("div", { class: "viz-panel" },
    h("h3", {}, "Matrix A"),
    h("div", { class: "matrix-edit" }, h("span", { class: "bracket" }, "["), h("div", { class: "matrix-cells" }, cells), h("span", { class: "bracket" }, "]")),
    playBtn,
    h("h3", {}, "Presets"), chips,
    h("h3", {}, "Show"),
    h("div", { style: "display:grid;gap:.4rem" },
      toggle("Original grid", "showOrig"), toggle("Test vector v", "showV"),
      toggle("Eigenvector lines", "showEig"), toggle("Snap to 0.5", "snap")),
    readout,
  );
  root.append(h("div", { class: "viz-grid" }, stageEl, panel));

  cells.forEach((inp, i) => inp.addEventListener("input", () => {
    const v = parseFloat(inp.value);
    if (!isNaN(v)) { stopAnim?.(); S.m[i] = v; sync(false); }
  }));

  // ---------- Geometry ----------
  let unit = 40, ox = 0, oy = 0;
  const toScreen = (x, y) => [ox + x * unit, oy - y * unit];
  const toWorld = (px, py) => [(px - ox) / unit, (oy - py) / unit];
  const apply = ([a, b, c, d], [x, y]) => [a * x + b * y, c * x + d * y];
  const snapV = v => S.snap ? Math.round(v * 2) / 2 : Math.round(v * 100) / 100;

  function eigen([a, b, c, d]) {
    const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
    if (disc < -1e-9) return { complex: true, re: tr / 2, im: Math.sqrt(-disc) / 2 };
    const r = Math.sqrt(Math.max(0, disc));
    const vals = [(tr + r) / 2, (tr - r) / 2];
    const vecs = vals.map(l => {
      if (Math.abs(b) > 1e-9) return [b, l - a];
      if (Math.abs(c) > 1e-9) return [l - d, c];
      return null; // diagonal: axes
    });
    if (!vecs[0]) return { vals, vecs: Math.abs(a - d) < 1e-9 ? [] : [[1, 0], [0, 1]], all: Math.abs(a - d) < 1e-9 };
    return { vals, vecs: Math.abs(vals[0] - vals[1]) < 1e-9 ? [vecs[0]] : vecs };
  }

  // ---------- Drawing ----------
  function arrow(ctx, from, to, color, width = 3) {
    const [x1, y1] = toScreen(...from), [x2, y2] = toScreen(...to);
    const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
    if (len < 2) return;
    const head = Math.min(12, len * 0.4);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * head * 0.8, y2 - Math.sin(ang) * head * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
    ctx.closePath(); ctx.fill();
  }
  function label(ctx, [x, y], text, color, dx = 10, dy = -10) {
    const [px, py] = toScreen(x, y);
    ctx.font = `italic 600 16px ${C.serif}`; ctx.fillStyle = color;
    ctx.fillText(text, px + dx, py + dy);
  }
  function line(ctx, p, q) {
    const [x1, y1] = toScreen(...p), [x2, y2] = toScreen(...q);
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  }

  function draw(ctx, w, hgt) {
    unit = Math.min(w, hgt) / 11; ox = w / 2; oy = hgt / 2;
    const N = 14, m = S.m;

    if (S.showOrig) {
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = -N; i <= N; i++) { line(ctx, [i, -N], [i, N]); line(ctx, [-N, i], [N, i]); }
      ctx.stroke();
      ctx.strokeStyle = C.axis; ctx.beginPath(); line(ctx, [-N, 0], [N, 0]); line(ctx, [0, -N], [0, N]); ctx.stroke();
    }

    // Transformed grid
    ctx.strokeStyle = C.lineBlue; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = -N; i <= N; i++) {
      if (i === 0) continue;
      line(ctx, apply(m, [i, -N]), apply(m, [i, N]));
      line(ctx, apply(m, [-N, i]), apply(m, [N, i]));
    }
    ctx.stroke();
    ctx.strokeStyle = C.blue; ctx.lineWidth = 1.6; ctx.beginPath();
    line(ctx, apply(m, [-N, 0]), apply(m, [N, 0])); line(ctx, apply(m, [0, -N]), apply(m, [0, N])); ctx.stroke();

    // Unit square image (area = |det|)
    const det = m[0] * m[3] - m[1] * m[2];
    const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(p => toScreen(...apply(m, p)));
    ctx.beginPath(); sq.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = det < 0 ? C.fillRed : C.fillAmber; ctx.fill();
    ctx.strokeStyle = det < 0 ? C.red : C.amber; ctx.lineWidth = 1.5; ctx.stroke();
    const [cx, cy] = toScreen(...apply(m, [0.5, 0.5]));
    ctx.font = `600 12px ${C.mono}`; ctx.fillStyle = det < 0 ? C.red : C.amber; ctx.textAlign = "center";
    ctx.fillText(`area ${fmt(Math.abs(det))}`, cx, cy + 4); ctx.textAlign = "left";

    // Eigenvector lines
    if (S.showEig) {
      const e = eigen(m);
      if (!e.complex) {
        ctx.setLineDash([6, 5]); ctx.strokeStyle = C.purple; ctx.lineWidth = 1.5;
        for (const [x, y] of e.all ? [] : e.vecs) {
          const L = Math.hypot(x, y) || 1, k = 30 / L;
          ctx.beginPath(); line(ctx, [-x * k, -y * k], [x * k, y * k]); ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }

    // Test vector
    if (S.showV) {
      ctx.setLineDash([4, 4]); ctx.globalAlpha = .5; arrow(ctx, [0, 0], S.v, C.purple, 2); ctx.globalAlpha = 1; ctx.setLineDash([]);
      const av = apply(m, S.v);
      arrow(ctx, [0, 0], av, C.purple, 2.5);
      ctx.globalAlpha = .7; label(ctx, S.v, "v", C.purple); ctx.globalAlpha = 1;
      label(ctx, av, "Av", C.purple);
      const [vx, vy] = toScreen(...S.v);
      ctx.beginPath(); ctx.arc(vx, vy, 5, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.purple; ctx.lineWidth = 2; ctx.stroke();
    }

    // Basis vectors
    const i = [m[0], m[2]], j = [m[1], m[3]];
    arrow(ctx, [0, 0], i, C.red, 3.5); arrow(ctx, [0, 0], j, C.green, 3.5);
    label(ctx, i, "î", C.red); label(ctx, j, "ĵ", C.green);
    for (const [p, col] of [[i, C.red], [j, C.green]]) {
      const [px, py] = toScreen(...p);
      ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fillStyle = col; ctx.globalAlpha = .18; ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  const st = stage(stageEl, draw);

  const handle = (get, set) => ({
    hit: (x, y) => { const [px, py] = toScreen(...get()); return Math.hypot(px - x, py - y) < 16; },
    move: (x, y) => { stopAnim?.(); const [wx, wy] = toWorld(x, y); set(snapV(wx), snapV(wy)); },
  });
  draggable(st.canvas, () => [
    handle(() => [S.m[0], S.m[2]], (x, y) => { S.m[0] = x; S.m[2] = y; }),
    handle(() => [S.m[1], S.m[3]], (x, y) => { S.m[1] = x; S.m[3] = y; }),
    ...(S.showV ? [handle(() => S.v, (x, y) => { S.v = [x, y]; })] : []),
  ], () => sync());

  function animateTo(target, ms = 650) {
    stopAnim?.();
    stopAnim = tween(S.m.slice(), target, ms, vals => { S.m = vals; sync(); }, () => { S.m = target.slice(); sync(); stopAnim = null; });
  }

  // ---------- Readout ----------
  // Is the test vector an eigenvector? (Av parallel to v)
  function eigenHit(av) {
    const [x, y] = S.v, L = Math.hypot(x, y);
    if (!S.showV || L < 1e-9) return "";
    const cross = x * av[1] - y * av[0];
    if (Math.abs(cross) > 1e-6 * Math.max(1, L * Math.hypot(...av))) return "";
    const lam = (x * av[0] + y * av[1]) / (L * L);
    return `<div style="color:var(--v-purple);font-family:var(--serif);font-style:italic">v is an eigenvector: Av = ${fmt(lam)}·v</div>`;
  }

  function sync(updateInputs = true) {
    const m = S.m, det = m[0] * m[3] - m[1] * m[2];
    if (updateInputs) cells.forEach((c, k) => { if (document.activeElement !== c) c.value = fmt(m[k], 2).replace("−", "-"); });
    const av = apply(m, S.v), e = eigen(m);
    const eigTxt = e.complex
      ? `<span class="k">λ</span> ${fmt(e.re)} ± ${fmt(e.im)}i <span class="k">(no real eigenvectors: every direction gets turned)</span>`
      : `<span class="k">λ</span> ${[...new Set(e.vals.map(v => fmt(v)))].join(", ")}`;
    readout.innerHTML =
      `<div><span class="k">det A</span> = ${fmt(det)}${det === 0 || Math.abs(det) < 1e-9 ? ' <span class="k">(collapses!)</span>' : det < 0 ? ' <span class="k">(flips)</span>' : ""}</div>` +
      `<div><span class="k">î →</span> (${fmt(m[0])}, ${fmt(m[2])})</div>` +
      `<div><span class="k">ĵ →</span> (${fmt(m[1])}, ${fmt(m[3])})</div>` +
      (S.showV ? `<div><span class="k">v</span> (${fmt(S.v[0])}, ${fmt(S.v[1])}) <span class="k">→ Av</span> (${fmt(av[0])}, ${fmt(av[1])})</div>` : "") +
      (S.showEig ? `<div>${eigTxt}</div>` : "") + eigenHit(av);
    st.redraw();
  }
  sync();
});
