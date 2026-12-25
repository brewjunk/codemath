// Drive every visualiser in headless Chrome: click each chip, flip each toggle, sweep each
// slider, press each button, and report any JavaScript errors. Optionally save screenshots.
//
//   node tools/vizcheck.mjs [baseUrl] [outDir] [page ...]     e.g. calculus/limits
//
// Needs a running server (python run.py) and Chrome. Set CHROME to override its path.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:5000";
const OUT = process.argv[3] || "";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "vizcheck-"))}`, "about:blank",
], { stdio: "ignore" });

async function cdpTarget() {
  for (let i = 0; i < 50; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(150); }
  }
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r, { once: true }));
  let id = 0; const pending = new Map(); const errors = [];
  ws.addEventListener("message", ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(msg.params.args.map(a => a.value ?? a.description).join(" "));
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") errors.push(msg.params.entry.text + " " + (msg.params.entry.url || ""));
  });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Runtime.enable"); await send("Log.enable"); await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  return { send, errors, close: () => ws.close() };
}

// Runs inside the page: exercise every control in the visualiser, yielding between steps.
const EXERCISE = `(async () => {
  const viz = document.querySelector(".viz");
  if (!viz) return "no viz";
  const tick = () => new Promise(r => setTimeout(r, 30));
  let n = 0;
  const groups = [...viz.querySelectorAll(".chips")];
  for (const g of groups) for (const c of g.querySelectorAll(".chip")) {
    c.click(); n++; await tick();
    for (const cb of viz.querySelectorAll("input[type=checkbox]")) { cb.click(); await tick(); cb.click(); n += 2; }
    for (const r of viz.querySelectorAll("input[type=range]")) {
      for (const v of [r.min, r.max, (+r.min + +r.max) / 2]) { r.value = v; r.dispatchEvent(new Event("input", { bubbles: true })); n++; await tick(); }
    }
  }
  // Sliders and checkboxes once more, for visualisers with no chip groups.
  for (const cb of viz.querySelectorAll("input[type=checkbox]")) { cb.click(); await tick(); cb.click(); n += 2; }
  for (const r of viz.querySelectorAll("input[type=range]")) {
    for (const v of [r.min, r.max, (+r.min + +r.max) / 2]) { r.value = v; r.dispatchEvent(new Event("input", { bubbles: true })); n++; await tick(); }
  }
  for (const b of viz.querySelectorAll("button.btn")) { b.click(); n++; await tick(); }
  for (const s of viz.querySelectorAll(".blocks span")) { s.click(); n++; }
  for (const i of viz.querySelectorAll("input[type=text], input[type=number]")) {
    for (const v of ["", "abc", "0", "1", "97", "-3", "99999999"]) { i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); n++; await tick(); }
  }
  return n + " interactions";
})()`;

const pages = process.argv.slice(4).length ? process.argv.slice(4) : null;
const index = await (await fetch(`${BASE}/search.json`)).json();
const urls = (pages ? pages.map(p => "/" + p.replace(/^\/+/, "")) : index.filter(t => t.r).map(t => t.u));
if (OUT) mkdirSync(OUT, { recursive: true });

let failed = 0;
const tab = await cdpTarget();
for (const u of urls) {
  tab.errors.length = 0;
  await tab.send("Page.navigate", { url: BASE + u });
  await sleep(900);
  const first = await tab.send("Runtime.evaluate", { expression: `document.querySelector(".viz-loading") ? "still loading" : "ok"`, returnByValue: true });
  const r = await tab.send("Runtime.evaluate", { expression: EXERCISE, awaitPromise: true, returnByValue: true });
  await sleep(2600); // let any "animate" buttons finish
  // Also flip the theme to make sure redraws survive it.
  await tab.send("Runtime.evaluate", { expression: `document.querySelector("[data-theme-toggle]").click()` });
  await sleep(200);
  if (OUT) {
    const shot = await tab.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(OUT, u.replaceAll("/", "_").slice(1) + ".png"), Buffer.from(shot.result.data, "base64"));
  }
  await tab.send("Runtime.evaluate", { expression: `document.querySelector("[data-theme-toggle]").click()` });
  const status = first.result?.result?.value;
  const ok = !tab.errors.length && status === "ok";
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${u}  (${r.result?.result?.value ?? r.result?.exceptionDetails?.text})${status !== "ok" ? "  " + status : ""}`);
  for (const e of tab.errors) console.log("     " + e.split("\n").slice(0, 3).join("\n     "));
}
tab.close(); chrome.kill();
process.exit(failed ? 1 : 0);
