/* CodeMath core: maths rendering, worked examples, quick checks, search, keyboard nav,
   and the small toolkit shared by visualisers (window.CM). No dependencies besides KaTeX. */
(() => {
  "use strict";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null) el.append(kid);
    return el;
  };

  // ---------- Maths ----------
  function renderMath(root = document) {
    if (!window.katex) return;
    for (const el of $$(".math", root)) {
      if (el.dataset.done) continue;
      const tex = el.textContent;
      try {
        katex.render(tex, el, { displayMode: el.classList.contains("display"), throwOnError: false, strict: "ignore" });
      } catch (_) { /* leave TeX visible */ }
      el.dataset.done = "1";
    }
  }
  /** Render a TeX string into an element directly (used by visualisers). */
  function tex(el, src, display = false) {
    if (window.katex) katex.render(src, el, { displayMode: display, throwOnError: false, strict: "ignore" });
    else el.textContent = src;
  }

  // ---------- Worked examples: reveal one step at a time ----------
  function initExamples() {
    for (const ex of $$(".example")) {
      const steps = $$(":scope > ol > li", ex);
      if (steps.length < 2) continue;
      steps.slice(1).forEach(li => li.classList.add("step-hidden"));
      const next = h("button", { class: "btn small", type: "button" }, "Next step");
      const all = h("button", { class: "btn small ghost", type: "button" }, "Show all");
      const bar = h("div", { class: "example-controls" }, next, all);
      ex.append(bar);
      const update = () => {
        const left = steps.filter(s => s.classList.contains("step-hidden")).length;
        next.textContent = left ? `Next step (${steps.length - left + 1}/${steps.length})` : "Hide steps";
        all.hidden = !left;
      };
      next.addEventListener("click", () => {
        const hidden = steps.find(s => s.classList.contains("step-hidden"));
        if (hidden) { hidden.classList.remove("step-hidden"); hidden.classList.add("step-new"); }
        else steps.slice(1).forEach(li => li.classList.add("step-hidden"));
        update();
      });
      all.addEventListener("click", () => { steps.forEach(s => s.classList.remove("step-hidden")); update(); });
      update();
    }
  }

  // ---------- Quick checks ----------
  async function api(url, body) {
    const res = await fetch(url, body ? {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    } : {});
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  }

  function initQuiz() {
    const box = $("[data-quiz]");
    if (!box) return;
    const slug = box.dataset.quiz, n = +box.dataset.count, list = $("[data-quiz-list]", box);
    for (let i = 0; i < n; i++) {
      const li = h("li", { class: "quiz-item" });
      list.append(li);
      loadQuestion(slug, i, li);
    }
  }

  async function loadQuestion(slug, i, li) {
    li.className = "quiz-item";
    li.innerHTML = '<div class="prompt"><p class="muted">Loading…</p></div>';
    let q;
    try { q = await api(`/api/quiz/${slug}/${i}`); }
    catch (_) { li.innerHTML = '<div class="prompt"><p class="muted">Could not load this question.</p></div>'; return; }

    const feedback = h("div", { class: "quiz-feedback", "aria-live": "polite" });
    const check = async (answer, extra = {}) => {
      const r = await api(`/api/quiz/${slug}/${i}/check`, { seed: q.seed, answer, ...extra });
      return r;
    };
    const showSolution = (html, verdict, ok) => {
      feedback.innerHTML = "";
      if (verdict) feedback.append(h("span", { class: "verdict" }, verdict));
      if (html) { const s = h("div", { class: "quiz-solution", html }); feedback.append(s); renderMath(s); }
    };
    const actions = h("div", { class: "quiz-actions" },
      h("button", { class: "btn small ghost", type: "button", onclick: () => loadQuestion(slug, i, li) }, "↻ New question"),
      h("button", {
        class: "btn small ghost", type: "button", onclick: async (e) => {
          const r = await check("", { reveal: true });
          showSolution(r.solution, "Solution", false);
          e.target.remove();
        },
      }, "Show solution"));

    const prompt = h("div", { class: "prompt", html: q.prompt });
    let form;
    if (q.kind === "choice") {
      form = h("form", { onsubmit: e => e.preventDefault() });
      const grid = h("div", { class: "quiz-choices" });
      q.choices.forEach((c, idx) => {
        const b = h("button", { class: "quiz-choice", type: "button", html: c });
        b.addEventListener("click", async () => {
          const r = await check(String(idx));
          b.classList.add(r.correct ? "picked-right" : "picked-wrong");
          mark(li, r.correct);
          if (r.correct) { $$("button", grid).forEach(x => x.disabled = true); showSolution(r.solution, "Correct.", true); }
          else showSolution(null, "Not that one. Try again.", false);
        });
        grid.append(b);
      });
      form.append(grid);
    } else {
      const input = h("input", { type: "text", placeholder: q.placeholder || "answer", autocomplete: "off", spellcheck: "false", "aria-label": "Your answer" });
      form = h("form", {}, input, h("button", { class: "btn small primary", type: "submit" }, "Check"));
      form.addEventListener("submit", async e => {
        e.preventDefault();
        if (!input.value.trim()) return input.focus();
        const r = await check(input.value);
        mark(li, r.correct);
        if (r.correct) showSolution(r.solution, "Correct.", true);
        else showSolution(null, q.kind === "expr" ? "Not quite. Check your signs and coefficients." : "Not quite. Try again.", false);
      });
    }
    li.replaceChildren(prompt, form, feedback, actions);
    renderMath(li);
  }

  function mark(li, ok) {
    li.classList.remove("correct", "wrong", "shake");
    void li.offsetWidth; // restart animation
    li.classList.add(ok ? "correct" : "wrong");
    if (!ok) li.classList.add("shake");
  }

  // ---------- Search palette ----------
  let index = null, results = [], sel = 0;
  const norm = s => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");

  async function openSearch() {
    const box = $("[data-search]"), input = $("[data-search-input]");
    box.hidden = false; input.value = ""; input.focus();
    if (!index) { try { index = await (await fetch("/search.json")).json(); } catch (_) { index = []; } }
    runSearch("");
  }
  function closeSearch() { $("[data-search]").hidden = true; }

  function score(item, q) {
    if (!q) return item.r ? 1 : 0.5;
    const t = norm(item.t), d = norm(item.d), x = norm(item.x), s = norm(item.s);
    let sc = 0;
    for (const w of q.split(/\s+/).filter(Boolean)) {
      if (t.startsWith(w)) sc += 12; else if (t.includes(w)) sc += 8;
      else if (s.includes(w)) sc += 4; else if (d.includes(w)) sc += 3;
      else if (x.includes(w)) sc += 1; else return 0;
    }
    return sc + (item.r ? 0.5 : 0);
  }
  function hl(text, q) {
    const esc = text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    const words = q.split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return words.length ? esc.replace(new RegExp(`(${words.join("|")})`, "gi"), "<mark>$1</mark>") : esc;
  }
  function runSearch(raw) {
    const q = norm(raw.trim()), ul = $("[data-search-results]");
    results = (index || []).map(it => [score(it, q), it]).filter(([s]) => s > 0)
      .sort((a, b) => b[0] - a[0]).slice(0, 12).map(([, it]) => it);
    sel = 0;
    ul.innerHTML = results.length ? "" : '<li class="empty">No topics match. Try a broader word.</li>';
    results.forEach((it, i) => {
      ul.append(h("li", { class: `${i === sel ? "sel" : ""} ${it.r ? "" : "soon"}`, role: "option" },
        h("a", { href: it.u, html: `<span class="sec">${it.s}</span>${hl(it.t, q)}${it.r ? "" : " · soon"}<small>${hl(it.d, q)}</small>` })));
    });
  }
  function moveSel(d) {
    const items = $$("[data-search-results] li:not(.empty)");
    if (!items.length) return;
    items[sel]?.classList.remove("sel");
    sel = (sel + d + items.length) % items.length;
    items[sel].classList.add("sel");
    items[sel].scrollIntoView({ block: "nearest" });
  }

  function initSearch() {
    $$("[data-search-open]").forEach(b => b.addEventListener("click", openSearch));
    $$("[data-search-close]").forEach(b => b.addEventListener("click", closeSearch));
    const input = $("[data-search-input]");
    input.addEventListener("input", () => runSearch(input.value));
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); moveSel(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveSel(-1); }
      else if (e.key === "Enter" && results[sel]) location.href = results[sel].u;
      else if (e.key === "Escape") closeSearch();
    });
  }

  // ---------- Keyboard ----------
  function typing(el) {
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
      return;
    }
    if (typing(document.activeElement)) return;
    if (e.key === "/") { e.preventDefault(); openSearch(); }
    else if (e.key === "ArrowLeft" && $("[data-prev]")) location.href = $("[data-prev]").href;
    else if (e.key === "ArrowRight" && $("[data-next]")) location.href = $("[data-next]").href;
  });

  // ---------- "On this page" highlighting ----------
  function initToc() {
    const links = $$(".toc a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    const map = new Map(links.map(a => [decodeURIComponent(a.hash.slice(1)), a]));
    const obs = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) {
        links.forEach(a => a.classList.remove("active"));
        map.get(en.target.id)?.classList.add("active");
      }
    }, { rootMargin: "-20% 0px -70% 0px" });
    map.forEach((_, id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
  }

  // ---------- Visualiser toolkit ----------
  /** A HiDPI canvas that tracks its container size and redraws on resize. */
  function stage(container, draw) {
    const canvas = h("canvas");
    container.append(canvas);
    const ctx = canvas.getContext("2d");
    const st = { canvas, ctx, w: 0, h: 0, draw, queued: false };
    st.redraw = () => {
      if (st.queued) return;
      st.queued = true;
      requestAnimationFrame(() => { st.queued = false; paint(); });
    };
    function paint() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = container.getBoundingClientRect();
      if (r.width === 0) return;
      if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
        canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      }
      st.w = r.width; st.h = r.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, st.w, st.h);
      st.draw(ctx, st.w, st.h);
    }
    new ResizeObserver(st.redraw).observe(container);
    stages.add(st);
    return st;
  }

  /** Pointer dragging with hit-testing. handles: [{hit(x,y)->bool, move(x,y)}] */
  function draggable(canvas, getHandles, onChange) {
    let active = null;
    const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener("pointerdown", e => {
      const [x, y] = pos(e);
      active = getHandles().find(hd => hd.hit(x, y)) || null;
      if (active) { canvas.setPointerCapture(e.pointerId); active.move(x, y); onChange(); e.preventDefault(); }
    });
    canvas.addEventListener("pointermove", e => {
      const [x, y] = pos(e);
      if (active) { active.move(x, y); onChange(); return; }
      canvas.style.cursor = getHandles().some(hd => hd.hit(x, y)) ? "grab" : "default";
    });
    const end = () => { active = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
  }

  /** Smoothly animate a numeric array from -> to. */
  function tween(from, to, ms, step, done) {
    const t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    const frame = now => {
      const t = reduce ? 1 : Math.min(1, (now - t0) / ms), k = ease(t);
      step(from.map((f, i) => f + (to[i] - f) * k));
      if (t < 1) raf = requestAnimationFrame(frame); else done && done();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  const fmt = (v, dp = 2) => {
    if (!isFinite(v)) return v > 0 ? "∞" : v < 0 ? "−∞" : "undefined";
    const r = Math.round(v * 10 ** dp) / 10 ** dp;
    return (Object.is(r, -0) ? 0 : r).toString().replace("-", "−");
  };

  /** Live palette read from CSS custom properties; updated in place when the theme changes. */
  const readColors = () => {
    const cs = getComputedStyle(document.documentElement);
    const v = n => cs.getPropertyValue(n).trim();
    return {
      paper: v("--paper"), ink: v("--ink"), ink2: v("--ink-body"), ink3: v("--ink-muted"),
      rule: v("--rule"), ruleLight: v("--rule-light"),
      red: v("--v-red"), green: v("--v-green"), blue: v("--v-blue"), purple: v("--v-purple"), amber: v("--v-amber"),
      grid: v("--v-grid"), grid2: v("--v-grid-2"), axis: v("--v-axis"),
      fillBlue: v("--v-fill-blue"), fillAmber: v("--v-fill-amber"), fillRed: v("--v-fill-red"), lineBlue: v("--v-line-blue"),
      serif: v("--serif"), mono: v("--mono"),
    };
  };
  const palette = {};
  const stages = new Set();
  const colors = () => { if (!palette.ink) Object.assign(palette, readColors()); return palette; };

  // ---------- Theme ----------
  function setTheme(dark) {
    if (dark) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("codemath_theme", dark ? "dark" : "light"); } catch (_) {}
    $$("[data-theme-toggle]").forEach(b => b.setAttribute("aria-checked", String(dark)));
    Object.assign(palette, readColors());
    stages.forEach(st => st.redraw());
  }
  function initTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    $$("[data-theme-toggle]").forEach(b => {
      b.setAttribute("aria-checked", String(dark));
      b.addEventListener("click", () => setTheme(document.documentElement.dataset.theme !== "dark"));
    });
  }

  const registry = {};
  window.CM = {
    h, $, $$, tex, renderMath, stage, draggable, tween, fmt, colors,
    register(name, mount) {
      registry[name] = mount;
      for (const el of $$(`.viz[data-viz="${name}"]`)) {
        el.innerHTML = "";
        try { mount(el); } catch (err) { console.error(err); el.innerHTML = '<div class="viz-loading">This interactive failed to load.</div>'; }
      }
    },
  };

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    renderMath();
    initExamples();
    initQuiz();
    initSearch();
    initToc();
    const today = $("[data-today]");
    if (today) today.textContent = new Date().toLocaleDateString("en-NZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  });
})();
