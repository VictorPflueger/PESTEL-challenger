/**
 * Every short form and unfamiliar name the screens show, with its long form in both languages and a source,
 * as Vici's writing guideline asks of a prototype (guidelines/writing.html#short-forms). writeOut() writes
 * each one out where it first appears on a step, after every render (js/presenter.js); tests/exhibit.mjs
 * hands the list to Vici's shortFormProblems on every step of every scenario.
 * Each entry: the term, other forms the screens write (a plural), the long form in English and German, and
 * where the long form comes from.
 */
export const GLOSSARY = Object.freeze([
  { term: "PESTEL", forms: [], en: "political, economic, social, technological, environmental and legal", de: "politisch, ökonomisch, gesellschaftlich, technologisch, ökologisch und rechtlich", source: "F. J. Aguilar, Scanning the Business Environment (1967); the six headings as this tool names them" },
  { term: "KPI", forms: ["KPIs"], en: "key performance indicator", de: "Key Performance Indicator, eine Kennzahl", source: "data/kpis.js, the sector KPI library" },
  { term: "API", forms: [], en: "application programming interface", de: "eine Programmierschnittstelle", source: "docs.anthropic.com, the Claude API" },
  { term: "PDF", forms: [], en: "portable document format", de: "Portable Document Format", source: "ISO 32000-2" },
  { term: "HTML", forms: [], en: "a web page", de: "eine Webseite", source: "html.spec.whatwg.org" },
  { term: "JSON", forms: [], en: "JavaScript Object Notation, a file of data", de: "JavaScript Object Notation, eine Datei mit Daten", source: "RFC 8259" },
  { term: "CO2", forms: ["CO₂"], en: "carbon dioxide", de: "das Gas Kohlendioxid", source: "IUPAC" },
  { term: "CO2e", forms: [], en: "carbon dioxide equivalent", de: "in Kohlendioxid umgerechnet", source: "IPCC AR6 glossary" },
  { term: "BDH", forms: [], en: "Federation of the German Heating Industry", de: "Bundesverband der Deutschen Heizungsindustrie", source: "bdh-industrie.de" },
  { term: "BMWE", forms: [], en: "Federal Ministry for Economic Affairs and Energy", de: "Bundesministerium für Wirtschaft und Energie", source: "bundeswirtschaftsministerium.de" },
  { term: "EMSA", forms: [], en: "European Maritime Safety Agency", de: "Europäische Agentur für die Sicherheit des Seeverkehrs", source: "emsa.europa.eu" },
  { term: "FIT", forms: [], en: "Future International Trade", de: "Future International Trade", source: "fit-alliance.org" },
  { term: "FuelEU", forms: [], en: "the EU rule on cleaner fuel for ships", de: "die EU‑Regel für sauberere Schiffskraftstoffe", source: "Regulation (EU) 2023/1805, eur-lex.europa.eu" },
  { term: "GTAI", forms: [], en: "Germany Trade & Invest, the federal foreign trade agency", de: "Germany Trade & Invest, die Außenwirtschaftsagentur des Bundes", source: "gtai.de" },
  { term: "IMO", forms: [], en: "International Maritime Organization", de: "Internationale Seeschifffahrtsorganisation", source: "imo.org" },
  { term: "LNG", forms: [], en: "liquefied natural gas", de: "verflüssigtes Erdgas", source: "IEA glossary" },
  { term: "TTF", forms: [], en: "Title Transfer Facility, the Dutch gas trading point", de: "Title Transfer Facility, der niederländische Handelspunkt für Gas", source: "gasunie.nl" },
  { term: "VDMA", forms: [], en: "German Engineering Federation", de: "Verband Deutscher Maschinen- und Anlagenbau", source: "vdma.org" },
  { term: "VKU", forms: [], en: "Association of Local Public Utilities", de: "Verband kommunaler Unternehmen", source: "vku.de" },
  { term: "CRA", forms: [], en: "Cyber Resilience Act, the EU rule on secure connected products", de: "Cyber Resilience Act, die EU‑Verordnung für sichere vernetzte Produkte", source: "Regulation (EU) 2024/2847, eur-lex.europa.eu" },
  { term: "EBIT", forms: [], en: "earnings before interest and taxes", de: "Ergebnis vor Zinsen und Steuern", source: "IFRS Foundation glossary" },
  { term: "EN", forms: [], en: "European Standard", de: "Europäische Norm", source: "cencenelec.eu" },
  { term: "ISO", forms: [], en: "International Organization for Standardization", de: "Internationale Organisation für Normung", source: "iso.org" },
  { term: "ENISA", forms: [], en: "European Union Agency for Cybersecurity", de: "Agentur der Europäischen Union für Cybersicherheit", source: "enisa.europa.eu" },
  { term: "TEU", forms: [], en: "twenty-foot equivalent unit, one standard container", de: "Twenty-foot Equivalent Unit, ein Standardcontainer", source: "UNCTAD Review of Maritime Transport" },
  { term: "EUR-Lex", forms: [], en: "the EU's database of its law", de: "die Rechtsdatenbank der EU", source: "eur-lex.europa.eu" },
  { term: "CountEmissionsEU", forms: [], en: "the EU's proposed rule on counting transport emissions", de: "der EU‑Vorschlag zur Berechnung von Verkehrsemissionen", source: "COM(2023) 441, eur-lex.europa.eu" },
]);

