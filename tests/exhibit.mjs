// The screen is a Vici 2.0 exhibit on every step (Vici's prototype brief; its components/screen and
// guidelines/writing pages), in Chromium at 1280 × 720: each scenario in both languages, the default one in
// both themes, every closed part of the stage opened, as a person can bring it into view.
//   band      SIMULATION in the band, and Vici's stepper with the current step marked (aria-current on its
//             button, the step's number shown);
//   claim     one h1, Vici's claim, in the head, with its figure in a <mark> (a digit in it);
//   figures   two to four key figures in the head at its top right, beside the claim;
//   exhibits  numbered "step.n" from 1 in each step, each a figure with its source line and one point at most
//             (Vici's exhibitProblems); the panels say what they are and their relation once (panelProblems);
//             counts open what they count (countProblems);
//   short     every short form on the step is written out where it first appears on it, and the glossary
//             (js/glossary.js) lists it (Vici's shortFormProblems with the glossary);
//   still     nothing on the step is built to move on by itself (Vici's autoAdvanceProblems on its markup);
//   turn      the decision bar (vc-turn, a named region) stands under the exhibits on every step, says it is the
//             person's turn where they decide (Start before the agents, Scan, Respond before adopting), and
//             stays in the window;
//   byline    the byline closes the screen in its foot, in the window.
// Each of Vici's checks first fails on a planted control made from a rendered step.
// Usage: node tests/exhibit.mjs [--require-vici]
import path from "node:path";
import { pathToFileURL } from "node:url";
import { APP_ROOT, REQUIRE_VICI, viciDir, launchBrowser, serveStatic, report, NETWORK_NOISE } from "./lib/harness.mjs";
import { STEP_NAMES, SCENARIO_IDS } from "./lib/screens.mjs";
import { GLOSSARY } from "../js/glossary.js";

const results = [];
const check = (ok, what) => results.push([!!ok, what]);
const dir = viciDir();
if (!dir) {
  console.log(`${REQUIRE_VICI ? "FAIL" : "SKIP"}  no ViciDesign checkout in VICI_DIR or next to this repository (../ViciDesign)`);
  process.exit(REQUIRE_VICI ? 1 : 0);
}
const lib = async (file) => import(pathToFileURL(path.join(dir, "scripts", "lib", file)).href);
const { exhibitProblems } = await lib("exhibit.mjs");
const { panelProblems } = await lib("panels.mjs");
const { countProblems } = await lib("counts.mjs");
const { shortFormProblems, SHORT_FORM_ALLOW } = await lib("shortforms.mjs");

// What the short-form check reads of a step. Two departures from reading the markup as it is, both for Vici
// to settle (history/REVIEW-2.0.md, For Vici): the band's brand, "PESTEL Challenger", is the tool's name, a
// mark like the byline's LinkedIn, and is left out (the guide writes PESTEL out); and a hyphenated German
// compound counts as its short-form part, or else its first word: shortFormProblems counts the capitals of
// "Euro-Spanne" or "IMO-Entscheidung" as one word's, so it reads a plain compound as a short form and an
// "IMO-" compound as a new one each time. "IMO-Entscheidung (IMO: …)" so reads as "IMO (IMO: …)".
const TOKEN = /(?<![\p{L}\p{N}])[\p{L}\p{N}][\p{L}\p{N}.&-]*[\p{L}\p{N}](?![\p{L}\p{N}])/gu;
const caps = (w) => (w.match(/[A-ZÄÖÜ]/g) || []).length;
const ALLOWED = new Set(SHORT_FORM_ALLOW);
const LISTED = new Set(GLOSSARY.flatMap((e) => [e.term, ...e.forms]));
const compound = (w) => {
  const word = w.replace(/[.-]+$/, "");
  if (!word.includes("-") || LISTED.has(word)) return w;
  const parts = word.split("-");
  return parts.find((p) => caps(p) >= 2 && !ALLOWED.has(p)) ?? parts[0];
};
const forShortForms = (html) => html
  .replace(/<span class="vc-header__brand">[\s\S]*?<\/span>[^<]*<\/span>/, "")
  // The tool's name is a proper name, as on the report's cover; Vici's check would count its "PESTEL" (For Vici).
  .replace(/PESTEL Challenger/g, "Challenger")
  .replace(/>([^<]+)</g, (m, text) => `>${text.replace(TOKEN, compound)}<`);
const { autoAdvanceProblems } = await lib("advance.mjs");

const server = await serveStatic(APP_ROOT);
const browser = await launchBrowser();
// The steps where the person decides, before they have: the bar is their turn there.
const DECIDES = { start: true, scan: true, respond: true };

