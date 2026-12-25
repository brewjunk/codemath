/* Counting: enumerate arrangements (order? repetition?) and explore Pascal's triangle. */
CM.register("counting", root => {
  const { h, tex, ui } = CM;
  const S = { mode: 0, n: 4, r: 2, order: true, rep: false, rows: 10, pick: [5, 2], mod: 0 };
  const ITEMS = ["A", "B", "C", "D", "E", "F", "G"];
  const fact = n => n <= 1 ? 1 : n * fact(n - 1);
  const C = (n, k) => k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k)));

  const stageEl = h("div", { class: "viz-stage", style: "overflow:auto;padding:1.1rem" });
  const modeChips = ui.chips([{ label: "Arrangements" }, { label: "Pascal's triangle" }], i => { S.mode = i; sync(); });
  const nS = ui.slider({ label: "n", min: 1, max: 7, step: 1, value: S.n, onInput: v => { S.n = v; if (S.r > v && !S.rep) { S.r = v; rS.set(v); } sync(); } });
  const rS = ui.slider({ label: "r", min: 0, max: 5, step: 1, value: S.r, onInput: v => { S.r = S.rep ? v : Math.min(v, S.n); rS.set(S.r); sync(); } });
  const arrBox = h("div", { style: "display:grid;gap:.5rem" }, nS.el, rS.el,
    ui.toggle("Order matters", true, v => { S.order = v; sync(); }),
    ui.toggle("Repetition allowed", false, v => { S.rep = v; sync(); }));
  const rowsS = ui.slider({ label: "rows", min: 4, max: 16, step: 1, value: S.rows, onInput: v => { S.rows = v; sync(); } });
  const modChips = ui.chips([{ label: "Plain" }, { label: "Odd / even" }, { label: "mod 3" }], i => { S.mod = i; sync(); }, 0);
  const pasBox = h("div", { style: "display:grid;gap:.5rem" }, rowsS.el, h("div", { class: "k", style: "font-size:.82rem" }, "Click an entry. Colour by:"), modChips.el);
  const formula = h("div", { style: "font-size:1.02rem;overflow-x:auto" });
  const readout = h("div", { class: "viz-readout", style: "font-family:var(--serif);font-size:.95rem;line-height:1.5" });
  root.append(h("div", { class: "viz-grid" }, stageEl, h("div", { class: "viz-panel" },
    ...ui.section("Mode", modeChips.el), ...ui.section("Choose r from n", arrBox), ...ui.section("Triangle", pasBox),
    ...ui.section("Count", formula), readout)));

  function enumerate(n, r, order, rep) {
    const out = [], cur = [];
    const go = start => {
      if (out.length > 2000) return;
      if (cur.length === r) { out.push(cur.slice()); return; }
      for (let i = order ? 0 : start; i < n; i++) {
        if (!rep && cur.includes(i)) continue;
        cur.push(i); go(rep ? i : i + 1); cur.pop();
      }
    };
    go(0); return out;
  }

  function sync() {
    arrBox.hidden = arrBox.previousElementSibling.hidden = S.mode !== 0;
    pasBox.hidden = pasBox.previousElementSibling.hidden = S.mode !== 1;
    if (S.mode === 0) {
      const { n, r, order, rep } = S;
      rS.input.max = rep ? 5 : Math.min(5, n);
      let count, f, name;
      if (order && rep) { count = n ** r; f = `n^r = ${n}^{${r}} = ${count}`; name = "Sequences with repetition"; }
      else if (order) { count = fact(n) / fact(n - r); f = `P(n, r) = \\frac{n!}{(n-r)!} = \\frac{${n}!}{${n - r}!} = ${count}`; name = "Permutations"; }
      else if (!rep) { count = C(n, r); f = `\\binom{n}{r} = \\frac{n!}{r!\\,(n-r)!} = \\binom{${n}}{${r}} = ${count}`; name = "Combinations"; }
      else { count = C(n + r - 1, r); f = `\\binom{n + r - 1}{r} = \\binom{${n + r - 1}}{${r}} = ${count}`; name = "Multisets (stars and bars)"; }
      tex(formula, f, true);
      const list = enumerate(n, r, order, rep), shown = list.slice(0, 400);
      stageEl.innerHTML = `<div class="k" style="margin-bottom:.6rem;font-family:var(--serif)">Items: ${ITEMS.slice(0, n).join(", ")}. Choosing ${r}${order ? ", order matters" : ", order ignored"}${rep ? ", repeats allowed" : ""}.</div>` +
        `<div class="cnt-list">${shown.map(t => `<span class="cnt-item">${t.length ? t.map(i => ITEMS[i]).join("") : "∅"}</span>`).join("")}${list.length > shown.length ? `<span class="k">… and ${count - shown.length} more</span>` : ""}</div>`;
      const extra = order && !rep && r > 1 ? `<div class="k" style="margin-top:.4rem">Turn off “order matters”: every group of ${r}! = ${fact(r)} orderings collapses to one, so ${count} ÷ ${fact(r)} = ${C(n, r)}.</div>` : "";
      readout.innerHTML = `<div><b>${name}</b>: ${count} outcome${count === 1 ? "" : "s"}.</div>` + extra;
    } else {
      const R = S.rows, [pn, pk] = S.pick;
      const palette = ["var(--paper)", "color-mix(in srgb, var(--v-blue) 30%, var(--paper))", "color-mix(in srgb, var(--v-red) 30%, var(--paper))"];
      let html = '<div class="pascal">';
      for (let n = 0; n < R; n++) {
        html += '<div class="pascal-row">';
        for (let k = 0; k <= n; k++) {
          const v = C(n, k), sel = n === pn && k === pk, parent = n === pn - 1 && (k === pk || k === pk - 1);
          const bg = S.mod === 1 ? palette[v % 2 ? 1 : 0] : S.mod === 2 ? palette[v % 3] : "";
          html += `<button type="button" class="pascal-cell${sel ? " sel" : ""}${parent ? " par" : ""}" data-n="${n}" data-k="${k}" style="${bg ? `background:${bg}` : ""}" title="C(${n}, ${k})">${v}</button>`;
        }
        html += "</div>";
      }
      stageEl.innerHTML = html + "</div>";
      stageEl.querySelectorAll(".pascal-cell").forEach(b => b.addEventListener("click", () => { S.pick = [+b.dataset.n, +b.dataset.k]; sync(); }));
      const v = C(pn, pk);
      tex(formula, pn > 0 && pk > 0 && pk < pn ? `\\binom{${pn}}{${pk}} = \\binom{${pn - 1}}{${pk - 1}} + \\binom{${pn - 1}}{${pk}} = ${C(pn - 1, pk - 1)} + ${C(pn - 1, pk)} = ${v}` : `\\binom{${pn}}{${pk}} = ${v}`, true);
      const rowSum = 2 ** pn;
      readout.innerHTML = `<div>Row ${pn} sums to 2<sup>${pn}</sup> = ${rowSum}: the total number of subsets of a ${pn}-element set.</div>` +
        `<div class="k" style="margin-top:.35rem">Each entry is the sum of the two above it (outlined). ${S.mod === 1 ? "The odd entries form Sierpiński's triangle." : ""}</div>`;
    }
  }
  sync();
});
