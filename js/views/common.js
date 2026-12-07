// What every step shares: its claim with its figure, its numbered exhibits with their sources, and the
// decision bar with the step's one primary action. Nothing moves on by itself: js/presenter.js adds
// vc-attention to the action after a few quiet seconds, and only a click, a key or a clicker moves on.
// Adapted from the Data Quality Agent 2.2.0 (831f050) js/steps_view.js.

import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { IDEATOR_URL } from "../config.js";

export const icon = (name) => h("span", { class: `vc-icon vc-icon--${name}`, "aria-hidden": "true" });

/** Lilac marks what the AI wrote (standing requirement 11): a small tag, with what it marks as its title. */
export const aiMark = (why) => h("span", { class: "vc-tag vc-tag--sm vc-tag--feature ai-mark", title: why }, icon("sparkle"), t("item.ai"));

/** A link to a source, opened in a new tab: a 40 px target, since a presenter clicks it on a projector. */
export const sourceLink = (url, text) => h("a", { class: "src-link", href: url, target: "_blank", rel: "noopener" }, text);

/**
 * The step's claim: one sentence that says what the screen shows, its figure under Vici's highlighter, and
 * under it one sentence on what the step shows. mark is the part of the title that carries the figure; the
 * presenter writes the claim into the screen's head (js/presenter.js drawClaim).
 */
export function claim(title, lead, mark = null) {
  return { title, lead, mark };
}

/**
 * The claim as markup: the title with its figure in a <mark>. Where the mark is not in the title (a headline
 * the Writer wrote), the whole title stands without one.
 */
export function claimNodes(title, mark) {
  const at = mark ? title.indexOf(mark) : -1;
  if (at < 0) return [title];
  return [title.slice(0, at), h("mark", {}, mark), title.slice(at + mark.length)].filter((x) => x !== "");
}

/**
 * A numbered exhibit (Vici's vc-exhibit): its number and caption over the ink rule, what it shows, and the
 * source line under it. step is the step's number as the band shows it (1 to 6), n the exhibit's number on
 * the step. panel: the label of a panel where the step pairs two (data-vc-panel, vc-panel-label).
 */
export function exhibit({ step, n, caption, source, body, panel = null, cls = null, id = null }) {
  return h("figure", { class: ["vc-exhibit", "exhibit", cls], id, "data-vc-panel": panel ? "" : null },
    panel ? h("p", { class: "vc-panel-label" }, panel) : null,
    h("figcaption", {}, h("span", { class: "vc-exhibit__no" }, t("ex.no", { n: `${step}.${n}` })), caption),
    h("div", { class: "exhibit-body" }, body),
    h("p", { class: "vc-exhibit__source" }, source));
}

/** The step's one primary action, named for where it leads. It carries vc-attention where the person must act. */
export function cta(label, onClick, { attention = false, id = "btn-cta", disabled = false } = {}) {
  return h("button", { type: "button", class: ["vc-button", "cta", attention ? "vc-attention" : ""], id, disabled, on: { click: onClick } }, label, icon("chevron-right"));
}

/**
 * The decision bar's words and actions (Vici's vc-turn): "Your turn" where the person decides, "Your move"
 * where the story goes on only when they press the action. js/presenter.js puts them in the bar with Back.
 */
export function yourTurn(text, action, extra = null) {
  return { title: t("turn.title"), text, action, extra, decide: true };
}

/** The bar where the person need not decide: the story goes on only when they press the action. */
export function storyFoot(action, text = null) {
  return { title: t("foot.yourMove"), text, action, extra: null, decide: false };
}

/**
 * The AI notice in Vici's lilac tag, in the fixed words (standing requirement 11): beside every control
 * that starts a live run or sends the next request of one.
 */
export function aiTag() {
  return h("span", { class: "vc-tag vc-tag--feature ai-notice" }, icon("sparkle"), t("ai.notice"));
}

/** A live control with the AI notice beside it, the notice first so the eye meets it before the button. */
export function withNotice(button) {
  return h("div", { class: "with-notice" }, aiTag(), button);
}

/**
 * The report's downloads (brief §9): Save as PDF, which opens the print dialog on the report alone, then the
 * HTML file and the handoff file for the Prototype Ideator, and the link to the Ideator. handoff: false before
 * the Analyst has priced the forces, since the file carries figures. primary: Save as PDF is the step's one
 * primary action (the Summary's last bar); otherwise it is a secondary button (a stopped run).
 */
export function downloads(handlers, { handoff = true, primary = true } = {}) {
  const pdf = h("button", { type: "button", class: ["vc-button", primary ? "cta" : "vc-button--secondary"], id: primary ? "btn-cta" : "btn-save-pdf", "aria-describedby": "pdf-hint", on: { click: handlers.savePdf } }, icon("download"), t("summary.pdf"));
  // In the last bar the bar's sentence carries the hint (id pdf-hint); elsewhere it stands under the button.
  const files = h("div", { class: "report-files" },
    primary ? null : h("p", { class: "vc-help report-pdf-hint", id: "pdf-hint" }, t("summary.pdf.hint")),
    h("p", { class: "report-file-actions" },
      h("button", { type: "button", class: "vc-button vc-button--secondary", id: "btn-save-html", on: { click: handlers.saveHtml } }, icon("download"), t("summary.html")),
      handoff ? h("button", { type: "button", class: "vc-button vc-button--secondary", id: "btn-save-json", on: { click: handlers.saveJson } }, icon("download"), t("summary.json")) : null,
      // The Ideator reads the handoff file the person drops into it: the link says so to a screen reader, and the
      // report's last page says so in print.
      handoff ? h("a", { class: "vc-button vc-button--ghost report-ideator", id: "link-ideator", href: IDEATOR_URL, target: "_blank", rel: "noopener", "aria-describedby": "ideator-hint" }, t("summary.ideator"), icon("external")) : null,
      handoff ? h("span", { class: "vc-visually-hidden", id: "ideator-hint" }, t("summary.ideator.hint")) : null));
  return { pdf, files };
}
