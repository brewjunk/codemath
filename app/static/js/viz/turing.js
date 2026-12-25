/* Turing machines: a tape simulator with a live transition table, and the diagonal argument behind the halting problem. */
CM.register("turing", root => {
  const { h, stage, colors, ui } = CM;
  const C = colors();
  const B = "_";
  // delta "state,symbol" -> [write, move, next]; a missing rule means halt and reject.
  const R = (w, m, n) => [w, m, n];
  const TMS = [
    { label: "Binary +1", input: "1011", start: "right", note: "adds 1 to a binary number",
      delta: { "right,0": R("0", "R", "right"), "right,1": R("1", "R", "right"), "right,_": R(B, "L", "carry"),
        "carry,1": R("0", "L", "carry"), "carry,0": R("1", "L", "accept"), "carry,_": R("1", "L", "accept") } },
    { label: "aⁿbⁿ", input: "aabb", start: "q0", note: "decides { aⁿbⁿ }: cross off an a, then a b, and repeat",
      delta: { "q0,a": R("X", "R", "q1"), "q0,Y": R("Y", "R", "q3"), "q0,_": R(B, "R", "accept"),
        "q1,a": R("a", "R", "q1"), "q1,Y": R("Y", "R", "q1"), "q1,b": R("Y", "L", "q2"),
        "q2,a": R("a", "L", "q2"), "q2,Y": R("Y", "L", "q2"), "q2,X": R("X", "R", "q0"),
        "q3,Y": R("Y", "R", "q3"), "q3,_": R(B, "R", "accept") } },
    { label: "Palindrome", input: "abba", start: "q0", note: "erase the first symbol, check the last one matches, repeat",
      delta: { "q0,a": R(B, "R", "ra"), "q0,b": R(B, "R", "rb"), "q0,_": R(B, "R", "accept"),
        "ra,a": R("a", "R", "ra"), "ra,b": R("b", "R", "ra"), "ra,_": R(B, "L", "ca"),
        "rb,a": R("a", "R", "rb"), "rb,b": R("b", "R", "rb"), "rb,_": R(B, "L", "cb"),
        "ca,a": R(B, "L", "back"), "ca,_": R(B, "R", "accept"), "cb,b": R(B, "L", "back"), "cb,_": R(B, "R", "accept"),
        "back,a": R("a", "L", "back"), "back,b": R("b", "L", "back"), "back,_": R(B, "R", "q0") } },
    { label: "Unary add", input: "111+11", start: "q0", note: "turns 1ᵐ+1ⁿ into 1ᵐ⁺ⁿ",
      delta: { "q0,1": R("1", "R", "q0"), "q0,+": R("1", "R", "q1"), "q1,1": R("1", "R", "q1"), "q1,_": R(B, "L", "q2"), "q2,1": R(B, "L", "accept") } },
  ];
  const S = { mode: 0, m: 0, input: "", tape: null, head: 0, state: "", steps: 0, k: 1 };

  const stageEl = h("div", { class: "viz-stage wide" });
  const modes = ui.chips([{ label: "Tape simulator" }, { label: "Diagonal argument" }], i => { S.mode = i; sync(); });
  const mChips = ui.chips(TMS.map(t => ({ label: t.label })), i => load(i));
  const input = h("input", { type: "text", class: "fa-input", spellcheck: "false", maxlength: "16", "aria-label": "tape input",
    oninput: () => { S.input = input.value.replace(/\s+/g, "").slice(0, 16); reset(); } });
  const btn = (label, fn, cls = "btn small") => h("button", { class: cls, type: "button", onclick: fn }, label);
  const tableEl = h("div", { style: "overflow-x:auto" });
  const simPanel = h("div", {}, ...ui.section("Machine", mChips.el), ...ui.section("Input", input,
    h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.4rem" },
      btn("Step →", () => { step(); sync(); }, "btn small primary"), btn("Run", () => { for (let i = 0; i < 2000 && !halted(); i++) step(); sync(); }),
      btn("Reset", () => { reset(); }, "btn small ghost"))), ...ui.section("Transitions", tableEl));
  const kS = ui.slider({ label: "k", min: 1, max: 6, step: 1, value: 1, format: v => String(v), onInput: v => { S.k = v; sync(); } });
  const diagPanel = h("div", {}, ...ui.section("Compare D with machine Mₖ", kS.el));
  const readout = h("div", { class: "viz-readout" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" }, ...ui.section("Mode", modes.el), simPanel, diagPanel, readout)));

  const M = () => TMS[S.m];
  const halted = () => S.state === "accept" || S.state === "reject";
  function load(i) { S.m = i; S.input = M().input; input.value = S.input; reset(); }
  function reset() { S.tape = new Map([...S.input].map((c, i) => [i, c])); S.head = 0; S.state = M().start; S.steps = 0; S.last = null; sync(); }
  function step() {
    if (halted()) return;
    const sym = S.tape.get(S.head) ?? B, rule = M().delta[`${S.state},${sym}`];
    S.last = `${S.state},${sym}`;
    if (!rule) { S.state = "reject"; return; }
    const [w, mv, nx] = rule;
    w === B ? S.tape.delete(S.head) : S.tape.set(S.head, w);
    S.head += mv === "R" ? 1 : -1; S.state = nx; S.steps++;
  }

  // A fixed, made-up table: does machine Mᵢ accept input wⱼ?
  const T = [[1, 0, 1, 1, 0, 1], [0, 0, 1, 0, 1, 1], [1, 1, 1, 0, 0, 0], [0, 1, 0, 1, 1, 0], [1, 1, 0, 0, 0, 1], [0, 0, 0, 1, 1, 1]];

  function drawSim(ctx, w, hgt) {
    const cell = Math.min(46, (w - 40) / 15), n = Math.floor((w - 40) / cell);
    const first = Math.min(-1, S.head - Math.floor(n / 2)), y = hgt * 0.42, x0 = (w - n * cell) / 2;
    for (let k = 0; k < n; k++) {
      const pos = first + k, x = x0 + k * cell, sym = S.tape.get(pos) ?? B, on = pos === S.head;
      ctx.fillStyle = on ? C.fillAmber : C.paper; ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = on ? C.amber : C.rule; ctx.lineWidth = on ? 2.5 : 1; ctx.strokeRect(x, y, cell, cell);
      ctx.fillStyle = sym === B ? C.ink3 : C.ink; ctx.font = `${sym === B ? "" : "bold "}${Math.round(cell * 0.45)}px ${C.mono}`;
      ctx.textAlign = "center"; ctx.fillText(sym === B ? "␣" : sym, x + cell / 2, y + cell * 0.66);
      if (on) {
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(x + cell / 2, y - 6); ctx.lineTo(x + cell / 2 - 9, y - 20); ctx.lineTo(x + cell / 2 + 9, y - 20); ctx.closePath(); ctx.fill();
        ctx.font = `italic 18px ${C.serif}`; ctx.fillStyle = halted() ? (S.state === "accept" ? C.green : C.red) : C.ink;
        ctx.fillText(S.state, x + cell / 2, y - 30);
      }
      ctx.textAlign = "left";
    }
    ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    ctx.fillText(`This machine ${M().note}.`, 12, 20);
    ctx.fillText("␣ = blank. The tape is unbounded in both directions.", 12, 38);
    if (halted()) {
      ctx.textAlign = "center"; ctx.font = `bold 20px ${C.serif}`; ctx.fillStyle = S.state === "accept" ? C.green : C.red;
      ctx.fillText(S.state === "accept" ? "Halted: accept" : "Halted: reject (no rule for this state and symbol)", w / 2, hgt * 0.75); ctx.textAlign = "left";
    }
  }

  function drawDiag(ctx, w, hgt) {
    const n = 6, cell = Math.min(54, (hgt - 120) / (n + 2), (w - 120) / (n + 1)), x0 = (w - (n + 1) * cell) / 2 + cell, y0 = 50 + cell;
    ctx.textAlign = "center"; ctx.font = `italic 15px ${C.serif}`; ctx.fillStyle = C.ink3;
    for (let j = 0; j < n; j++) ctx.fillText(`w${"₁₂₃₄₅₆"[j]}`, x0 + j * cell + cell / 2, y0 - 12);
    for (let i = 0; i <= n; i++) {
      const row = i < n ? T[i] : T.map((r, k) => 1 - r[k]), y = y0 + i * cell + (i === n ? cell * 0.4 : 0);
      ctx.fillStyle = i === n ? C.red : C.ink; ctx.font = `italic 16px ${C.serif}`;
      ctx.fillText(i < n ? `M${"₁₂₃₄₅₆"[i]}` : "D", x0 - cell / 2, y + cell * 0.62);
      for (let j = 0; j < n; j++) {
        const x = x0 + j * cell, diag = i === j, hit = (i === S.k - 1 || i === n) && j === S.k - 1;
        ctx.fillStyle = hit ? C.fillAmber : diag ? C.fillBlue : C.paper; ctx.fillRect(x, y, cell, cell);
        ctx.strokeStyle = hit ? C.amber : C.rule; ctx.lineWidth = hit ? 2.5 : 1; ctx.strokeRect(x, y, cell, cell);
        ctx.fillStyle = i === n ? C.red : C.ink; ctx.font = `bold ${Math.round(cell * 0.36)}px ${C.mono}`;
        ctx.fillText(row[j] ? "acc" : "rej", x + cell / 2, y + cell * 0.62);
      }
    }
    ctx.textAlign = "left"; ctx.fillStyle = C.ink3; ctx.font = `italic 13px ${C.serif}`;
    ctx.fillText("Row i: what machine Mᵢ does on input wⱼ. D flips the blue diagonal.", 12, 20);
  }

  const st = stage(stageEl, (ctx, w, hgt) => (S.mode === 0 ? drawSim : drawDiag)(ctx, w, hgt));

  function sync() {
    simPanel.style.display = S.mode === 0 ? "" : "none"; diagPanel.style.display = S.mode === 1 ? "" : "none";
    if (S.mode === 0) {
      const sym = S.tape.get(S.head) ?? B, cur = `${S.state},${sym}`;
      const tbl = h("table", { class: "jt tm-t" }, h("tr", {}, h("th", {}, "state, read"), h("th", {}, "write, move, next")));
      for (const [key, [wr, mv, nx]] of Object.entries(M().delta))
        tbl.append(h("tr", { class: key === cur && !halted() ? "on" : "" }, h("td", {}, key.replace(",", ", ").replace(/_$/, "␣")), h("td", {}, `${wr === B ? "␣" : wr}, ${mv}, ${nx}`)));
      tableEl.replaceChildren(tbl);
      const out = [...S.tape.entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]).join("");
      readout.innerHTML = `<div><span class="k">steps</span> ${S.steps}</div><div><span class="k">state</span> ${S.state}</div><div><span class="k">tape</span> ${out || "(blank)"}</div>`;
    } else {
      const k = S.k - 1, m = T[k][k];
      readout.innerHTML = `<div>M${"₁₂₃₄₅₆"[k]} ${m ? "accepts" : "rejects"} w${"₁₂₃₄₅₆"[k]}, so D ${m ? "rejects" : "accepts"} it.</div>` +
        `<div class="k">D differs from every Mₖ on wₖ, so D is not in the list. Every TM is in the list, so no TM computes D. ` +
        `If a TM H could decide halting, D could be built from H, so H can't exist.</div>`;
    }
    st.redraw();
  }
  load(0);
});
