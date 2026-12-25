/* Diffie–Hellman: Alice and Bob agree on a shared secret over a public channel; the powers of g mod p scatter, which is why the discrete log is hard. */
CM.register("dh", root => {
  const { h, stage, colors, tex, ui } = CM;
  const C = colors();
  const PRIMES = [11, 23, 47, 101, 227];
  const powmod = (b, e, m) => { let r = 1, B = b % m; while (e > 0) { if (e & 1) r = r * B % m; B = B * B % m; e >>= 1; } return r; };
  const order = (g, p) => { let x = g % p, k = 1; while (x !== 1) { x = x * g % p; k++; } return k; };
  const primRoot = p => { for (let g = 2; g < p; g++) if (order(g, p) === p - 1) return g; return 2; };
  const S = { pi: 1, g: 5, a: 6, b: 15, view: 0, eve: false };

  const stageEl = h("div", { class: "viz-stage" });
  const pChips = ui.chips(PRIMES.map(p => ({ tex: `p = ${p}` })), i => { S.pi = i; S.g = primRoot(PRIMES[i]); clamp(); sync(); }, 1);
  const gS = ui.slider({ label: "g", min: 2, max: 22, step: 1, value: S.g, onInput: v => { S.g = v; sync(); } });
  const aS = ui.slider({ label: "a", min: 1, max: 21, step: 1, value: S.a, onInput: v => { S.a = v; sync(); } });
  const bS = ui.slider({ label: "b", min: 1, max: 21, step: 1, value: S.b, onInput: v => { S.b = v; sync(); } });
  const viewChips = ui.chips([{ label: "Key exchange" }, { label: "Powers of g" }], i => { S.view = i; sync(); });
  const eveT = ui.toggle("Show what Eve sees", false, v => { S.eve = v; sync(); });
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Public parameters", pChips.el, gS.el), ...ui.section("Private keys", aS.el, bS.el, eveT),
    ...ui.section("View", viewChips.el), ...ui.section("Maths", formula), readout)));

  function clamp() {
    const p = PRIMES[S.pi];
    [gS, aS, bS].forEach((s, i) => { s.input.max = p - 2; });
    S.g = Math.min(S.g, p - 2); S.a = Math.min(S.a, p - 2); S.b = Math.min(S.b, p - 2);
    gS.set(S.g); aS.set(S.a); bS.set(S.b);
  }

  function draw(ctx, w, hgt) {
    const p = PRIMES[S.pi], g = S.g, A = powmod(g, S.a, p), B = powmod(g, S.b, p), K = powmod(A, S.b, p);
    if (S.view === 0) {
      const colW = w / 3, top = 30;
      const box = (x, y, ww, title, lines, col, hidden) => {
        ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, ww, 34 + lines.length * 22);
        ctx.fillStyle = col; ctx.font = `600 14px ${C.serif}`; ctx.fillText(title, x + 10, y + 20);
        ctx.font = `13px ${C.mono}`; lines.forEach((l, i) => { ctx.fillStyle = hidden && hidden[i] ? C.ink3 : C.ink; ctx.fillText(l, x + 10, y + 44 + i * 22); });
      };
      box(14, top, colW - 28, "Alice", [`secret a = ${S.a}`, `A = g^a mod p`, `  = ${A}`, `receives B = ${B}`, `K = B^a mod p`, `  = ${K}`], C.blue);
      box(colW * 2 + 14, top, colW - 28, "Bob", [`secret b = ${S.b}`, `B = g^b mod p`, `  = ${B}`, `receives A = ${A}`, `K = A^b mod p`, `  = ${powmod(B, S.a, p)}`], C.green);
      box(colW + 14, top, colW - 28, "Public channel", [`p = ${p}`, `g = ${g}`, `A = ${A}  →`, `←  B = ${B}`], C.ink3);
      // arrows
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(colW - 14, top + 88); ctx.lineTo(colW + 14, top + 88); ctx.moveTo(colW * 2 - 14, top + 110); ctx.lineTo(colW * 2 + 14, top + 110); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.red; ctx.font = `600 15px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillText(`shared secret K = g^(ab) mod p = ${K}`, w / 2, top + 210); ctx.textAlign = "left";
      if (S.eve) {
        const y = top + 240; ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.strokeRect(colW + 14, y, colW - 28, 110);
        ctx.fillStyle = C.amber; ctx.font = `600 14px ${C.serif}`; ctx.fillText("Eve (eavesdropper)", colW + 24, y + 20);
        ctx.fillStyle = C.ink; ctx.font = `12px ${C.mono}`;
        ctx.fillText(`knows p, g, A, B`, colW + 24, y + 42); ctx.fillText(`needs a = log_g A`, colW + 24, y + 62);
        let tries = 0, x = 1; for (let k = 1; k < p; k++) { x = x * g % p; tries++; if (x === A) break; }
        ctx.fillText(`brute force: ${tries} tries here`, colW + 24, y + 82); ctx.fillStyle = C.ink3; ctx.fillText(`(~2^2048 for real p)`, colW + 24, y + 100);
      }
      return;
    }
    // powers of g around a circle
    const cx = w / 2, cy = hgt / 2 + 6, R = Math.min(w, hgt) / 2 - 36, ord = order(g, p);
    const pos = v => { const t = (v - 1) / (p - 1) * 2 * Math.PI - Math.PI / 2; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; };
    ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    const seq = []; let x = 1; for (let k = 1; k <= ord; k++) { x = x * g % p; seq.push(x); }
    ctx.strokeStyle = C.blue; ctx.globalAlpha = .45; ctx.lineWidth = 1.2; ctx.beginPath(); seq.forEach((v, i) => { const [X, Y] = pos(v); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.globalAlpha = 1;
    for (let v = 1; v < p; v++) {
      const [X, Y] = pos(v), hit = seq.includes(v), isA = v === A;
      ctx.fillStyle = isA ? C.red : hit ? C.blue : C.rule; ctx.beginPath(); ctx.arc(X, Y, isA ? 6 : hit ? 4 : 2.5, 0, 7); ctx.fill();
      if (p <= 47) { ctx.fillStyle = C.ink3; ctx.font = `10px ${C.mono}`; ctx.textAlign = "center"; const [lx, ly] = [cx + (R + 14) * (X - cx) / R, cy + (R + 14) * (Y - cy) / R]; ctx.fillText(String(v), lx, ly + 3); ctx.textAlign = "left"; }
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 12px ${C.serif}`; ctx.fillText(`g^1, g^2, … mod ${p}, joined in order. Red: A = g^a`, 12, 16);
  }
  const st = stage(stageEl, draw);

  function sync() {
    const p = PRIMES[S.pi], g = S.g, A = powmod(g, S.a, p), B = powmod(g, S.b, p), K = powmod(A, S.b, p), ord = order(g, p);
    tex(formula, `\\begin{aligned} A &= g^a = ${g}^{${S.a}} \\equiv ${A} \\\\ B &= g^b = ${g}^{${S.b}} \\equiv ${B} \\\\ K &= B^a = A^b = g^{ab} \\equiv ${K} \\end{aligned}`, true);
    readout.innerHTML = `<div><span class="k">order of g</span> ${ord} ${ord === p - 1 ? "(a primitive root: its powers hit every nonzero residue)" : `(only ${ord} of the ${p - 1} residues: a weak choice of g)`}</div>` +
      (S.view === 1 ? `<div class="k">Computing g^a is fast (square-and-multiply). Going back from A to a, the discrete log, means searching a sequence that looks random.</div>` : `<div class="k">Both sides compute g^(ab) without ever sending a or b.</div>`);
    st.redraw();
  }
  clamp(); sync();
});
