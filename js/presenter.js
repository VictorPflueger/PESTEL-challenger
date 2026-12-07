// The presenter: the band's steps, the step's claim, its exhibits, the decision bar and the four key figures
// for the recorded runs. The key figures answer first: the engine works out the scenario's analysis before
// anything runs. Nothing moves on by itself (Vici 2.0's rule): every step waits until the person presses the
// bar's action, a step in the band, an arrow key or a clicker (PageDown and PageUp). ?scenario=s1&step=4
// opens the run at that step, with the recommended responses chosen.
//
// A live run (0.3.0) uses the same steps and views. "Run it live" switches the page to LIVE and opens Start
// as an empty form; the agents run in js/pipeline.js and fill the run step by step, the page following
// them; while an agent works its step shows the wait, and where the run stops, why. Nothing of a live run
// goes into the address. js/session.js holds the form, the run and the decisions;
// "Back to the simulation" keeps them for this tab, "Clear everything" removes them.
// Adapted from the Data Quality Agent 2.2.0 (831f050) js/app.js: this tool's steps and its run model, and
// pipeline events in place of its event bus.

import { h, clear } from "./dom.js";
import { t, getLang, onLang } from "./i18n/index.js";
import { DIMENSIONS } from "./engine.js";
import * as R from "./run.js";
import { SCENARIOS, DEFAULT_SCENARIO, scenarioById, runFromScenario, freshState } from "./simulation.js";
import { renderKpis } from "./kpis.js";
import { estimateScenario } from "./estimate.js";
import { appToday } from "./clock.js";
import { session, setInput, updateSession, markResult, markDownloaded, clearEverything, freshPerson, getKey, wouldLose } from "./session.js";
import { createLiveRun, createPipeline, AGENT_STEP } from "./pipeline.js";
import { settingOf } from "./config.js";
import { initLiveDialog } from "./live_dialog.js";
import { scenarioOf, saveName, reportName, downloadText } from "./live_save.js";
import { reportDocument, reportLang, hasReport } from "./report.js";
import { handoffOf, handoffProblems, canHandOff } from "./handoff.js";
import { redactSecrets } from "./keystore.js";
import { liveStartView, formProblems, controlOf } from "./views/live_start.js";
import { workView, stopView, workFigures } from "./views/live_work.js";
import { startView } from "./views/start.js";
import { scanView } from "./views/scan.js";
import { challengeView } from "./views/challenge.js";
import { assessView } from "./views/assess.js";
import { respondView } from "./views/respond.js";
import { summaryView } from "./views/summary.js";
import { claimNodes } from "./views/common.js";
import { fillGuides } from "./guide_figures.js";
import { writeOut } from "./glossary.js";

const VIEWS = [startView, scanView, challengeView, assessView, respondView, summaryView];
const LAST = R.STEPS.length - 1;