/** What a step shows, read in the page: the parts the checks need and the markup of the screen. */
const read = (page) => page.evaluate(() => {
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height }; };
  const band = document.querySelector("header.vc-header");
  const current = [...document.querySelectorAll("#steps .vc-step__button[aria-current='step']")];
  const head = document.querySelector(".vc-screen__head");
  const h1s = [...document.querySelectorAll("h1")];
  const claim = document.querySelector(".vc-screen__head h1.vc-claim");
  const stats = [...document.querySelectorAll(".vc-screen__head .vc-figures > .vc-stat")];
  const turn = document.getElementById("turn");
  const foot = document.querySelector(".vc-screen__foot");
  // The screen without its dialogs, in reading order: the band, the head, the exhibits, the bar, the foot.
  const screen = [band, head, document.getElementById("stage"), turn, foot].map((e) => {
    const c = e.cloneNode(true);
    for (const d of c.querySelectorAll("dialog")) d.remove();
    return c.outerHTML;
  }).join("\n");
  return {
    mode: band?.querySelector(".mode-tag")?.textContent.trim(),
    current: current.map((b) => ({ n: Number(b.dataset.step), marker: b.querySelector(".vc-step__marker")?.textContent.trim(), li: b.closest(".vc-step").classList.contains("vc-step--current") })),
    h1s: h1s.length,
    claim: claim ? { mark: claim.querySelector("mark")?.textContent.trim() ?? null, box: box(claim) } : null,
    stats: stats.length,
    figures: box(document.querySelector(".vc-screen__head .vc-figures")),
    head: box(head),
    numbers: [...document.querySelectorAll("#stage .vc-exhibit .vc-exhibit__no")].map((n) => n.textContent.trim()),
    turn: turn ? { cls: turn.classList.contains("vc-turn"), role: turn.getAttribute("role"), name: turn.getAttribute("aria-label"), decide: turn.dataset.decide === "true", title: turn.querySelector(".vc-turn__title")?.textContent.trim(), box: box(turn), stage: box(document.getElementById("stage")) } : null,
    byline: box(document.querySelector(".vc-screen__foot .vc-byline")),
    height: innerHeight,
    screen,
  };
});

// ---- controls: each of Vici's checks fails on a planted mistake made from a rendered step ----------------
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`${server.base}?guide=0&scenario=s3&step=3`);
  await page.waitForSelector('#stage[data-step="assess"]');
  const { screen } = await read(page);
  check(!exhibitProblems(screen).length, "control: the rendered Assess passes Vici's exhibit check");
  check(exhibitProblems(screen.replace(/<p class="vc-exhibit__source">[\s\S]*?<\/p>/, "")).length > 0, "control: exhibitProblems catches an exhibit without its source line");
  check(exhibitProblems(screen.replace(/class="vc-bars__row([^"]*)"/g, 'class="vc-bars__row$1 is-point"')).length > 0, "control: exhibitProblems catches an exhibit with two points");
  check(shortFormProblems(forShortForms("<p>The KPIs moved, and the IMO-Entscheidung.</p>"), GLOSSARY).length === 2 && shortFormProblems("<p>The XYZQ (planted short form) moved.</p>", GLOSSARY).length > 0, "control: shortFormProblems catches a short form not written out, and one the glossary lacks");
  check(autoAdvanceProblems('<button type="button">Play</button>').length > 0, "control: autoAdvanceProblems catches a Play button");
  check(panelProblems(screen.replace(/<p class="vc-panel-label">[\s\S]*?<\/p>/, "")).length > 0 || !/data-vc-panel/.test(screen), "control: panelProblems catches a panel without its label");
  await page.close();
}

