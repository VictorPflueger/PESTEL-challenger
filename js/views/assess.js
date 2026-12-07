// Assess: one picture of what could hurt most and when (PLAN section 8). The risk matrix numbers every
// threat by what it puts at stake, its horizon in its label; the horizon strip under it shows when each
// arrives. Both offer their numbers one click away. Readiness stays on its tile.

import { h } from "../dom.js";
import { t } from "../i18n/index.js";
import { claim, exhibit, cta, storyFoot } from "./common.js";
import { riskMatrix, horizonStrip, numberedThreats } from "../matrix.js";
import * as R from "../run.js";
import { money } from "../format.js";

/**
 * The three threats that put most at stake, as Vici's bars: each by its number on the matrix, its text and its
 * euros a year; the largest is the exhibit's point. The room reads at once what "1" is, without a table.
 */
function topThree(list, lang) {
  const top = list.filter((x) => x.fig.expected !== null).slice(0, 3);
  if (!top.length) return null;
  const max = Math.max(...top.map((x) => x.fig.expected), 1);
  const words = top.map((x) => `${x.n}. ${x.f.text}: ${t("assess.top.money", { money: money(x.fig.expected, lang) })}`).join("; ");
  return h("div", { class: "vc-bars top-three", role: "img", "aria-label": `${t("assess.top")}: ${words}` },
    top.map((x, i) => h("div", { class: ["vc-bars__row", i === 0 ? "is-point" : null] },
      h("span", { class: "vc-bars__label" }, h("span", { class: "top-n" }, `${x.n}`), " ", x.f.text),
      h("span", { class: "vc-bars__track" }, h("span", { class: "vc-bars__bar", style: { "--value": String(Math.round((1000 * x.fig.expected) / max) / 10) } })),
      h("span", { class: "vc-bars__value" }, money(x.fig.expected, lang)))));
}

export function assessView(ctx) {
  const { run, handlers } = ctx;
  const lang = ctx.lang;
  const r = R.figures(run, { decided: false }).before;
  const list = numberedThreats(run);
  const top = list[0];
  const figure = money(r.atStake, lang);
  const title = r.monetised < r.threats
    ? t("assess.title.part", { money: figure, n: r.monetised, total: r.threats })
    : t("assess.title", { money: figure });
  const lead = top ? t("assess.lead") : t("assess.lead.none");
  const three = topThree(list, lang);
  return {
    claim: claim(title, lead, figure),
    exhibits: [
      exhibit({ step: 4, n: 1, caption: t("ex.matrix"), source: t("src.assess"), cls: "ex-matrix", body: riskMatrix(run) }),
      exhibit({ step: 4, n: 2, caption: t("ex.horizon"), source: t("src.horizon"), cls: "ex-horizon", body: horizonStrip(run) }),
      three ? exhibit({ step: 4, n: 3, caption: t("assess.top"), source: t("src.top"), cls: "ex-top", body: three }) : null,
    ].filter(Boolean),
    turn: storyFoot(cta(t("next.respond"), () => handlers.go(4))),
    layout: "assess",
  };
}
