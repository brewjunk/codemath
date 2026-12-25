/* Primes: step through the sieve of Eratosthenes; compare π(n) with n/ln n; run Fermat and Miller–Rabin tests on any n, including Carmichael numbers. */
CM.register("sieve", root => {
  const { h, stage, fmt, colors, tex, ui } = CM;
  const C = colors();
  const N = 120;
  const S = { mode: 0, step: 0, n: 561, base: 2 };
  const PR = (() => { const p = Array(N + 1).fill(true); p[0] = p[1] = false; for (let i = 2; i * i <= N; i++) if (p[i]) for (let j = i * i; j <= N; j += i) p[j] = false; return p; })();
  const SP = PR.map((v, i) => v ? i : 0).filter(Boolean);
  const STEPS = SP.filter(p => p * p <= N);  // primes that actually cross things out
  const powmod = (b, e, m) => { let r = 1n, B = BigInt(b) % BigInt(m), E = BigInt(e); const Mb = BigInt(m); while (E > 0n) { if (E & 1n) r = r * B % Mb; B = B * B % Mb; E >>= 1n; } return Number(r); };
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  // Korselt's criterion: composite, squarefree, and p - 1 | n - 1 for every prime p | n.
  const isCarmichael = n => { if (n < 3 || isPrime(n)) return false; let m = n, k = 0;
    for (let p = 2; p * p <= m; p++) if (m % p === 0) { m /= p; k++; if (m % p === 0 || (n - 1) % (p - 1)) return false; }
    if (m > 1) { k++; if ((n - 1) % (m - 1)) return false; } return k >= 2; };

  const stageEl = h("div", { class: "viz-stage" });
  const modeChips = ui.chips([{ label: "Sieve" }, { label: "Prime counting" }, { label: "Primality tests" }], i => { S.mode = i; sync(); });
  const prev = h("button", { class: "btn small", type: "button", onclick: () => { S.step = Math.max(0, S.step - 1); sync(); } }, "← Back");
  const next = h("button", { class: "btn small primary", type: "button", onclick: () => { S.step = Math.min(STEPS.length + 1, S.step + 1); sync(); } }, "Next prime →");
  const sieveBox = h("div", { style: "display:flex;gap:.4rem" }, prev, next);
  const nIn = h("input", { class: "rank-input", type: "number", min: 3, max: 1e9, value: S.n, style: "width:8rem", oninput: () => { const v = parseInt(nIn.value, 10); if (v >= 3 && v <= 1e9) { S.n = v; sync(); } } });
  const nChips = ui.chips([{ label: "97" }, { label: "91" }, { label: "561" }, { label: "1105" }, { label: "7919" }, { label: "1000003" }], i => { S.n = [97, 91, 561, 1105, 7919, 1000003][i]; nIn.value = S.n; sync(); }, 2);
  const bS = ui.slider({ label: "a", min: 2, max: 12, step: 1, value: 2, onInput: v => { S.base = v; sync(); } });
  const testBox = h("div", { style: "display:grid;gap:.5rem" }, h("div", { style: "display:flex;gap:.5rem;align-items:center" }, h("span", { class: "k" }, "n ="), nIn), nChips.el, bS.el);
  const formula = h("div", { style: "font-size:.95rem;line-height:1.9;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Step", sieveBox), ...ui.section("Test a number", testBox), ...ui.section("Maths", formula), readout)));

  function sieveState() {
    const crossed = Array(N + 1).fill(0);  // 0 = unknown, p = crossed out by p
    STEPS.slice(0, S.step).forEach(p => { for (let j = p * p; j <= N; j += p) if (!crossed[j]) crossed[j] = p; });
    return crossed;
  }
  const PCOL = [C.blue, C.amber, C.green, C.purple, C.red];

  function draw(ctx, w, hgt) {
    if (S.mode === 0) {
      const cols = 12, rows = Math.ceil(N / cols), cell = Math.min((w - 20) / cols, (hgt - 20) / rows), ox = (w - cell * cols) / 2, oy = 10;
      const crossed = sieveState(), cur = STEPS[S.step - 1], done = S.step > STEPS.length;
      for (let k = 1; k <= N; k++) {
        const x = ox + ((k - 1) % cols) * cell, y = oy + Math.floor((k - 1) / cols) * cell, c = crossed[k];
        const prime = k >= 2 && !c && (done || STEPS.slice(0, S.step).includes(k));
        ctx.fillStyle = prime ? C.fillBlue : C.paper; ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
        ctx.strokeStyle = k === cur ? C.ink : C.rule; ctx.lineWidth = k === cur ? 2.4 : 1; ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
        ctx.fillStyle = c ? C.ink3 : prime ? C.blue : C.ink; ctx.font = `${prime ? "600 " : ""}${Math.round(cell * .32)}px ${C.mono}`; ctx.textAlign = "center";
        ctx.fillText(String(k), x + cell / 2, y + cell / 2 + cell * .11); ctx.textAlign = "left";
        if (c) { ctx.strokeStyle = PCOL[STEPS.indexOf(c) % PCOL.length]; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 5, y + cell - 5); ctx.lineTo(x + cell - 5, y + 5); ctx.stroke(); }
      }
      return;
    }
    if (S.mode === 1) {
      const X = 1000, pad = 40, pts = []; let cnt = 0; const pr = Array(X + 1).fill(true);
      for (let i = 2; i <= X; i++) { if (pr[i]) { cnt++; for (let j = i * i; j <= X; j += i) pr[j] = false; } pts.push([i, cnt]); }
      const sx = x => pad + x / X * (w - pad * 2), sy = y => hgt - pad - y / 180 * (hgt - pad * 2);
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, sy(0)); ctx.lineTo(w - pad, sy(0)); ctx.moveTo(pad, sy(0)); ctx.lineTo(pad, pad / 2); ctx.stroke();
      ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`; for (let x = 0; x <= X; x += 200) ctx.fillText(String(x), sx(x) - 8, sy(0) + 14); for (let y = 0; y <= 160; y += 40) ctx.fillText(String(y), 6, sy(y) + 4);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y))); ctx.stroke();
      const curve = (f, col, dash) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = 1.8; ctx.beginPath(); for (let x = 3; x <= X; x += 4) { const y = f(x); x === 3 ? ctx.moveTo(sx(x), sy(y)) : ctx.lineTo(sx(x), sy(y)); } ctx.stroke(); ctx.setLineDash([]); };
      curve(x => x / Math.log(x), C.amber, [6, 4]);
      let li = 0; const Li = []; for (let x = 2; x <= X; x++) { li += 1 / Math.log(x); Li[x] = li; } curve(x => Li[x] || 0, C.green, [2, 3]);
      ctx.font = `italic 12px ${C.serif}`; ctx.fillStyle = C.blue; ctx.fillText("π(n): primes ≤ n", sx(620), sy(150)); ctx.fillStyle = C.amber; ctx.fillText("n / ln n", sx(820), sy(108)); ctx.fillStyle = C.green; ctx.fillText("Li(n) ≈ ∫ dt / ln t", sx(700), sy(185) + 8);
      return;
    }
    // primality tests: show the Miller–Rabin squaring chain for base a
    const n = S.n, a = S.base, pad = 24; let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; }
    const chain = [powmod(a, d, n)]; for (let i = 1; i <= s; i++) chain.push(Number(BigInt(chain[i - 1]) ** 2n % BigInt(n)));
    ctx.fillStyle = C.ink; ctx.font = `italic 13px ${C.serif}`; ctx.fillText(`n − 1 = ${n - 1} = 2^${s} × ${d}`, pad, 26);
    ctx.fillText(`Miller–Rabin chain for a = ${a}: a^d, then square repeatedly (mod n)`, pad, 46);
    const bw = Math.min(150, (w - pad * 2) / (s + 1) - 12), y = hgt / 2 - 30;
    chain.forEach((v, i) => {
      const x = pad + i * (bw + 12), good = v === 1 || v === n - 1;
      ctx.fillStyle = v === n - 1 ? C.fillBlue : v === 1 ? C.fillAmber : C.paper; ctx.fillRect(x, y, bw, 56); ctx.strokeStyle = good ? C.blue : C.ink3; ctx.lineWidth = 1.4; ctx.strokeRect(x, y, bw, 56);
      ctx.fillStyle = C.ink3; ctx.font = `italic 11px ${C.serif}`; ctx.fillText(i === 0 ? `a^${d}` : `a^(${d}·2^${i})`, x + 6, y + 16);
      ctx.fillStyle = C.ink; ctx.font = `600 ${bw < 80 ? 11 : 15}px ${C.mono}`; ctx.fillText(v === n - 1 ? "−1" : String(v), x + 6, y + 42);
      if (i < s) { ctx.fillStyle = C.ink3; ctx.font = `12px ${C.serif}`; ctx.fillText("²→", x + bw - 2, y + 30); }
    });
    const fermat = powmod(a, n - 1, n);
    ctx.fillStyle = C.ink; ctx.font = `13px ${C.serif}`;
    ctx.fillText(`Fermat: a^(n−1) mod n = ${fermat}${fermat === 1 ? "  → passes" : "  → composite!"}`, pad, y + 100);
    ctx.fillText(`Truth (trial division): ${isPrime(n) ? "prime" : `composite (${(() => { for (let k = 2; k * k <= n; k++) if (n % k === 0) return `${k} × ${n / k}`; })()})`}`, pad, y + 124);
    if (gcd(a, n) !== 1) { ctx.fillStyle = C.red; ctx.fillText(`gcd(${a}, ${n}) = ${gcd(a, n)} > 1: this base already reveals a factor`, pad, y + 148); }
  }
  const st = stage(stageEl, draw);

  function mr(n, a) { if (n % 2 === 0) return n === 2; let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; } let x = powmod(a, d, n); if (x === 1 || x === n - 1) return true; for (let i = 1; i < s; i++) { x = Number(BigInt(x) * BigInt(x) % BigInt(n)); if (x === n - 1) return true; } return false; }

  function sync() {
    sieveBox.hidden = sieveBox.previousElementSibling.hidden = S.mode !== 0;
    testBox.hidden = testBox.previousElementSibling.hidden = S.mode !== 2;
    if (S.mode === 0) {
      const cur = STEPS[S.step - 1], done = S.step > STEPS.length;
      tex(formula, `\\text{only need } p \\le \\sqrt{${N}} \\approx ${fmt(Math.sqrt(N), 3)}`, true);
      readout.innerHTML = S.step === 0 ? `<div class="k">Start with 2…${N}. The smallest number not crossed out is prime; cross out its multiples, starting from its square.</div>`
        : done ? `<div><b>Done.</b> Everything left is prime: ${SP.length} primes up to ${N}.</div><div class="k">Composites below ${N} all have a factor ≤ √${N} ≈ ${fmt(Math.sqrt(N), 3)}, so primes 2, 3, 5 and 7 were enough.</div>`
        : `<div><span class="k">prime</span> <b>${cur}</b>: cross out ${cur}², ${cur}² + ${cur}, … (smaller multiples were already crossed out by smaller primes).</div>`;
      next.textContent = S.step === STEPS.length ? "Finish →" : "Next prime →"; next.disabled = done; prev.disabled = S.step === 0;
    } else if (S.mode === 1) {
      tex(formula, `\\pi(n) \\sim \\frac{n}{\\ln n}`, true);
      readout.innerHTML = `<div><span class="k">π(1000)</span> 168 <span class="k">vs</span> 1000/ln 1000 ≈ ${fmt(1000 / Math.log(1000), 4)}</div><div class="k">The prime number theorem: near n, about 1 in ln n numbers is prime. For a 1024-bit RSA prime that's 1 in ≈ 710, so random search finds one quickly.</div>`;
    } else {
      const n = S.n, fooled = [];
      for (let a = 2; a <= 12; a++) if (gcd(a, n) === 1 && powmod(a, n - 1, n) === 1) fooled.push(a);
      const mrPass = [2, 3, 5, 7, 11].every(a => a % n === 0 || mr(n, a));
      tex(formula, `\\begin{aligned} &\\text{Fermat: } p \\text{ prime} \\Rightarrow a^{p-1} \\equiv 1 \\\\ &\\text{MR: } a^d \\equiv 1 \\text{ or some } a^{2^r d} \\equiv -1 \\end{aligned}`, true);
      readout.innerHTML = `<div><span class="k">Fermat passes for bases</span> ${fooled.join(", ") || "none"} <span class="k">(of the coprime bases 2–12)</span></div>` +
        `<div><span class="k">Miller–Rabin, bases 2, 3, 5, 7, 11:</span> ${mrPass ? "probably prime" : "<b>composite</b>"}</div>` +
        (isCarmichael(n) ? `<div class="k">${n} is a <b>Carmichael number</b>: it fools Fermat for every coprime base. Miller–Rabin's square-root check still catches it.</div>` : "");
    }
    st.redraw();
  }
  sync();
});
