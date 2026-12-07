// Summary: the report of the run, page by page (js/report.js), with the downloads in the last "Your turn" bar
// (brief §9): Save as PDF opens the print dialog on the report alone, the HTML file is the same report as one
// file of its own, and the handoff file is the JSON the Prototype Ideator reads. A link opens the Ideator.
// After a live run, "Save run as simulation" stays under the downloads.

import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { claim, exhibit, yourTurn, icon, downloads, aiMark } from "./common.js";
import { ring } from "../hexagon.js";
import { renderFacts } from "../facts.js";
import * as R from "../run.js";
import { reportDocument, reportLang } from "../report.js";

export function summaryView(ctx) {
  const { run, handlers } = ctx;
  const lang = reportLang(run, ctx.lang);
  const values = R.runFacts(run, lang);
  const live = run.mode === "live";
  const headline = run.summary ? renderFacts(run.summary.headline, values).replace(/\{\{fact:[^}]+\}\}/g, t("fig.none")) : t("summary.title.none");
  const report = reportDocument(run, { lang, today: ctx.today, estimate: ctx.estimate, id: "report", level: 2 });
  const { pdf, files } = downloads(handlers);
  const turn = yourTurn(h("span", { id: "pdf-hint" }, t(live ? "summary.turn.live" : "summary.turn")), pdf, [
    files,
    live ? h("p", { class: "live-save" },
      h("button", { type: "button", class: "vc-button vc-button--ghost", id: "btn-save-run", "aria-describedby": "save-run-note", on: { click: handlers.saveRun } }, icon("download"), t("summary.save")),
      h("span", { class: "vc-help", id: "save-run-note" }, t("summary.save.note"))) : null,
  ]);
  // The claim is the Writer's headline, its figures from the engine: the first of them takes the highlighter.
  // A figure counts only as a whole token, so "2" never marks the 2 of "2027"; the longest wins a tie.
  const at = (v) => { const m = new RegExp(`(^|[^\\d.,])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\d|[.,]\\d)`).exec(headline); return m ? m.index + m[1].length : -1; };
  const figure = Object.values(values).map(String).filter((v) => v && /\d/.test(v) && at(v) >= 0)
    .sort((a, b) => at(a) - at(b) || b.length - a.length)[0] || null;
  return {
    claim: claim(headline, t("summary.lead"), figure),
    relation: t("panel.relation"),
    claimAi: run.summary ? aiMark(t("summary.ai")) : null,
    exhibits: [
      exhibit({ step: 6, n: 1, panel: t("panel.story"), caption: t("ex.report"), source: t(live ? "src.report.live" : "src.report"), cls: "ex-story ex-report",
        body: h("div", { class: "summary report-panel" }, report) }),
      exhibit({ step: 6, n: 2, panel: t("panel.ring"), caption: t("ex.ring", { company: run.company.name }), source: t("src.ring.after"), cls: "ex-ring",
        body: ring(run, 5, { selected: ctx.ui.dim, onSelect: null }) }),
    ],
    turn,
  };
}
