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
          if (r.correct) { $$("button", grid).forEach(x => x.disabled = true); showSolution(r.solution, "Correct.", true); progress.correct(slug, i); }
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
        if (r.correct) { showSolution(r.solution, "Correct.", true); progress.correct(slug, i); }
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

  // ---------- Progress (localStorage; synced to the account when signed in) ----------
  // { v: 1, t: { <topic slug>: { s: 1 (seen), ok: [quick-check indices answered correctly] } } }
  const PKEY = "codemath_progress";
  const progress = {
    read() {
      try { const d = JSON.parse(localStorage.getItem(PKEY)); if (d && d.v === 1 && d.t) return d; } catch (_) { /* fall through */ }
      return { v: 1, t: {} };
    },
    write(d) { try { localStorage.setItem(PKEY, JSON.stringify(d)); } catch (_) { /* storage full or blocked */ } },
    seen(slug) { const d = this.read(); (d.t[slug] ||= { s: 1, ok: [] }).s = 1; this.write(d); },
    correct(slug, i) {
      const d = this.read(), e = (d.t[slug] ||= { s: 1, ok: [] });
      if (!e.ok.includes(i)) { e.ok.push(i); account.syncSoon(); }
      this.write(d); paintProgress();
    },
    reset() {
      try { localStorage.removeItem(PKEY); } catch (_) { /* ignore */ }
      if (account.user) account.post("/api/progress/reset").catch(() => {});
      paintProgress();
    },
    // union with a progress map from the server: nothing answered on either side is lost
    absorb(t) {
      const d = this.read();
      for (const [slug, e] of Object.entries(t || {})) {
        const mine = (d.t[slug] ||= { s: 1, ok: [] });
        for (const i of e.ok || []) if (!mine.ok.includes(i)) mine.ok.push(i);
      }
      this.write(d); paintProgress();
    },
  };

  // ---------- Account: Join the class / Return to class ----------
  const account = {
    user: null, timer: 0,
    async post(url, body = {}) {
      const r = await fetch(url, { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong. Try again."), { status: r.status });
      return data;
    },
    async sync() {
      if (!this.user) return;
      try { progress.absorb((await this.post("/api/progress", { progress: progress.read().t })).progress); }
      catch (e) { if (e.status === 401) this.user = null; /* signed out elsewhere or expired: carry on as a guest */ }
    },
    syncSoon() { if (this.user) { clearTimeout(this.timer); this.timer = setTimeout(() => this.sync(), 800); } },
  };
  function initAccount() {
    const box = $("[data-account]"); if (!box) return;
    account.user = box.dataset.user || null;
    if (account.user) account.sync();
    addEventListener("pagehide", () => { if (account.timer) { clearTimeout(account.timer); account.timer = 0; account.sync(); } });
    const logout = $("[data-logout]");
    if (logout) logout.addEventListener("click", async () => {
      try { await account.post("/api/auth/logout"); } catch (_) { /* cookie cleared anyway on next visit */ }
      try { localStorage.removeItem(PKEY); } catch (_) { /* ignore */ }  // it's safe in the account; don't leave it on a shared device
      location.reload();
    });
    const panel = $("#account-panel"); if (!panel) return;
    const openers = $$("[data-account-open]");
    const close = () => { panel.hidden = true; openers.forEach(b => b.setAttribute("aria-expanded", "false")); };
    const show = which => {
      panel.hidden = false;
      for (const f of $$("[data-account-form], [data-account-pin]", panel)) f.hidden = f.dataset.accountForm !== which;
      openers.forEach(b => b.setAttribute("aria-expanded", String(b.dataset.accountOpen === which)));
      const first = $(`[data-account-form="${which}"] input`, panel); if (first) first.focus();
    };
    openers.forEach(b => b.addEventListener("click", () =>
      b.getAttribute("aria-expanded") === "true" ? close() : show(b.dataset.accountOpen)));
    $$("[data-account-close]", panel).forEach(b => b.addEventListener("click", close));
    panel.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    for (const form of $$("[data-account-form]", panel)) form.addEventListener("submit", async e => {
      e.preventDefault();
      const err = $("[data-account-error]", form), btn = $("button[type=submit]", form);
      err.textContent = ""; btn.disabled = true;
      const fields = Object.fromEntries(new FormData(form));
      try {
        const kind = form.dataset.accountForm;
        const data = await account.post(`/api/auth/${kind}`, { ...fields, progress: progress.read().t });
        progress.absorb(data.progress);
        if (kind === "join") {
          for (const f of $$("[data-account-form]", panel)) f.hidden = true;
          const pinBox = $("[data-account-pin]", panel); pinBox.hidden = false;
          $("[data-pin-user]", pinBox).textContent = data.user;
          $("[data-pin-value]", pinBox).textContent = `${data.pin.slice(0, 3)} ${data.pin.slice(3)}`;
          $("[data-pin-done]", pinBox).focus();
        } else location.reload();
      } catch (ex) { err.textContent = ex.message; btn.disabled = false; }
    });
    const done = $("[data-pin-done]", panel);
    if (done) done.addEventListener("click", () => location.reload());
  }
  let topicIndex = null;
  function topics() {
    if (!topicIndex) { try { topicIndex = JSON.parse($("#cm-topics").textContent); } catch (_) { topicIndex = []; } }
    return topicIndex;
  }
  // state of one topic: 0 not started, 1 visited/in progress, 2 done (every quick check answered correctly once)
  function topicState(t, d) {
    const e = d.t[t.s];
    if (!e) return 0;
    return t.n > 0 && e.ok.length >= t.n ? 2 : 1;
  }
  function setPoint(li, frac, started) {
    li.style.setProperty("--p", frac);
    li.classList.toggle("is-done", frac >= 1);
    li.classList.toggle("is-started", started && frac < 1);
  }
  function paintProgress() {
    const d = progress.read(), all = topics(), live = all.filter(t => t.r);
    const by = Object.fromEntries(all.map(t => [t.s, t]));
    for (const li of $$("[data-pt-topic]")) {
      const t = by[li.dataset.ptTopic]; if (!t || !t.r) continue;
      const st = topicState(t, d), e = d.t[t.s];
      setPoint(li, st === 2 ? 1 : t.n ? (e?.ok.length || 0) / t.n : 0, st > 0);
    }
    const sec = {};
    for (const t of live) {
      const o = (sec[t.sec] ||= { n: 0, done: 0, started: false }), st = topicState(t, d);
      o.n++; if (st === 2) o.done++; if (st) o.started = true;
    }
    for (const li of $$("[data-pt-section]")) {
      const o = sec[li.dataset.ptSection]; if (!o) continue;
      setPoint(li, o.done / o.n, o.started);
      const meta = $("[data-pt-meta]", li); if (meta) meta.textContent = o.started ? `${o.done}/${o.n} done` : `${o.n} topics`;
    }
    for (const el of $$("[data-card-section]")) {
      const o = sec[el.dataset.cardSection], out = $("[data-card-progress]", el);
      if (o && out) out.textContent = o.started ? ` · ${o.done} done` : "";
    }
    for (const el of $$("[data-side-topic], [data-row-topic], [data-need-topic]")) {
      const t = by[el.dataset.sideTopic || el.dataset.rowTopic || el.dataset.needTopic];
      const st = t && t.r ? topicState(t, d) : 0;
      el.classList.toggle("is-done", st === 2); el.classList.toggle("is-started", st === 1);
    }
    const qp = $("[data-quiz-progress]"), box = $("[data-quiz]");
    if (qp && box) {
      const n = +box.dataset.count, k = Math.min(n, d.t[box.dataset.quiz]?.ok.length || 0);
      qp.textContent = k >= n ? "· done" : k ? `· ${k} of ${n} answered` : "";
    }
    const cont = $("[data-continue]");
    if (cont && live.length) {
      const anyStarted = live.some(t => d.t[t.s]);
      const next = live.find(t => topicState(t, d) < 2);
      if (anyStarted && next) { cont.href = next.u; cont.textContent = `Continue: ${next.t} →`; }
      else if (!next) { cont.href = "#path-title"; cont.textContent = "Everything done: review the path"; }
      else { cont.href = live[0].u; cont.textContent = "Start at the beginning"; }
    }
  }
  function initProgress() {
    const box = $("[data-quiz]");
    if (box) progress.seen(box.dataset.quiz);
    else { const cur = $(".sidebar li.current[data-side-topic]"); if (cur) progress.seen(cur.dataset.sideTopic); }
    const reset = $("[data-reset-progress]");
    if (reset) reset.addEventListener("click", () => {
      if (reset.dataset.armed) { progress.reset(); reset.textContent = "Progress cleared"; delete reset.dataset.armed; return; }
      reset.dataset.armed = "1"; reset.textContent = "Click again to clear all progress";
      setTimeout(() => { if (reset.dataset.armed) { delete reset.dataset.armed; reset.textContent = "Reset progress"; } }, 4000);
    });
    paintProgress();
    addEventListener("storage", e => { if (e.key === PKEY) paintProgress(); });  // other tabs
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

  /**
   * A 2D graph frame over [x0,x1]×[y0,y1] inside a w×h canvas.
   * Returns coordinate maps and drawing helpers that use the live palette.
   */
  function plot(ctx, w, hgt, { xr, yr, pad = 0 }) {
    const C = colors();
    const [x0, x1] = xr, [y0, y1] = yr;
    const sx = x => pad + (x - x0) / (x1 - x0) * (w - 2 * pad);
    const sy = y => hgt - pad - (y - y0) / (y1 - y0) * (hgt - 2 * pad);
    const wx = px => x0 + (px - pad) / (w - 2 * pad) * (x1 - x0);
    const wy = py => y0 + (hgt - pad - py) / (hgt - 2 * pad) * (y1 - y0);
    const niceStep = span => { const raw = span / 8, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
    const P = {
      sx, sy, wx, wy, C,
      grid({ labels = true } = {}) {
        const xs = niceStep(x1 - x0), ys = niceStep(y1 - y0);
        ctx.lineWidth = 1; ctx.strokeStyle = C.grid; ctx.beginPath();
        for (let x = Math.ceil(x0 / xs) * xs; x <= x1; x += xs) { ctx.moveTo(sx(x), 0); ctx.lineTo(sx(x), hgt); }
        for (let y = Math.ceil(y0 / ys) * ys; y <= y1; y += ys) { ctx.moveTo(0, sy(y)); ctx.lineTo(w, sy(y)); }
        ctx.stroke();
        ctx.strokeStyle = C.axis; ctx.lineWidth = 1.2; ctx.beginPath();
        if (y0 <= 0 && y1 >= 0) { ctx.moveTo(0, sy(0)); ctx.lineTo(w, sy(0)); }
        if (x0 <= 0 && x1 >= 0) { ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), hgt); }
        ctx.stroke();
        if (!labels) return;
        ctx.fillStyle = C.ink3; ctx.font = `11px ${C.mono}`;
        const ax = Math.min(Math.max(sy(0), 12), hgt - 6), ay = Math.min(Math.max(sx(0), 30), w - 4);
        ctx.textAlign = "center";
        for (let x = Math.ceil(x0 / xs) * xs; x <= x1; x += xs) if (Math.abs(x) > xs / 2) ctx.fillText(fmt(x, 2), sx(x), ax + 14 > hgt ? ax - 6 : ax + 14);
        ctx.textAlign = "right";
        for (let y = Math.ceil(y0 / ys) * ys; y <= y1; y += ys) if (Math.abs(y) > ys / 2) ctx.fillText(fmt(y, 2), ay - 5, sy(y) + 4);
        ctx.textAlign = "left";
      },
      /** Plot y = f(x); breaks the path at non-finite values and vertical jumps. */
      curve(f, color, width = 2.4, dash = [], from = x0, to = x1) {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
        let pen = false, prev = null;
        const a = Math.max(sx(from), 0), b = Math.min(sx(to), w);
        for (let px = a; px <= b + 0.01; px += 1.25) {
          const y = f(wx(Math.min(px, b)));
          if (!isFinite(y) || Math.abs(y) > 1e6 || (prev !== null && Math.abs(sy(y) - sy(prev)) > hgt)) { pen = false; prev = isFinite(y) ? y : null; continue; }
          pen ? ctx.lineTo(px, sy(y)) : ctx.moveTo(px, sy(y)); pen = true; prev = y;
        }
        ctx.stroke(); ctx.setLineDash([]);
      },
      line(xa, ya, xb, yb, color, width = 1.5, dash = []) {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
        ctx.beginPath(); ctx.moveTo(sx(xa), sy(ya)); ctx.lineTo(sx(xb), sy(yb)); ctx.stroke(); ctx.setLineDash([]);
      },
      dot(x, y, color, r = 5.5, hollow = false) {
        ctx.beginPath(); ctx.arc(sx(x), sy(y), r, 0, 7);
        ctx.fillStyle = hollow ? C.paper : color; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
      },
      text(str, x, y, color = C.ink, { font = `italic 14px ${C.serif}`, align = "left", dx = 0, dy = 0 } = {}) {
        ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align;
        ctx.fillText(str, sx(x) + dx, sy(y) + dy); ctx.textAlign = "left";
      },
    };
    return P;
  }

  // ---------- Panel widgets shared by visualisers ----------
  const ui = {
    toggle(label, checked, onChange) {
      const input = h("input", { type: "checkbox" });
      input.checked = checked;
      input.addEventListener("change", () => onChange(input.checked));
      return h("label", { class: "toggle" }, input, label);
    },
    /** Range slider with a label and a live value readout. Returns {el, input, set(v)}. */
    slider({ label, min, max, step, value, onInput, format = v => fmt(v, 2) }) {
      const input = h("input", { type: "range", min, max, step, value, "aria-label": label });
      const out = h("output");
      const lab = h("label", {});
      tex(lab, label);
      const show = () => { out.textContent = format(+input.value); };
      input.addEventListener("input", () => { show(); onInput(+input.value); });
      show();
      return { el: h("div", { class: "slider" }, lab, input, out), input, set(v) { input.value = v; show(); } };
    },
    /** A row of single-select chips. items: [{label, tex?}], returns {el, select(i)}. */
    chips(items, onPick, selected = 0) {
      const buttons = items.map((it, i) => {
        const b = h("button", { class: "chip", type: "button", onclick: () => { select(i); onPick(i, it); } });
        if (it.tex) tex(b, it.tex); else b.textContent = it.label;
        return b;
      });
      const select = i => buttons.forEach((b, k) => b.classList.toggle("on", k === i));
      select(selected);
      return { el: h("div", { class: "chips" }, buttons), select };
    },
    section(title, ...kids) { return [h("h3", {}, title), ...kids]; },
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
    h, $, $$, tex, renderMath, progress, stage, draggable, tween, fmt, colors, plot, ui,
    register(name, mount) {
      registry[name] = mount;
      for (const el of $$(`.viz[data-viz="${name}"]`)) {
        el.innerHTML = "";
        let opts = {};
        try { opts = JSON.parse(el.dataset.options || "{}"); } catch (_) { /* ignore bad options */ }
        try { mount(el, opts); } catch (err) { console.error(err); el.innerHTML = '<div class="viz-loading">This interactive failed to load.</div>'; }
      }
    },
  };

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    renderMath();
    initExamples();
    initQuiz();
    initProgress();
    initAccount();
    initSearch();
    initToc();
    const today = $("[data-today]");
    if (today) today.textContent = new Date().toLocaleDateString("en-NZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  });
})();
