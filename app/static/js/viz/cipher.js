/* Classical ciphers: Caesar, affine and Vigenère, with letter-frequency analysis and automatic cracking. */
CM.register("cipher", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const ENG = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074];
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const S = { kind: 0, shift: 3, a: 5, b: 8, key: "LEMON", cracked: "" };
  const SAMPLE = "Mathematics is the queen of the sciences and number theory is the queen of mathematics. A secret shared is no longer a secret, but a key shared in public can still keep one.";
  const mod = (x, n) => ((x % n) + n) % n;
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const inv26 = a => [...Array(26).keys()].find(x => a * x % 26 === 1);

  // Transform letters only; keep case and punctuation.
  const mapText = (text, f) => { let i = 0; return [...text].map(ch => { const u = ch.toUpperCase(), k = A.indexOf(u); if (k < 0) return ch; const out = A[mod(f(k, i++), 26)]; return ch === u ? out : out.toLowerCase(); }).join(""); };
  const keyShifts = () => [...(S.key.toUpperCase().replace(/[^A-Z]/g, "") || "A")].map(c => A.indexOf(c));
  function encrypt(t) {
    if (S.kind === 0) return mapText(t, k => k + S.shift);
    if (S.kind === 1) return mapText(t, k => S.a * k + S.b);
    const ks = keyShifts(); return mapText(t, (k, i) => k + ks[i % ks.length]);
  }
  const counts = t => { const c = Array(26).fill(0); for (const ch of t.toUpperCase()) { const k = A.indexOf(ch); if (k >= 0) c[k]++; } return c; };
  const chi2 = c => { const n = c.reduce((a, b) => a + b, 0) || 1; return c.reduce((s, o, i) => { const e = ENG[i] / 100 * n; return s + (o - e) ** 2 / e; }, 0); };
  function crackCaesar(ct) { let best = [Infinity, 0]; for (let s = 0; s < 26; s++) { const v = chi2(counts(mapText(ct, k => k - s))); if (v < best[0]) best = [v, s]; } return best[1]; }
  function crackAffine(ct) {
    let best = [Infinity, 1, 0];
    for (let a = 1; a < 26; a++) { if (gcd(a, 26) !== 1) continue; const ai = inv26(a); for (let b = 0; b < 26; b++) { const v = chi2(counts(mapText(ct, k => ai * (k - b)))); if (v < best[0]) best = [v, a, b]; } }
    return best.slice(1);
  }
  function crackVigenere(ct) {
    const letters = ct.toUpperCase().replace(/[^A-Z]/g, "");
    const ic = s => { const c = counts(s), n = s.length; return n < 2 ? 0 : c.reduce((a, x) => a + x * (x - 1), 0) / (n * (n - 1)); };
    // English text has IC ≈ 0.066, random letters ≈ 0.038: take the shortest length whose columns look like English.
    const avgIC = L => Array.from({ length: L }, (_, j) => ic([...letters].filter((_, i) => i % L === j).join(""))).reduce((a, b) => a + b, 0) / L;
    const scores = Array.from({ length: 10 }, (_, i) => avgIC(i + 1));
    let bestL = scores.findIndex(v => v >= 0.055) + 1;
    if (!bestL) bestL = scores.indexOf(Math.max(...scores)) + 1;
    const key = Array.from({ length: bestL }, (_, j) => {
      const col = [...letters].filter((_, i) => i % bestL === j).join(""); let best = [Infinity, 0];
      for (let s = 0; s < 26; s++) { const v = chi2(counts(mapText(col, k => k - s))); if (v < best[0]) best = [v, s]; }
      return A[best[1]];
    }).join("");
    return { key, L: bestL };
  }

  const stageEl = h("div", { class: "viz-stage" });
  const kindChips = ui.chips([{ label: "Caesar" }, { label: "Affine" }, { label: "Vigenère" }], i => { S.kind = i; S.cracked = ""; sync(); });
  const plain = h("textarea", { rows: "4", spellcheck: "false", "aria-label": "Plaintext", style: "width:100%;font-family:var(--mono);font-size:.88rem;padding:.5rem;resize:vertical" });
  plain.value = SAMPLE;
  plain.addEventListener("input", () => { S.cracked = ""; sync(); });
  const shiftS = ui.slider({ label: "k", min: 0, max: 25, step: 1, value: S.shift, onInput: v => { S.shift = v; S.cracked = ""; sync(); } });
  const aChips = ui.chips([1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25].map(v => ({ label: String(v) })), i => { S.a = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25][i]; S.cracked = ""; sync(); }, 2);
  const bS = ui.slider({ label: "b", min: 0, max: 25, step: 1, value: S.b, onInput: v => { S.b = v; S.cracked = ""; sync(); } });
  const keyIn = h("input", { type: "text", value: S.key, spellcheck: "false", "aria-label": "Vigenère key", style: "width:100%;font-family:var(--mono);font-size:1rem;padding:.4rem .5rem;text-transform:uppercase" });
  keyIn.addEventListener("input", () => { S.key = keyIn.value; S.cracked = ""; sync(); });
  const keyBoxes = [h("div", {}, shiftS.el), h("div", { style: "display:grid;gap:.4rem" }, h("div", { class: "k", style: "font-size:.82rem" }, "a (must be coprime to 26)"), aChips.el, bS.el), h("div", {}, keyIn)];
  const crackBtn = h("button", { class: "btn small primary", type: "button", onclick: () => crack() }, "Crack it (ciphertext only)");
  const out = h("div", { class: "cipher-out" });
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.5" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Cipher", kindChips.el), ...ui.section("Plaintext", plain), ...ui.section("Key", ...keyBoxes),
    ...ui.section("Ciphertext", out), crackBtn, readout)));

  function crack() {
    const ct = encrypt(plain.value);
    if (S.kind === 0) { const s = crackCaesar(ct); S.cracked = `Best shift by χ² against English letter frequencies: <b>${s}</b>${s === S.shift ? " ✓" : ""}. Decrypted: “${mapText(ct, k => k - s).slice(0, 80)}…”`; }
    else if (S.kind === 1) { const [a, b] = crackAffine(ct), ai = inv26(a); S.cracked = `Tried all 12 × 26 = 312 keys. Best: <b>a = ${a}, b = ${b}</b>${a === S.a && b === S.b ? " ✓" : ""}. “${mapText(ct, k => ai * (k - b)).slice(0, 80)}…”`; }
    else { const { key, L } = crackVigenere(ct); const ks = [...key].map(c => A.indexOf(c)); S.cracked = `Index of coincidence suggests key length <b>${L}</b>; per-column frequency analysis gives key <b>${key}</b>. “${mapText(ct, (k, i) => k - ks[i % ks.length]).slice(0, 80)}…”`; }
    sync();
  }

  function draw(ctx, w, hgt) {
    const pc = counts(plain.value), cc = counts(encrypt(plain.value)), np = pc.reduce((a, b) => a + b, 0) || 1, nc = cc.reduce((a, b) => a + b, 0) || 1;
    const top = 30, bottom = hgt - 34, mid = (top + bottom) / 2, bw = (w - 40) / 26, max = Math.max(13, ...pc.map(v => 100 * v / np), ...cc.map(v => 100 * v / nc));
    const sc = (mid - top - 18) / max;
    ctx.font = `12px ${C.serif}`; ctx.fillStyle = C.ink3;
    ctx.fillText("Plaintext letter frequencies (grey ticks: typical English)", 20, top - 10);
    ctx.fillText("Ciphertext letter frequencies", 20, mid + 14);
    for (let i = 0; i < 26; i++) {
      const x = 20 + i * bw;
      const hp = 100 * pc[i] / np * sc; ctx.fillStyle = C.blue; ctx.fillRect(x + 2, mid - 18 - hp, bw - 4, hp);
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; const he = ENG[i] * sc; ctx.beginPath(); ctx.moveTo(x + 1, mid - 18 - he); ctx.lineTo(x + bw - 1, mid - 18 - he); ctx.stroke();
      const hc = 100 * cc[i] / nc * sc; ctx.fillStyle = C.red; ctx.fillRect(x + 2, bottom - hc, bw - 4, hc);
      ctx.fillStyle = C.ink; ctx.font = `${Math.min(12, bw * .6)}px ${C.mono}`; ctx.textAlign = "center";
      ctx.fillText(A[i], x + bw / 2, mid - 4); ctx.fillText(A[i], x + bw / 2, bottom + 14); ctx.textAlign = "left";
    }
  }
  const st = stage(stageEl, draw);

  function sync() {
    keyBoxes.forEach((b, i) => b.hidden = i !== S.kind);
    const ct = encrypt(plain.value);
    out.textContent = ct;
    const rule = S.kind === 0 ? `E(x) = x + ${S.shift} mod 26. Only 26 keys, so brute force is trivial.`
      : S.kind === 1 ? `E(x) = ${S.a}x + ${S.b} mod 26. Decrypt with a⁻¹ = ${inv26(S.a)}: D(y) = ${inv26(S.a)}(y − ${S.b}) mod 26.`
      : `Shift each letter by the matching key letter (${keyShifts().join(", ")}), repeating. The same plaintext letter encrypts differently, which flattens the frequencies.`;
    readout.innerHTML = `<div>${rule}</div>` + (S.cracked ? `<div style="margin-top:.5rem">${S.cracked}</div>` : "");
    st.redraw();
  }
  sync();
});