export function initPresenter() {
  const params = new URLSearchParams(location.search);
  const stage = document.getElementById("stage");
  const stepsEl = document.getElementById("steps");
  const turnEl = document.getElementById("turn");
  const titleEl = document.getElementById("step-title");
  const subEl = document.getElementById("claim-sub");
  const announce = document.getElementById("announce");

  const state = {
    scenarioId: scenarioById(params.get("scenario"))?.id || DEFAULT_SCENARIO,
    step: 0,
    reached: 0, // 0 idle, 1 scanned, 4 challenge to respond ready, 5 decided
    person: freshState(),
    ui: { dim: "political", factor: 0 },
    attention: false,
    estimates: new Map(),
  };
  /** Live: the run in flight, its notes for the wait, the factor being edited, the form's problems. */
  const L = { pipeline: null, note: "", errors: [], timer: 0, follow: true };

  const scenario = () => scenarioById(state.scenarioId);
  const isLive = () => session().mode === "live";
  /** The live run with the person's state, as the views and the engine read it. */
  function liveView() {
    const s = session();
    if (!s.run) return draftRun();
    return { ...s.run, undone: s.person.undone, removed: s.person.removed, edits: s.person.edits, choices: s.person.choices, decided: s.person.decided };
  }
  /** Before a live run starts: the form as a run, so the ring counts what the person typed. */
  function draftRun() {
    const s = session();
    const c = s.inputs.company;
    return {
      mode: "live", draft: true, lang: getLang(), as_of: appToday().toISOString().slice(0, 10),
      company: { name: c.name.trim() || t("live.yourCompany"), sector: c.sector || null, country: c.country, what: c.what },
      team: s.inputs.factors.map((f) => ({ ...f })), research: !!s.settings.research, signals: [], scan: null, issues: null, impacts: null,
      responses: null, summary: null, checked: {}, recorded: new Map(), undone: new Set(), removed: new Set(), edits: new Map(),
      choices: new Map(), decided: false, unchecked: new Set(), log: [], spend: { usd: 0, eur: 0 }, cap: s.settings.cap, requests: 0,
    };
  }
  const run = () => (isLive() ? liveView() : runFromScenario(scenario(), getLang(), state.person));
  /** How far a live run has come: 0 the form, 1 scanned, 2 challenged, 3 assessed, 4 responses, 5 summary. */
  function liveReached() {
    const s = session();
    const r = s.run;
    if (!r) return 0;
    const done = r.summary && s.person.decided ? 5 : r.responses ? 4 : r.impacts ? 3 : r.issues ? 2 : r.scan ? 1 : 0;
    const busy = r.working ? AGENT_STEP[r.working.agent] : r.stopped ? stopStep(r) : 0;
    return Math.max(done, busy);
  }
  /** The step that shows a stopped run's reason: where the agent that stopped works. */
  const stopStep = (r) => (r.stopped?.agent ? AGENT_STEP[r.stopped.agent] : r.scan ? 2 : 1);
  const estimate = () => {
    if (!state.estimates.has(state.scenarioId)) state.estimates.set(state.scenarioId, estimateScenario(scenario(), "en"));
    return state.estimates.get(state.scenarioId);
  };

  const today = () => appToday().toISOString().slice(0, 10);

  /**
   * The report a download takes: the one the Summary shows, or one built where the run stands, off screen, for
   * a run that stopped early. Its pictures are decoded first, so the PDF and the file show them.
   */
  async function reportForDownload() {
    let el = document.getElementById("report");
    if (!el) {
      const r = run();
      if (!hasReport(r)) return null;
      const shelf = document.getElementById("report-shelf") || document.body.appendChild(h("div", { id: "report-shelf", class: "report-shelf", hidden: true }));
      clear(shelf);
      el = reportDocument(r, { lang: reportLang(r, getLang()), today: today(), estimate: isLive() ? null : estimate(), id: "report-shelved" });
      shelf.append(el);
    }
    await Promise.all([...el.querySelectorAll("img")].map((img) => (img.complete ? null : img.decode().catch(() => null))));
    return el;
  }

  // Printing: the report alone (Vici.report.prepare), whether Save as PDF or Ctrl+P on the Summary started it,
  // and the page's title becomes the report's file name, which Save as PDF offers as the PDF's name (brief §9).
  let printing = null;
  let unprint = null;
  addEventListener("beforeprint", () => {
    const el = printing || document.getElementById("report");
    if (!el || !window.Vici?.report || unprint) return;
    const undo = window.Vici.report.prepare(el);
    const was = document.title;
    const r = run();
    document.title = reportName(r, { date: today(), lang: reportLang(r, getLang()), ext: "pdf" }).replace(/\.pdf$/, "");
    unprint = () => { undo(); document.title = was; };
  });
  addEventListener("afterprint", () => { if (unprint) unprint(); unprint = null; printing = null; });

  /** The dimension the list shows when a step opens: the first under pressure, else the first with factors. */
  function defaultDim(step) {
    const states = R.dimensionStates(run(), step);
    return DIMENSIONS.find((d) => states[d].status === "pressure") || DIMENSIONS.find((d) => states[d].count) || "political";
  }

  // ---- the step bar ---------------------------------------------------------------------------------
  // The band's tracker: each step its number (1 to 6) and its name; Vici shows the current step's name and keeps
  // the others' for screen readers. A step the run has not reached is a disabled button.
  const stepButtons = R.STEPS.map((id, n) => {
    const name = h("span", { class: "step-name" });
    const hint = h("span", { class: "vc-step__hint" });
    const b = h("button", { type: "button", class: "vc-step__button", dataset: { step: String(n) }, on: { click: () => go(n) } },
      h("span", { class: "vc-step__marker", "aria-hidden": "true" }, String(n + 1)),
      h("span", { class: "vc-step__label" }, name, hint));
    const li = h("li", { class: "vc-step", dataset: { step: id } }, b);
    stepsEl.append(li);
    return { li, b, name, hint };
  });

  const decided = () => (isLive() ? session().person.decided : state.person.decided);
  const waits = () => (state.step === 0 && state.reached === 0) || (state.step === 1 && state.reached === 1) || (state.step === 4 && !decided());
  const covered = () => !!document.querySelector("dialog[open]");

  function renderStepBar() {
    stepButtons.forEach(({ li, b, name, hint }, n) => {
      const current = n === state.step;
      li.classList.toggle("vc-step--current", current);
      li.classList.toggle("vc-step--done", n < state.step);
      if (current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.disabled = n > state.reached;
      name.textContent = t(`step.${R.STEPS[n]}`);
      const working = isLive() && session().run?.working;
      const turn = !working && ((n === 0 && state.reached === 0) || (n === 1 && state.reached === 1) || (n === 4 && state.reached >= 4 && !decided()));
      li.dataset.turn = turn ? "yours" : "";
      hint.textContent = turn ? t("step.yourTurn") : "";
    });
    drawMode();
  }

  /** The header's tag: SIMULATION or LIVE, with what each means. */
  function drawMode() {
    const tag = document.getElementById("mode-tag");
    if (!tag) return;
    const live = isLive();
    tag.dataset.mode = live ? "live" : "simulation";
    const word = tag.querySelector("span");
    word.removeAttribute("data-i18n");
    word.textContent = t(live ? "p.mode.live" : "p.mode.sim");
    const tip = document.getElementById("tip-mode");
    if (tip) { tip.removeAttribute("data-i18n"); tip.textContent = t(live ? "p.mode.tip.live" : "p.mode.tip"); }
  }

  // ---- rendering --------------------------------------------------------------------------------------
  const person = () => (isLive() ? session().person : state.person);
  const handlers = {
    go: (n) => go(n),
    start: () => begin(1),
    challenge: () => {
      if (isLive()) { runStep("challenge"); return; }
      state.reached = Math.max(state.reached, 4); go(2);
    },
    adopt: () => {
      if (isLive()) {
        session().person.decided = true;
        markResult();
        if (session().run?.summary) { syncLive(); go(LAST); } else runStep("summarise");
        return;
      }
      state.person.decided = true; state.reached = LAST; go(LAST);
    },
    undo: (id) => {
      const p = person();
      if (p.undone.has(id)) p.undone.delete(id); else p.undone.add(id);
      announce.textContent = t(p.undone.has(id) ? "p.announce.undone" : "p.announce.redone");
      if (isLive()) markResult();
      render();
    },
    choose: (factor, choice) => {
      const p = person();
      p.choices.set(factor, choice);
      if (p.decided) { p.decided = false; state.reached = 4; }
      if (isLive()) { markResult(); syncLive(); }
      render();
    },
    // ---- live ----
    runLive: () => enterLive(),
    backToSimulation: () => leaveLive(),
    input: (field, value) => { setInput(field, value); L.errors = L.errors.filter((e) => e.field !== field); clearFieldError(field); refreshSide(); },
    liveStart: () => {
      L.errors = formProblems(session().inputs);
      if (L.errors.length) {
        render();
        document.getElementById(controlOf(L.errors[0].field))?.focus();
        announce.textContent = t(L.errors[0].key, L.errors[0].vars);
        return;
      }
      dialog.open();
    },
    editFactor: (id) => {
      state.ui.editing = id;
      render();
      if (!id) return;
      // The field takes the focus, and its notice ("Public information only") comes into view with it: in a
      // short list the browser would scroll the field alone to the list's edge and leave the notice below.
      const field = document.getElementById(`edit-${id}-text`);
      field?.focus({ preventScroll: true });
      field?.closest(".vc-field")?.scrollIntoView({ block: "nearest" });
    },
    saveFactor: (id, values) => {
      // Anything shaped like an API key is redacted here too, as the editor's warning says (brief §5.3).
      session().person.edits.set(id, { ...values, text: redactSecrets(values.text) });
      state.ui.editing = null;
      markResult();
      announce.textContent = t("p.announce.edited");
      render();
      stage.querySelector(`[data-id="${id}"] .item-edit`)?.focus();
    },
    removeFactor: (id) => {
      session().person.removed.add(id);
      state.ui.editing = null;
      markResult();
      announce.textContent = t("p.announce.removed");
      render();
      stage.querySelector(".item-putback")?.focus();
    },
    putBackFactor: (id) => {
      session().person.removed.delete(id);
      markResult();
      announce.textContent = t("p.announce.putBack");
      render();
      stage.querySelector(`[data-id="${id}"] summary`)?.focus();
    },
    abort: () => { L.pipeline?.abort(); },
    goOn: () => dialog.open({ continuing: true, preset: session().run?.stopped?.reason === "checks" ? "thorough" : null }),
    clear: () => confirmClear(),
    saveRun: () => {
      const v = liveView();
      downloadText(saveName(v), redactSecrets(`${JSON.stringify(scenarioOf(v), null, 2)}\n`));
      markDownloaded();
      announce.textContent = t("p.announce.saved");
    },
    // ---- the report (brief §9) ----
    savePdf: async () => {
      const el = await reportForDownload();
      if (!el || !window.Vici?.report) return;
      announce.textContent = t("p.announce.print");
      printing = el;
      window.Vici.report.print(el);
    },
    saveHtml: async () => {
      const el = await reportForDownload();
      if (!el || !window.Vici?.report) return;
      const r = run();
      downloadText(reportName(r, { date: today(), lang: reportLang(r, getLang()), ext: "html" }), redactSecrets(window.Vici.report.html(el)), "text/html");
      if (isLive()) markDownloaded();
      announce.textContent = t("p.announce.savedHtml");
    },
    saveJson: () => {
      const r = run();
      const lang = reportLang(r, getLang());
      const file = handoffOf(r, { lang, now: new Date() });
      const problems = handoffProblems(file);
      if (problems.length) {
        // Never a file that breaks the shared shape: the Ideator would refuse it. The problems name fields,
        // never what the person entered.
        announce.textContent = t("summary.json.invalid");
        window.Vici?.toast?.({ title: t("summary.json.invalid"), message: problems.slice(0, 3).join("; "), tone: "danger" });
        return;
      }
      downloadText(reportName(r, { date: today(), lang, ext: "json" }), redactSecrets(`${JSON.stringify(file, null, 2)}\n`));
      if (isLive()) markDownloaded();
      announce.textContent = t("p.announce.savedJson");
    },
    // A cell lists its dimension's factors: the list opens if it was closed and scrolls into view in its
    // panel, so the room sees what the click did; focus stays on the cell for the next one.
    setDim: (d) => {
      state.ui.dim = d;
      render();
      const details = stage.querySelector(".dim-details");
      if (details) details.open = true;
      stage.querySelector(".dim-panel")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      document.querySelector(`.vc-ring__cell[data-dim="${d}"]`)?.focus({ preventScroll: true });
    },
    // A factor shows its options: the body scrolls so its title and every option stand above the bar, the way
    // the room needs to see them to choose; on a screen too short for all of them the title comes first.
    setFactor: (i) => {
      state.ui.factor = i;
      render();
      stage.querySelector(".decide-detail .options")?.scrollIntoView({ block: "nearest" });
      document.getElementById("decide-title")?.scrollIntoView({ block: "nearest" });
    },
    chooseScenario: (id) => chooseScenario(id),
  };

  let lastStep = -1;
  /** The view of the step on screen: the simulation's, or a live run's form, wait or stop. */
  function viewFor(ctx) {
    if (!isLive()) return VIEWS[state.step](ctx);
    const r = ctx.run;
    if (state.step === 0) return liveStartView({ ...ctx, form: { inputs: session().inputs, locked: !!session().run, errors: L.errors } });
    if (r.working && AGENT_STEP[r.working.agent] === state.step) return workView({ ...ctx, live: { note: L.note } });
    if (r.stopped && stopStep(r) === state.step) return stopView(ctx);
    return VIEWS[state.step](ctx);
  }

  function render() {
    if (isLive()) state.reached = liveReached();
    renderStepBar();
    const r = run();
    const ctx = { run: r, step: state.step, reached: state.reached, ui: state.ui, handlers, lang: getLang(), today: today(),
      estimate: isLive() ? null : estimate(), report: { can: hasReport(r), handoff: canHandOff(r) } };
    const view = viewFor(ctx);
    // Keep focus, open items and scroll across a re-render of the same step.
    const active = document.activeElement;
    const focusKey = active && (stage.contains(active) || turnEl.contains(active)) ? keyOf(active) : null;
    const same = lastStep === state.step;
    const scroll = same ? stage.scrollTop : 0;
    const inner = same ? [...stage.querySelectorAll(".decide-list")].map((e) => e.scrollTop) : [];
    const open = same ? new Set([...stage.querySelectorAll("details[open]")].map(detailsKey)) : new Set();
    drawClaim(view, r);
    clear(stage);
    stage.dataset.step = R.STEPS[state.step];
    stage.dataset.layout = view.layout || "split";
    stage.append(...view.exhibits);
    drawTurn(view.turn);
    // Every short form written out where it first appears on the step (Vici's writing guideline).
    // The report is a document of its own, in the run's language, and goes out as PDF and HTML as shown.
    writeOut([document.getElementById("claim"), stage, turnEl], getLang(), { skip: "#report" });
    const reportEl = stage.querySelector("#report");
    if (reportEl) writeOut([reportEl], reportLang(r, getLang()));
    for (const d of stage.querySelectorAll("details")) if (open.has(detailsKey(d))) d.open = true;
    if (same) { stage.scrollTop = scroll; stage.querySelectorAll(".decide-list").forEach((e, i) => { e.scrollTop = inner[i] || 0; }); } else stage.scrollTop = 0;
    if (focusKey) {
      const target = findByKey(focusKey);
      if (target && !target.disabled) target.focus({ preventScroll: true });
    }
    lastStep = state.step;
    renderKpis(r, isLive() ? { live: true } : { estimate: estimate() });
  }

  /**
   * The claim in the screen's head: the title with its figure under the highlighter, and under it the step's
   * sentence with whose company it is and whether it is fictional, or the language a live run's agents write in.
   * Start says once how the two exhibits relate (data-vc-relation).
   */
  function drawClaim(view, r) {
    const c = view.claim;
    clear(titleEl);
    titleEl.removeAttribute("data-i18n");
    titleEl.append(...claimNodes(c.title, c.mark));
    clear(subEl);
    subEl.removeAttribute("data-i18n");
    subEl.append(...[
      state.step > 0 || r.mode === "live" ? h("span", { class: "claim-company" }, r.company.name, ". ") : null,
      c.lead, " ",
      r.mode === "simulation" ? h("span", { class: "vc-tag vc-tag--sm fictional" }, h("span", { class: "vc-icon vc-icon--info", "aria-hidden": "true" }), t("start.fictional")) : null,
      r.mode === "live" && !r.draft ? h("span", { class: "vc-tag vc-tag--sm vc-tag--feature run-lang", title: t(`live.written.${r.lang}`) }, r.lang.toUpperCase()) : null,
      view.claimAi || null].filter(Boolean));
    const rel = document.getElementById("claim-relation");
    if (view.relation) {
      const p = rel || h("p", { class: "claim-relation", id: "claim-relation", "data-vc-relation": "" });
      p.textContent = view.relation;
      if (!rel) subEl.after(p);
    } else rel?.remove();
  }

  /**
   * The decision bar: whose move it is and what pressing the action changes, the one primary action, what
   * else the step offers, and Back. Nothing in it presses itself.
   */
  function drawTurn(turn) {
    clear(turnEl);
    turnEl.dataset.decide = turn.decide ? "true" : "false";
    turnEl.append(...[
      h("p", { class: "vc-turn__text" }, h("strong", { class: "vc-turn__title" }, turn.title), turn.text ? h("span", { id: "turn-ask" }, turn.text) : null),
      turn.action || null,
      ...[].concat(turn.extra || []).filter(Boolean),
      state.step > 0 ? h("button", { type: "button", class: "vc-button vc-button--ghost turn-back", id: "btn-back", on: { click: () => go(state.step - 1) } },
        h("span", { class: "vc-icon vc-icon--chevron-left", "aria-hidden": "true" }), t("p.back")) : null].filter(Boolean));
  }

  const detailsKey = (d) => `${d.closest("[data-id]")?.dataset.id || ""}|${d.className}|${[...d.parentElement.children].indexOf(d)}`;
  const keyOf = (el) => (el.id ? `#${el.id}` : el.name && el.value ? `input|${el.name}|${el.value}` : el.dataset?.dim ? `dim|${el.dataset.dim}` : el.closest("[data-id]") && el.classList.contains("issue-undo") ? `undo|${el.closest("[data-id]").dataset.id}` : null);
  const findByKey = (key) => {
    if (key.startsWith("#")) return document.getElementById(key.slice(1));
    const [kind, a, b] = key.split("|");
    if (kind === "input") return stage.querySelector(`input[name="${a}"][value="${b}"]`);
    if (kind === "dim") return stage.querySelector(`.vc-ring__cell[data-dim="${a}"]`);
    if (kind === "undo") return stage.querySelector(`[data-id="${a}"] .issue-undo`);
    return null;
  };

  // ---- the bar's action draws the eye ------------------------------------------------------------------
  // Where the step waits for a decision, the action carries Vici's vc-attention from the start (the views set
  // it). Where Next is all that is left, it draws the eye after six seconds without a click, a key or a scroll;
  // any of them calms it again. It never presses itself, and nothing else moves.
  const QUIET_MS = 6000;
  let quiet = 0;
  function calm() {
    state.attention = false;
    const cta = document.getElementById("btn-cta");
    if (cta && turnEl.dataset.decide !== "true") cta.classList.remove("vc-attention");
  }
  function armAttention() {
    clearTimeout(quiet);
    calm();
    quiet = setTimeout(() => {
      const cta = document.getElementById("btn-cta");
      if (!cta || cta.disabled || covered()) return;
      state.attention = true;
      cta.classList.add("vc-attention");
    }, QUIET_MS);
  }
  for (const type of ["pointerdown", "keydown", "wheel"]) document.addEventListener(type, () => armAttention(), { capture: true, passive: true });

  // ---- navigation -------------------------------------------------------------------------------------
  /** Shows step n, as the person asked: the bar's action, a step in the band, a key or a clicker. */
  function go(n, { focus = true } = {}) {
    if (isLive()) state.reached = liveReached();
    if (state.reached === 0 && n > 0) { if (!isLive()) begin(n); return; }
    const target = Math.max(0, Math.min(state.reached, n));
    const changed = target !== state.step;
    state.step = target;
    if (changed && target >= 1) state.ui.dim = defaultDim(target);
    syncUrl();
    render();
    announce.textContent = t("p.announce.step", { n: state.step + 1, total: LAST + 1, title: spoken(titleEl) });
    armAttention();
    if (focus) titleEl.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector("dialog[open]")) return;
    const el = e.target;
    if (el && el.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(state.step + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(state.step - 1); }
  });

  /** The address names the scenario and the step of the simulation; nothing of a live run goes into it. */
  function syncUrl() {
    const u = new URL(location.href);
    if (isLive()) {
      u.searchParams.delete("scenario");
      u.searchParams.delete("step");
    } else {
      u.searchParams.set("scenario", state.scenarioId);
      if (state.step > 0) u.searchParams.set("step", String(state.step)); else u.searchParams.delete("step");
    }
    history.replaceState(null, "", u);
  }

  // ---- runs ---------------------------------------------------------------------------------------------
  /** Starts the run: the agents' first step, or straight to a later step with the recommended choices. */
  function begin(toStep = 1) {
    if (isLive()) return;
    state.person = freshState();
    state.reached = toStep >= LAST ? LAST : toStep >= 2 ? 4 : 1;
    if (toStep >= LAST) state.person.decided = true;
    state.ui.factor = 0;
    state.step = Math.max(1, Math.min(toStep, LAST));
    state.ui.dim = defaultDim(state.step);
    syncUrl();
    render();
    announce.textContent = t("p.announce.step", { n: state.step + 1, total: LAST + 1, title: spoken(titleEl) });
    titleEl.focus({ preventScroll: true });
  }

  function chooseScenario(id) {
    if (isLive() || !scenarioById(id) || id === state.scenarioId) return;
    state.scenarioId = id;
    state.person = freshState();
    state.reached = 0;
    state.step = 0;
    state.ui = { dim: "political", factor: 0 };
    syncUrl();
    render();
    announce.textContent = t("p.announce.scenario", { company: scenario().company.name });
    stage.querySelector(`input[name="scenario"][value="${id}"]`)?.focus({ preventScroll: true });
  }

  // ---- live ---------------------------------------------------------------------------------------------
  const dialog = initLiveDialog({ onStart: (choices) => startLive(choices) });

  /** "Run it live": the page in LIVE, Start as the form (or the run this tab already holds). */
  function enterLive() {
    updateSession({ mode: "live" });
    L.errors = [];
    state.reached = liveReached();
    state.step = session().run ? Math.max(1, Math.min(state.reached, LAST)) : 0;
    state.ui = { dim: "political", factor: 0, editing: null };
    syncUrl();
    // Another mode's screen: nothing of the simulation's scroll or open items carries over.
    lastStep = -1;
    render();
    announce.textContent = t("p.announce.live");
    // The form keeps its notice in view: the first field takes focus without scrolling the panel.
    if (state.step === 0) document.getElementById(controlOf("name"))?.focus({ preventScroll: true });
    else titleEl.focus({ preventScroll: true });
  }

  /** Back to the recorded runs; the live run stays in this tab's memory until Clear everything. */
  function leaveLive() {
    if (session().run?.working) L.pipeline?.abort();
    updateSession({ mode: "simulation" });
    state.reached = state.person.decided ? LAST : 0;
    state.step = 0;
    state.ui = { dim: "political", factor: 0 };
    syncUrl();
    lastStep = -1;
    render();
    announce.textContent = t("p.announce.simulation");
    titleEl.focus({ preventScroll: true });
  }

  /** "Clear everything": asked once in place, since it cannot be undone. */
  function confirmClear() {
    const btn = document.getElementById("btn-clear");
    if (btn && btn.dataset.confirm !== "yes") {
      btn.dataset.confirm = "yes";
      btn.lastChild.textContent = t(wouldLose() ? "live.clear.confirmLose" : "live.clear.confirm");
      btn.classList.add("vc-button--danger");
      announce.textContent = t("live.clear.ask");
      return;
    }
    L.pipeline?.abort();
    L.pipeline = null;
    L.errors = [];
    clearEverything();
    updateSession({ mode: "live" });
    state.step = 0;
    state.reached = 0;
    state.ui = { dim: "political", factor: 0, editing: null };
    render();
    announce.textContent = t("p.announce.cleared");
    // An empty form starts from its top, the notice in view.
    stage.scrollTop = 0;
    document.getElementById(controlOf("name"))?.focus({ preventScroll: true });
  }

  /** The dialog's start: a new run from the form, or the run going on after a stop. */
  function startLive(choices) {
    const s = session();
    const setting = settingOf(choices);
    const today = appToday().toISOString().slice(0, 10);
    if (!s.run) {
      updateSession({ run: createLiveRun({ inputs: s.inputs, lang: getLang(), today, setting, research: choices.research, cap: choices.cap }), person: freshPerson() });
    } else {
      s.run.setting = setting;
      s.run.cap = choices.cap;
      if (!s.run.scan) s.run.research = choices.research;
    }
    const r = session().run;
    const action = !r.scan ? "scan" : !r.responses ? "challenge" : "summarise";
    runStep(action);
  }

  /** Runs one action of the pipeline: the page follows the agents, and settles when they stop. */
  async function runStep(action) {
    const s = session();
    if (!s.run || s.run.working) return;
    L.note = "";
    L.follow = true;
    s.run.stopped = null;
    const pipeline = createPipeline({ run: s.run, view: liveView, key: getKey(), hooks: { onEvent } });
    L.pipeline = pipeline;
    startTimer();
    await pipeline[action]();
    stopTimer();
    L.pipeline = null;
    const r = session().run;
    updateSession({ last: { eur: r.spend.eur, ms: r.ms, preset: r.setting.preset, research: r.research } });
    if (r.scan) markResult();
    if (!r.stopped) {
      // After the challenge the run opens at Challenge, so the person reads the corrections, each with its
      // Undo, before Assess and the decision (brief §6.2); the step's button leads on, as in the simulation.
      const target = action === "scan" ? 1 : action === "challenge" ? 2 : LAST;
      state.reached = liveReached();
      go(target);
    } else {
      state.reached = liveReached();
      go(stopStep(r));
    }
  }

  /** What the pipeline reports: the page moves to the step an agent works on, and shows retries and repairs. */
  function onEvent(e) {
    if (e.type === "working" && e.agent) {
      L.note = "";
      state.reached = liveReached();
      const step = AGENT_STEP[e.agent];
      if (L.follow) { state.step = step; render(); announce.textContent = t(`work.${e.agent}`); } else render();
    } else if (e.type === "step") {
      state.reached = liveReached();
      render();
    } else if (e.type === "retry") {
      L.note = t("work.retry", { s: Math.round(e.waitMs / 1000), n: e.attempt });
      drawNote();
    } else if (e.type === "repair") {
      L.note = t("work.repair", { agent: t(`agent.${e.agent}`) });
      drawNote();
    } else if (e.type === "tokens") {
      L.note = t("work.tokens");
      drawNote();
    } else if (e.type === "cost") {
      renderKpis(run(), { live: true });
      refreshWork();
    } else if (e.type === "request") {
      // The request count moves as each request goes out, not only on the next tick of the clock.
      refreshWork();
    }
  }

  function drawNote() {
    const n = document.getElementById("work-note");
    if (n) n.textContent = L.note;
  }

  /** The time so far and the spend, every second while an agent works, without rebuilding the step. */
  function refreshWork() {
    const old = stage.querySelector(".work-figures");
    const r = session().run;
    if (old && r?.working) old.replaceWith(workFigures(r));
  }
  function startTimer() { stopTimer(); L.timer = setInterval(refreshWork, 1000); }
  function stopTimer() { clearInterval(L.timer); L.timer = 0; }

  /** What a screen reader hears of an element: its words without the long forms the glossary added. */
  function spoken(el) {
    const copy = el.cloneNode(true);
    copy.querySelectorAll(".sf-long").forEach((s) => s.remove());
    return copy.textContent.replace(/\s+/g, " ").trim();
  }

  /** The ring beside the live form, redrawn as the person types, without touching the form. */
  function refreshSide() {
    if (!isLive() || state.step !== 0) return;
    const aside = stage.querySelector(".ex-ring .exhibit-body");
    const view = viewFor({ run: run(), step: 0, reached: state.reached, ui: state.ui, handlers, lang: getLang(), today: today() });
    const ringNow = view.exhibits.find((e) => e.classList.contains("ex-ring"))?.querySelector(".exhibit-body");
    if (aside && ringNow) { clear(aside); aside.append(...ringNow.childNodes); }
    // The claim and the ring's caption name the company as it is typed.
    drawClaim(view, run());
    const capNow = view.exhibits.find((e) => e.classList.contains("ex-ring"))?.querySelector("figcaption");
    const cap = stage.querySelector(".ex-ring figcaption");
    if (cap && capNow) cap.replaceWith(capNow);
    writeOut([document.getElementById("claim"), stage.querySelector(".ex-ring")], getLang());
    // Each heading says what fills it: the person's lines, or the Scanner.
    for (const d of DIMENSIONS) {
      const help = document.getElementById(`${controlOf(`lines.${d}`)}-help`);
      if (help) help.textContent = session().inputs.factors.some((f) => f.dimension === d) ? t(`dim.${d}.q`) : t("live.dim.empty");
    }
    const turnText = document.getElementById("turn-ask");
    const count = session().inputs.factors.length;
    if (turnText && !session().run) turnText.textContent = count ? t(`live.turn.${count === 1 ? "one" : "other"}`, { n: count }) : t("live.turn.none");
  }

  /** A field the person corrects loses its error at once. */
  function clearFieldError(field) {
    const el = document.getElementById(controlOf(field));
    if (!el || el.getAttribute("aria-invalid") !== "true") return;
    el.removeAttribute("aria-invalid");
    const err = document.getElementById(`${controlOf(field)}-error`);
    if (err) { err.hidden = true; err.textContent = ""; }
    el.setAttribute("aria-describedby", (el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== `${controlOf(field)}-error`).join(" "));
  }

  /** A decision changed after the summary: the Writer's text stays, the figures follow. */
  function syncLive() { state.reached = liveReached(); }

  onLang(() => { render(); fillGuides(); dialog.redraw(); });

  // ---- start --------------------------------------------------------------------------------------------
  fillGuides();
  const asked = Number(params.get("step"));
  if (Number.isInteger(asked) && asked >= 1 && asked <= LAST) begin(asked);
  else { syncUrl(); render(); }
  armAttention();

  return { state, go, begin };
}