// A word as Vici's shortFormProblems reads one (scripts/lib/shortforms.mjs), and how many capitals it has.
const TOKEN = /(?<![\p{L}\p{N}])[\p{L}\p{N}][\p{L}\p{N}.&-]*[\p{L}\p{N}](?![\p{L}\p{N}])/gu;
const caps = (w) => (w.match(/[A-ZÄÖÜ]/g) || []).length;
const BY_FORM = new Map(GLOSSARY.flatMap((e) => [e.term, ...e.forms].map((f) => [f, e])));

/**
 * The glossary entry a word stands for, and the short form in it: the word itself, or in a German compound
 * such as "IMO-Entscheidung" the part that is a short form.
 */
export function entryFor(word) {
  const w = word.replace(/[.-]+$/, "");
  if (BY_FORM.has(w)) return { entry: BY_FORM.get(w), form: w, compound: false };
  if (!w.includes("-")) return null;
  const part = w.split("-").find((p) => caps(p) >= 2 && BY_FORM.has(p));
  return part ? { entry: BY_FORM.get(part), form: part, compound: true } : null;
}

/** Written out as Vici's check reads it: a long form of two words or more in brackets right after the short form,
 *  or before it with the short form in brackets. */
const writtenOut = (before, after) => {
  const right = /^[\p{L}\p{N}-]*\s?\(([^()]{3,})\)/u.exec(after);
  return (!!right && right[1].trim().split(/\s+/).length >= 2) || (/(\p{L}[\p{L}\p{N}-]*\s+){1,}\p{L}[\p{L}\p{N}-]*\s?\($/u.test(before) && /^\)/.test(after));
};

// What Vici's check leaves out, and the long forms this function wrote.
const SKIP = "script, style, code, pre, svg, q, blockquote, cite, [data-vc-verbatim], .sf-long, .run-lang";

/**
 * Writes each short form of the glossary out where it first appears in the given parts of a step, in reading
 * order: "IMO (International Maritime Organization)", or after a compound "IMO-Entscheidung (IMO:
 * Internationale Seeschifffahrtsorganisation)". One written out already, "key performance indicators (KPIs)"
 * or "KPI (…)", counts as its first appearance. Each long form goes in a span of its own (.sf-long), so a
 * second call on the same parts finds it there and adds nothing.
 */
export function writeOut(parts, lang, { skip = null } = {}) {
  const skipping = skip ? `${SKIP}, ${skip}` : SKIP;
  const seen = new Set();
  const queue = [];
  for (const root of parts.filter(Boolean)) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest(skipping) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) queue.push(n);
  }
  for (let i = 0; i < queue.length; i += 1) {
    const node = queue[i];
    const text = node.textContent;
    for (const m of text.matchAll(TOKEN)) {
      const hit = entryFor(m[0]);
      if (!hit || seen.has(hit.entry.term)) continue;
      const end = m.index + m[0].replace(/[.-]+$/, "").length;
      const after = text.slice(end);
      // The tool's own name is a proper name: "PESTEL Challenger" stays whole.
      if (/^\s+Challenger\b/.test(after)) continue;
      seen.add(hit.entry.term);
      const before = text.slice(0, m.index);
      // Written out already: brackets right after it (here, or the span this function added before), or the
      // long form before it with the short one in brackets.
      if (writtenOut(before, after) || (!after && node.nextSibling?.classList?.contains("sf-long"))) continue;
      const span = document.createElement("span");
      span.className = "sf-long";
      span.textContent = ` (${hit.compound ? `${hit.form}: ` : ""}${hit.entry[lang === "de" ? "de" : "en"]})`;
      const rest = node.splitText(end);
      node.parentNode.insertBefore(span, rest);
      queue.splice(i + 1, 0, rest); // the words after it are read next
      break;
    }
  }
}