// ---- every step -----------------------------------------------------------------------------------------
const RUNS = [];
for (const sc of SCENARIO_IDS) for (const lang of ["en", "de"]) RUNS.push({ sc, lang, theme: "light" });
for (const lang of ["en", "de"]) RUNS.push({ sc: "s3", lang, theme: "dark" });
for (const { sc, lang, theme } of RUNS) {
  const where = `${sc} ${lang} ${theme}`;
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, colorScheme: theme, reducedMotion: "reduce" });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (route) => route.abort("blockedbyclient"));
  await context.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked */ } }, theme);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  const bad = { band: [], claim: [], figures: [], exhibits: [], short: [], still: [], turn: [], byline: [] };
  for (let step = 0; step < STEP_NAMES.length; step += 1) {
    const name = STEP_NAMES[step];
    await page.goto(`${server.base}?guide=0&lang=${lang}&scenario=${sc}&step=${step}`);
    await page.waitForSelector(`#stage[data-step="${name}"]`);
    await page.evaluate(() => { for (const d of document.querySelectorAll("#stage details")) d.open = true; });
    await page.evaluate(() => document.fonts.ready);
    const m = await read(page);
    if (m.mode !== "SIMULATION") bad.band.push(`${name}: the band says "${m.mode}"`);
    if (m.current.length !== 1 || m.current[0].n !== step || m.current[0].marker !== String(step + 1) || !m.current[0].li) bad.band.push(`${name}: current step ${JSON.stringify(m.current)}`);
    if (m.h1s !== 1 || !m.claim) bad.claim.push(`${name}: ${m.h1s} h1, claim ${m.claim ? "found" : "missing"}`);
    else if (!m.claim.mark || !/\d/.test(m.claim.mark)) bad.claim.push(`${name}: the claim's mark holds no figure ("${m.claim.mark}")`);
    if (m.stats < 2 || m.stats > 4) bad.figures.push(`${name}: ${m.stats} key figures`);
    else if (!m.claim || m.figures.left < m.claim.box.right - 0.5 || m.figures.top > m.claim.box.bottom || 1280 - m.figures.right > 48 || m.figures.top < m.head.top - 0.5) bad.figures.push(`${name}: the figures are not at the top right beside the claim (${JSON.stringify(m.figures)})`);
    const want = m.numbers.map((_, i) => `${step + 1}.${i + 1}`);
    const got = m.numbers.map((n) => (n.match(/\d+\.\d+/) || [""])[0]);
    if (!m.numbers.length || got.join() !== want.join()) bad.exhibits.push(`${name}: numbered ${got.join(", ") || "nothing"}, expected ${want.join(", ")}`);
    for (const p of [...exhibitProblems(m.screen), ...panelProblems(m.screen), ...countProblems(m.screen)]) bad.exhibits.push(`${name}: ${p}`);
    for (const p of shortFormProblems(forShortForms(m.screen), GLOSSARY)) bad.short.push(`${name}: ${p}`);
    for (const p of autoAdvanceProblems(m.screen)) bad.still.push(`${name}: ${p}`);
    const t = m.turn;
    if (!t || !t.cls || t.role !== "region" || !t.name || !t.title) bad.turn.push(`${name}: the bar is ${JSON.stringify(t && { cls: t.cls, role: t.role, name: t.name, title: t.title })}`);
    else {
      if (t.decide !== !!DECIDES[name] && !(name === "summary" && t.decide)) bad.turn.push(`${name}: the bar ${t.decide ? "asks for a decision" : "does not ask for one"}`);
      if (t.box.top < t.stage.bottom - 0.5 || t.box.bottom > m.height + 0.5) bad.turn.push(`${name}: the bar stands at ${Math.round(t.box.top)} to ${Math.round(t.box.bottom)}, the exhibits end at ${Math.round(t.stage.bottom)}`);
    }
    if (!m.byline || m.byline.bottom > m.height + 0.5 || (t && m.byline.top < t.box.bottom - 0.5)) bad.byline.push(`${name}: the byline at ${JSON.stringify(m.byline)}`);
  }
  check(!bad.band.length, `band (${where}): SIMULATION and the stepper with the current step on all six steps${bad.band.length ? `; ${bad.band.slice(0, 3).join("; ")}` : ""}`);
  check(!bad.claim.length, `claim (${where}): one h1, the claim, with its figure in a mark on every step${bad.claim.length ? `; ${bad.claim.slice(0, 3).join("; ")}` : ""}`);
  check(!bad.figures.length, `figures (${where}): two to four key figures at the top right beside the claim on every step${bad.figures.length ? `; ${bad.figures.slice(0, 3).join("; ")}` : ""}`);
  check(!bad.exhibits.length, `exhibits (${where}): numbered step by step from .1, each with its source and one point at most; panels and counts as Vici says${bad.exhibits.length ? `; ${bad.exhibits.slice(0, 4).join("; ")}` : ""}`);
  check(!bad.short.length, `short forms (${where}): written out where each first appears on its step, and all in the glossary${bad.short.length ? `; ${bad.short.slice(0, 6).join("; ")}` : ""}`);
  check(!bad.still.length, `still (${where}): nothing on any step is built to move on by itself${bad.still.length ? `; ${bad.still.slice(0, 3).join("; ")}` : ""}`);
  check(!bad.turn.length, `decision bar (${where}): under the exhibits on every step, the person's turn where they decide${bad.turn.length ? `; ${bad.turn.slice(0, 3).join("; ")}` : ""}`);
  check(!bad.byline.length, `byline (${where}): closes every step in its foot, in the window${bad.byline.length ? `; ${bad.byline.slice(0, 3).join("; ")}` : ""}`);
  check(!errors.length, `no page error (${where})${errors.length ? `: ${errors.slice(0, 2).join(" | ")}` : ""}`);
  await context.close();
}

await browser.close();
await server.close();
report(results, "EXHIBIT OK");
