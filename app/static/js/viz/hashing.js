/* Balls into bins: drop keys into m hash buckets; watch the first collision (birthday), the fullest bucket, and when every bucket is hit (coupon collector). */
CM.register("hashing", root => {
  const { h, stage, fmt, colors, ui } = CM;
  const C = colors();
  const S = { m: 40, loads: [], k: 0, first: 0, cover: 0, last: -1 };
  const H = m => { let s = 0; for (let i = 1; i <= m; i++) s += 1 / i; return s; };
  function reset() { S.loads = Array(S.m).fill(0); S.k = 0; S.first = 0; S.cover = 0; S.last = -1; }
  function drop(times, untilCover = false) {
    for (let t = 0; untilCover ? !S.cover && t < 100000 : t < times; t++) {
      const b = Math.floor(Math.random() * S.m);
      S.loads[b]++; S.k++; S.last = b;
      if (!S.first && S.loads[b] === 2) S.first = S.k;
      if (!S.cover && S.loads.every(v => v > 0)) S.cover = S.k;
    }
    sync();
  }

  const stageEl = h("div", { class: "viz-stage wide" }, h("div", { class: "viz-hint", style: "top:.5rem;bottom:auto" }, "Each key lands in a uniformly random bucket"));
  const mS = ui.slider({ label: "m", min: 10, max: 120, step: 1, value: S.m, format: v => String(v), onInput: v => { S.m = v; reset(); sync(); } });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Buckets", mS.el),
    ...ui.section("Insert keys", h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap" },
      btn("+1", () => drop(1), "btn small primary"), btn("+10", () => drop(10)), btn("Fill to n = m", () => drop(Math.max(0, S.m - S.k))),
      btn("Until every bucket is hit", () => drop(0, true)), btn("Reset", () => { reset(); sync(); }, "btn small ghost"))),
    readout)));

  function draw(ctx, w, hgt) {
    const m = S.m, pad = 28, bw = (w - 2 * pad) / m, maxL = Math.max(6, ...S.loads), cell = Math.min(34, (hgt - 80) / maxL), cw = Math.max(2, bw * 0.84);
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, hgt - 30); ctx.lineTo(w - pad, hgt - 30); ctx.stroke();
    // expected load n/m
    const exp = S.k / m;
    if (S.k) {
      const y = hgt - 30 - exp * cell;
      ctx.strokeStyle = C.green; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.green; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(`average load n/m = ${fmt(exp, 2)}`, pad + 4, y - 5);
    }
    const maxNow = Math.max(0, ...S.loads);
    S.loads.forEach((L, i) => {
      for (let j = 0; j < L; j++) {
        const x = pad + i * bw + (bw - cw) / 2, y = hgt - 30 - (j + 1) * cell;
        ctx.fillStyle = i === S.last && j === L - 1 ? C.amber : L === maxNow && L > 1 ? C.red : C.blue;
        ctx.fillRect(x, y + 1, cw, cell - 2);
      }
      if (L === 0 && S.k) { ctx.fillStyle = C.ink3; ctx.fillRect(pad + i * bw + bw / 2 - 1, hgt - 27, 2, 4); }
    });
    ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; ctx.textAlign = "center";
    for (let i = 0; i < m; i += Math.ceil(m / 12)) ctx.fillText(String(i), pad + (i + 0.5) * bw, hgt - 14);
    ctx.textAlign = "left";
  }
  const st = stage(stageEl, draw);

  function sync() {
    const m = S.m, maxNow = Math.max(0, ...S.loads), empty = S.loads.filter(v => !v).length;
    const bday = Math.sqrt(Math.PI * m / 2), coupon = m * H(m);
    readout.innerHTML =
      `<div><span class="k">keys n</span> ${S.k}  <span class="k">empty buckets</span> ${empty} <span class="k">(expected ${fmt(m * (1 - 1 / m) ** S.k, 3)})</span></div>` +
      `<div><span class="k">first collision</span> ${S.first ? "key " + S.first : "not yet"} <span class="k">(expected ≈ √(πm/2) = ${fmt(bday, 3)})</span></div>` +
      `<div><span class="k">fullest bucket</span> ${maxNow} <span class="k">(red)</span></div>` +
      `<div><span class="k">every bucket hit</span> ${S.cover ? "after " + S.cover + " keys" : "not yet"} <span class="k">(expected mH_m = ${fmt(coupon, 4)})</span></div>`;
    st.redraw();
  }
  reset(); sync();
});
