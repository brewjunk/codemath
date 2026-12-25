/* RSA lab: build a key pair from two primes, then encrypt and decrypt a message. */
CM.register("rsa", root => {
  const { h } = CM;
  const MAX = 10_000_000n;

  // ---------- Number theory (BigInt) ----------
  const isPrime = n => {
    if (n < 2n) return false;
    if (n % 2n === 0n) return n === 2n;
    for (let i = 3n; i * i <= n; i += 2n) if (n % i === 0n) return false;
    return true;
  };
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  /** Extended Euclid, recording each row for display. Returns {g, x, rows} with a*x ≡ g (mod b). */
  function egcd(a, b) {
    const rows = [];
    let [r0, r1, s0, s1] = [b, a, 0n, 1n];
    rows.push({ q: "", r: r0, s: s0 }, { q: "", r: r1, s: s1 });
    while (r1 !== 0n) {
      const q = r0 / r1;
      [r0, r1] = [r1, r0 - q * r1];
      [s0, s1] = [s1, s0 - q * s1];
      rows.push({ q, r: r1, s: s1 });
    }
    return { g: r0, x: ((s0 % b) + b) % b, rows };
  }
  /** Square-and-multiply, recording steps. */
  function modpow(base, exp, mod) {
    const steps = [];
    let result = 1n, b = base % mod;
    const bits = exp.toString(2);
    for (const bit of bits) {
      result = (result * result) % mod;
      const sq = result;
      if (bit === "1") result = (result * b) % mod;
      steps.push({ bit, sq, result });
    }
    return { result, steps, bits };
  }
  const randPrime = (lo, hi) => {
    for (;;) {
      const n = BigInt(lo + Math.floor(Math.random() * (hi - lo)));
      if (isPrime(n)) return n;
    }
  };

  // ---------- State ----------
  const S = { p: 61n, q: 53n, e: 17n, msg: "Hi CodeMath!", sel: 0 };

  // ---------- UI ----------
  const field = (label, input, note) => h("div", { class: "field" }, h("label", {}, label), input, note);
  const pIn = h("input", { type: "text", inputmode: "numeric", value: S.p }), pNote = h("span", { class: "note" });
  const qIn = h("input", { type: "text", inputmode: "numeric", value: S.q }), qNote = h("span", { class: "note" });
  const eIn = h("input", { type: "text", inputmode: "numeric", value: S.e }), eNote = h("span", { class: "note" });
  const eChips = h("div", { class: "chips" });
  const nKv = h("dl", { class: "kv" });
  const pubKv = h("dl", { class: "kv" }), privKv = h("dl", { class: "kv" });
  const euclid = h("div", { class: "trace" });
  const msgIn = h("input", { type: "text", value: S.msg, maxlength: "40" });
  const plainBlocks = h("div", { class: "blocks" }), cipherBlocks = h("div", { class: "blocks cipher" });
  const decoded = h("div", { class: "viz-readout" });
  const status = h("div", { class: "status" });
  const powTrace = h("div", { class: "trace" });

  const randomBtn = h("button", { class: "btn small", type: "button", onclick: () => {
    S.p = randPrime(100, 400); do { S.q = randPrime(100, 400); } while (S.q === S.p);
    pIn.value = S.p; qIn.value = S.q; S.e = 0n; update();
  } }, "🎲 Random primes");

  root.append(h("div", { class: "rsa-lab" },
    h("div", { class: "rsa-steps" },
      h("div", { class: "rsa-card" }, h("h3", {}, h("b", {}, "1"), "Pick two primes"),
        field("p", pIn, pNote), field("q", qIn, qNote), randomBtn),
      h("div", { class: "rsa-card" }, h("h3", {}, h("b", {}, "2"), "Compute n and φ(n)"), nKv,
        h("span", { class: "note muted", style: "font-size:.8rem" }, "n is public. φ(n) is easy only if you know p and q.")),
      h("div", { class: "rsa-card" }, h("h3", {}, h("b", {}, "3"), "Choose e"),
        field("e (must be coprime to φ)", eIn, eNote), eChips),
      h("div", { class: "rsa-card rsa-keys" }, h("h3", {}, h("b", {}, "4"), "Your key pair"),
        h("span", { class: "note muted", style: "font-size:.85rem;margin-top:-.4rem" }, "d is the inverse of e modulo φ(n): e·d ≡ 1 (mod φ(n))."),
        h("div", { class: "pair" },
          h("div", { class: "rsa-card public" }, h("h3", {}, "Public key: share it"), pubKv),
          h("div", { class: "rsa-card private" }, h("h3", {}, "Private key: keep it secret"), privKv))),
    ),
    h("details", {}, h("summary", { style: "cursor:pointer;font-weight:600;font-size:.9rem" }, "How was d found? Extended Euclidean algorithm"), h("div", { style: "margin-top:.75rem" }, euclid)),
    h("div", { class: "rsa-card" }, h("h3", {}, h("b", {}, "5"), "Send a message"),
      field("Plaintext (each character becomes a number m < n)", msgIn),
      status,
      h("div", { class: "rsa-msg" },
        h("div", { class: "field" }, h("label", {}, "m (character codes)"), plainBlocks),
        h("div", { class: "field" }, h("label", {}, "c = mᵉ mod n (click one to see the working)"), cipherBlocks)),
      h("div", { class: "field" }, h("label", {}, "Bob decrypts with m = cᵈ mod n"), decoded),
      powTrace),
  ));

  const parse = (inp) => { const t = inp.value.trim(); return /^\d{1,8}$/.test(t) ? BigInt(t) : null; };
  const setNote = (input, note, text, bad) => { note.textContent = text; input.parentElement.classList.toggle("bad", bad); };
  pIn.addEventListener("input", () => { S.p = parse(pIn); update(); });
  qIn.addEventListener("input", () => { S.q = parse(qIn); update(); });
  eIn.addEventListener("input", () => { S.e = parse(eIn); update(false); });
  msgIn.addEventListener("input", () => { S.msg = msgIn.value; S.sel = 0; update(false); });

  const kv = (dl, pairs) => { dl.replaceChildren(...pairs.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, String(v))])); };

  function update(autoE = true) {
    // Validate primes
    let okP = S.p != null && S.p < MAX && isPrime(S.p), okQ = S.q != null && S.q < MAX && isPrime(S.q);
    setNote(pIn, pNote, S.p == null ? "Enter a whole number" : S.p >= MAX ? "Keep it under 10 million" : okP ? "✓ prime" : `✗ ${S.p} is not prime`, !okP);
    setNote(qIn, qNote, S.q == null ? "Enter a whole number" : S.q >= MAX ? "Keep it under 10 million" : !okQ ? `✗ ${S.q} is not prime` : S.q === S.p ? "✗ p and q must differ" : "✓ prime", !okQ || S.q === S.p);
    const ready = okP && okQ && S.p !== S.q;
    const disable = !ready;
    [eIn, msgIn].forEach(x => x.disabled = disable);
    if (!ready) {
      kv(nKv, [["n", "—"], ["φ(n)", "—"]]); kv(pubKv, [["n", "—"], ["e", "—"]]); kv(privKv, [["d", "—"]]);
      euclid.innerHTML = ""; plainBlocks.innerHTML = cipherBlocks.innerHTML = powTrace.innerHTML = ""; decoded.textContent = "";
      status.className = "status bad"; status.textContent = "Fix the primes above first.";
      return;
    }
    const n = S.p * S.q, phi = (S.p - 1n) * (S.q - 1n);
    kv(nKv, [["p·q", `${S.p} × ${S.q}`], ["n", n], ["(p−1)(q−1)", `${S.p - 1n} × ${S.q - 1n}`], ["φ(n)", phi]]);

    // Suggest valid e values
    const sugg = [];
    for (const c of [3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 65537n]) if (c < phi && gcd(c, phi) === 1n) sugg.push(c);
    if (autoE && (S.e == null || S.e === 0n || S.e >= phi || gcd(S.e, phi) !== 1n)) { S.e = sugg.includes(17n) ? 17n : sugg[0]; eIn.value = S.e; }
    eChips.replaceChildren(...sugg.slice(0, 7).map(c => h("button", {
      class: `chip ${c === S.e ? "on" : ""}`, type: "button", onclick: () => { S.e = c; eIn.value = c; update(false); },
    }, String(c))));

    const okE = S.e != null && S.e > 1n && S.e < phi && gcd(S.e, phi) === 1n;
    setNote(eIn, eNote, S.e == null ? "Enter a whole number" : S.e <= 1n || S.e >= phi ? `Needs 1 < e < ${phi}` :
      okE ? "✓ gcd(e, φ) = 1" : `✗ gcd(${S.e}, ${phi}) = ${gcd(S.e, phi)}, so e has no inverse`, !okE);
    if (!okE) {
      kv(pubKv, [["n", n], ["e", "—"]]); kv(privKv, [["d", "—"]]); euclid.innerHTML = "";
      plainBlocks.innerHTML = cipherBlocks.innerHTML = powTrace.innerHTML = ""; decoded.textContent = "";
      status.className = "status bad"; status.textContent = "Pick a valid e.";
      return;
    }

    const { x: d, rows } = egcd(S.e, phi);
    kv(pubKv, [["n", n], ["e", S.e]]);
    kv(privKv, [["n", n], ["d", d]]);
    euclid.innerHTML = `<table><caption>Find d with e·d ≡ 1 (mod φ). Run Euclid on (φ, e), tracking coefficients s so that each remainder r ≡ s·e (mod φ).</caption>
      <tr><th>quotient</th><th>remainder r</th><th>s</th></tr>
      ${rows.map((r, i) => `<tr class="${i === rows.length - 2 ? "on" : ""}"><td>${r.q}</td><td>${r.r}</td><td>${r.s}</td></tr>`).join("")}
      <tr><td colspan="3" style="text-align:left">Remainder 1 is reached with s = ${rows[rows.length - 2].s}, so d ≡ ${rows[rows.length - 2].s} ≡ <b>${d}</b> (mod ${phi}). Check: ${S.e}·${d} mod ${phi} = ${(S.e * d) % phi}.</td></tr></table>`;

    // Messages
    const codes = [...S.msg].map(ch => BigInt(ch.codePointAt(0)));
    const tooBig = codes.some(m => m >= n);
    if (!codes.length) {
      status.className = "status bad"; status.textContent = "Type a message.";
      plainBlocks.innerHTML = cipherBlocks.innerHTML = powTrace.innerHTML = ""; decoded.textContent = ""; return;
    }
    status.className = tooBig ? "status bad" : "status ok";
    status.textContent = tooBig
      ? `n = ${n} is smaller than some character codes, so information is lost. Use bigger primes (n > ${codes.reduce((a, b) => a > b ? a : b)}).`
      : `Each m < n = ${n}, so every character can be encrypted.`;

    const ciphers = codes.map(m => modpow(m, S.e, n).result);
    const back = ciphers.map(c => modpow(c, d, n).result);
    S.sel = Math.min(S.sel, codes.length - 1);
    const blocks = (el, arr, title) => el.replaceChildren(...arr.map((v, i) => {
      const s = h("span", { class: i === S.sel ? "sel" : "", title: title(i) }, String(v));
      s.addEventListener("click", () => { S.sel = i; update(false); });
      return s;
    }));
    blocks(plainBlocks, codes, i => `'${[...S.msg][i]}'`);
    blocks(cipherBlocks, ciphers, () => "ciphertext");
    decoded.textContent = back.map(m => { try { return String.fromCodePoint(Number(m)); } catch { return "?"; } }).join("");

    const m = codes[S.sel], tr = modpow(m, S.e, n);
    powTrace.innerHTML = `<table><caption>Encrypting '${[...S.msg][S.sel]}': ${m}<sup>${S.e}</sup> mod ${n} by square-and-multiply. e = ${S.e} = ${tr.bits}₂, read left to right: square every step, and multiply by m when the bit is 1.</caption>
      <tr><th>bit</th><th>after squaring</th><th>after × m (if bit = 1)</th></tr>
      ${tr.steps.map(s => `<tr><td>${s.bit}</td><td>${s.sq}</td><td class="${s.bit === "1" ? "on" : ""}">${s.bit === "1" ? s.result : "·"}</td></tr>`).join("")}
      <tr><td colspan="3" style="text-align:left">c = <b>${tr.result}</b>. Only ${tr.steps.length} squarings, not ${S.e} multiplications.</td></tr></table>`;
  }
  update();
});
