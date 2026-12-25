/* Modular arithmetic: clock arithmetic, the multiplication table mod n (units and inverses), and times-table chords. */
CM.register("modclock", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const S = { mode: 0, n: 12, a: 9, b: 5, op: 0, k: 2, chordN: 120 };
  const mod = (x, n) => ((x % n) + n) % n;
  const powmod = (b, e, n) => { let r = 1 % n; b = mod(b, n); while (e > 0) { if (e & 1) r = r * b % n; b = b * b % n; e >>= 1; } return r; };
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Clock" }, { label: "Table & inverses" }, { label: "Times-table circle" }], i => { S.mode = i; sync(); });
  const nS = ui.slider({ label: "n", min: 2, max: 24, step: 1, value: S.n, onInput: v => { S.n = v; sync(); } });
  const aS = ui.slider({ label: "a", min: 0, max: 40, step: 1, value: S.a, onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: 0, max: 40, step: 1, value: S.b, onInput: v => { S.b = v; sync(); } });
  const opChips = ui.chips([{ tex: "a + b" }, { tex: "a \\times b" }, { tex: "a^b" }], i => { S.op = i; sync(); });
  const clockBox = h("div", { style: "display:grid;gap:.5rem" }, aS.el, bS.el, opChips.el);
  const kS = ui.slider({ label: "k", min: 2, max: 60, step: 1, value: S.k, onInput: v => { S.k = v; sync(); } });
  const cnS = ui.slider({ label: "points", min: 10, max: 300, step: 1, value: S.chordN, onInput: v => { S.chordN = v; sync(); } });
  const chordBox = h("div", { style: "display:grid;gap:.5rem" }, kS.el, cnS.el, h("div", { class: "k", style: "font-size:.82rem" }, "Join x to k·x mod n. Try k = 2, 3, 51, 99."));
  const formula = h("div", { style: "font-size:1.02rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Modulus", nS.el), ...ui.section("Operands", clockBox), ...ui.section("Chords", chordBox),
    ...ui.section("Result", formula), readout)));

  let hover = null;
  function draw(ctx, w, hgt) {
    const n = S.n;
    if (S.mode === 0) {
      const R = Math.min(w, hgt) * 0.36, cx = w / 2, cy = hgt / 2;
      const P = i => [cx + R * Math.sin(2 * Math.PI * i / n), cy - R * Math.cos(2 * Math.PI * i / n)];
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      const res = result(), a = mod(S.a, n);
      // walk: for +, step b from a; for ×, show a added b times
      if (S.op < 2) {
        const steps = S.op === 0 ? Array.from({ length: S.b }, (_, i) => mod(a + i + 1, n)) : Array.from({ length: S.b }, (_, i) => mod(a * (i + 1), n));
        let prev = S.op === 0 ? a : 0;
        ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.globalAlpha = .55;
        steps.slice(0, 60).forEach(s => { const [x1, y1] = P(prev), [x2, y2] = P(s); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 * .8 + cx * .2, (y1 + y2) / 2 * .8 + cy * .2, x2, y2); ctx.stroke(); prev = s; });
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < n; i++) {
        const [x, y] = P(i), isA = i === a, isR = i === res;
        ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fillStyle = isR ? C.ink : isA ? C.fillBlue : C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = isR ? C.paper : C.ink; ctx.font = `600 13px ${C.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(i), x, y);
      }
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      // hand
      const [hx, hy] = P(res); ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (hx - cx) * .78, cy + (hy - cy) * .78); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    } else if (S.mode === 1) {
      const pad = 26, cell = Math.min((w - pad - 10) / n, (hgt - pad - 10) / n), ox = (w - cell * n - pad) / 2 + pad, oy = (hgt - cell * n - pad) / 2 + pad;
      ctx.font = `${Math.max(8, Math.min(13, cell * .45))}px ${C.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = gcd(i, n) === 1 ? C.ink : C.ink3;
        ctx.fillText(String(i), ox - pad / 2, oy + (i + .5) * cell); ctx.fillText(String(i), ox + (i + .5) * cell, oy - pad / 2);
        for (let j = 0; j < n; j++) {
          const v = i * j % n, hov = hover && (hover[0] === i || hover[1] === j);
          ctx.fillStyle = v === 1 ? C.ink : v === 0 ? C.fillRed : `rgba(31,78,140,${0.06 + 0.5 * v / n})`;
          ctx.globalAlpha = hov ? 1 : 0.92; ctx.fillRect(ox + j * cell + .5, oy + i * cell + .5, cell - 1, cell - 1); ctx.globalAlpha = 1;
          if (cell > 17) { ctx.fillStyle = v === 1 ? C.paper : C.ink; ctx.fillText(String(v), ox + (j + .5) * cell, oy + (i + .5) * cell); }
        }
      }
      if (hover) { ctx.strokeStyle = C.amber; ctx.lineWidth = 2.5; ctx.strokeRect(ox + hover[1] * cell, oy + hover[0] * cell, cell, cell); }
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      geo = { ox, oy, cell };
    } else {
      const N = S.chordN, R = Math.min(w, hgt) * 0.42, cx = w / 2, cy = hgt / 2;
      const P = i => [cx + R * Math.cos(Math.PI + 2 * Math.PI * i / N), cy - R * Math.sin(Math.PI + 2 * Math.PI * i / N)];
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.strokeStyle = C.blue; ctx.lineWidth = .8; ctx.globalAlpha = .65; ctx.beginPath();
      for (let i = 0; i < N; i++) { const [x1, y1] = P(i), [x2, y2] = P(S.k * i % N); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  let geo = null;
  const st = stage(stageEl, draw);
  st.canvas.addEventListener("pointermove", e => {
    if (S.mode !== 1 || !geo) return;
    const b = st.canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    const j = Math.floor((x - geo.ox) / geo.cell), i = Math.floor((y - geo.oy) / geo.cell);
    const nh = i >= 0 && j >= 0 && i < S.n && j < S.n ? [i, j] : null;
    if (JSON.stringify(nh) !== JSON.stringify(hover)) { hover = nh; sync(); }
  });
  st.canvas.addEventListener("pointerleave", () => { hover = null; sync(); });

  function result() { const n = S.n; return S.op === 0 ? mod(S.a + S.b, n) : S.op === 1 ? mod(S.a * S.b, n) : powmod(S.a, S.b, n); }
  function sync() {
    const n = S.n;
    clockBox.hidden = clockBox.previousElementSibling.hidden = S.mode !== 0;
    chordBox.hidden = chordBox.previousElementSibling.hidden = S.mode !== 2;
    nS.el.hidden = nS.el.previousElementSibling.hidden = S.mode === 2;
    if (S.mode === 0) {
      const sym = ["+", "\\times", "^"][S.op], r = result();
      tex(formula, S.op === 2 ? `${S.a}^{${S.b}} \\equiv ${r} \\pmod{${n}}` : `${S.a} ${sym} ${S.b} = ${S.op === 0 ? S.a + S.b : S.a * S.b} \\equiv ${r} \\pmod{${n}}`, true);
      readout.innerHTML = `<div><span class="k">${S.a} mod ${n}</span> = ${mod(S.a, n)}  <span class="k">${S.b} mod ${n}</span> = ${mod(S.b, n)}</div>` +
        `<div class="k">Reduce first, then operate. You get the same answer and the numbers stay small.</div>` +
        (S.op === 2 && gcd(S.a, n) === 1 ? `<div class="k">Order of ${mod(S.a, n)} mod ${n}: ${(() => { for (let k = 1; k <= n; k++) if (powmod(S.a, k, n) === 1) return k; return "—"; })()}</div>` : "");
    } else if (S.mode === 1) {
      const units = [...Array(n).keys()].filter(i => gcd(i, n) === 1);
      const inv = i => [...Array(n).keys()].find(j => i * j % n === 1);
      tex(formula, hover ? `${hover[0]} \\times ${hover[1]} \\equiv ${hover[0] * hover[1] % n} \\pmod{${n}}` : `\\mathbb Z_{${n}}^{\\times} = \\{${units.join(", ")}\\}`, true);
      readout.innerHTML = `<div><span class="k">units</span> ${units.length} = φ(${n})${units.length === n - 1 ? '  <span class="k">(n is prime: every non-zero element is invertible)</span>' : ""}</div>` +
        `<div><span class="k">inverses</span> ${units.slice(0, 12).map(u => `${u}⁻¹=${inv(u)}`).join("  ")}${units.length > 12 ? " …" : ""}</div>` +
        `<div class="k">Dark cells are products ≡ 1. A row has one exactly when gcd(a, ${n}) = 1.</div>`;
    } else {
      tex(formula, `x \\mapsto ${S.k}x \\bmod ${S.chordN}`, true);
      readout.innerHTML = `<div class="k">${S.k === 2 ? "k = 2 traces a cardioid." : S.k === 3 ? "k = 3: a nephroid (two cusps)." : `${S.k - 1} cusps appear for small k.`}</div>`;
    }
    st.redraw();
  }
  sync();
});
