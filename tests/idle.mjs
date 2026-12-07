// Nothing moves on by itself (Vici 2.0, components/guide.html#no-auto-advance), measured: on every step of
// every scenario, in English and German, 30 seconds without a click, a key or a clicker leave the step, the
// address, the claim, the exhibits, the decision bar and the four key figures exactly as they were, and no
// Play, Pause, countdown or "Playing" shows. The call to act may start to glow after a few quiet seconds (a
// cue, not a move), so the test compares what the screen says, not its classes.
// A planted page that turns its step after 2 seconds proves the comparison catches a move.
// Usage: node tests/idle.mjs            (30 s on each of 36 screens, the scenarios side by side)
//        IDLE_MS=5000 node tests/idle.mjs (a quicker look while working; the gate runs the full 30 s)
import { APP_ROOT, launchBrowser, serveStatic, report, NETWORK_NOISE } from "./lib/harness.mjs";
import { STEP_NAMES, SCENARIO_IDS } from "./lib/screens.mjs";

const IDLE_MS = Number(process.env.IDLE_MS || 30000);
const results = [];
const check = (ok, what) => results.push([!!ok, what]);
const server = await serveStatic(APP_ROOT);
const browser = await launchBrowser();

/** What the screen says: the step, the address, and the words of the claim, exhibits, bar and figures. */
const snapshot = (page) => page.evaluate(() => {
  const text = (q) => document.querySelector(q)?.innerText.replace(/\s+/g, " ").trim() ?? "";
  return {
    step: document.getElementById("stage").dataset.step,
    url: location.search,
    claim: text("#claim"),
    stage: text("#stage"),
    turn: text("#turn"),
    figures: text(".kpis"),
    current: document.querySelector("#steps [aria-current='step']")?.dataset.step ?? null,
  };
});
/** Anything that plays: a Play or Pause button, a pause icon, a countdown, a "Playing" bar. */
const players = (page) => page.evaluate(() => {
  const out = [];
  for (const b of document.querySelectorAll("button")) if (/^(play|pause|resume|abspielen|pausieren|fortsetzen)$/i.test(b.textContent.trim()) && b.getClientRects().length) out.push(`a "${b.textContent.trim()}" button`);
  if (document.querySelector(".vc-icon--pause")) out.push("a pause icon");
  const words = document.body.innerText;
  if (/\b(next in|weiter in)\s+\d+\s*s\b|\bPlaying\b|\bSpielt ab\b/i.test(words)) out.push("a countdown or a playing bar");
  return out;
});
const diff = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);

// ---- control: a page that turns its step by itself is caught --------------------------------------------
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`${server.base}?guide=0&scenario=s3&step=2`);
  await page.waitForSelector('#stage[data-step="challenge"]');
  const before = await snapshot(page);
  await page.evaluate(() => setTimeout(() => document.querySelector("#btn-cta")?.click(), 2000));
  await page.waitForTimeout(2600);
  const after = await snapshot(page);
  check(diff(before, after).includes("step"), `control: a planted timer that presses Next is caught (changed: ${diff(before, after).join(", ") || "nothing"})`);
  await page.close();
}

// ---- every step of every scenario, the scenarios side by side ------------------------------------------------
async function watch(sc, lang) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: lang === "de" ? "de-DE" : "en-GB" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (route) => route.abort("blockedbyclient"));
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  const moved = [];
  const played = [];
  for (let step = 0; step < STEP_NAMES.length; step += 1) {
    await page.goto(`${server.base}?guide=0&lang=${lang}&scenario=${sc}&step=${step}`);
    await page.waitForSelector(`#stage[data-step="${STEP_NAMES[step]}"]`);
    await page.waitForTimeout(300);
    const before = await snapshot(page);
    await page.waitForTimeout(IDLE_MS);
    const after = await snapshot(page);
    const changed = diff(before, after);
    if (changed.length) moved.push(`${STEP_NAMES[step]}: ${changed.join(", ")} changed`);
    for (const p of await players(page)) played.push(`${STEP_NAMES[step]}: ${p}`);
  }
  await context.close();
  return { sc, lang, moved, played, errors };
}
const runs = await Promise.all(SCENARIO_IDS.flatMap((sc) => ["en", "de"].map((lang) => watch(sc, lang))));
for (const r of runs) {
  const where = `${r.sc} ${r.lang}`;
  check(!r.moved.length, `idle (${where}): after ${IDLE_MS / 1000} s without input each of the six steps says exactly what it said${r.moved.length ? `; ${r.moved.join("; ")}` : ""}`);
  check(!r.played.length, `idle (${where}): no Play, Pause, countdown or playing bar on any step${r.played.length ? `; ${r.played.join("; ")}` : ""}`);
  check(!r.errors.length, `idle (${where}): no page error${r.errors.length ? `: ${r.errors[0]}` : ""}`);
}
check(IDLE_MS >= 30000 || process.env.IDLE_MS, `each step waited ${IDLE_MS / 1000} s`);

await browser.close();
await server.close();
report(results, IDLE_MS >= 30000 ? "IDLE OK" : `IDLE SHORT (${IDLE_MS / 1000} s a step; the gate waits 30)`);
