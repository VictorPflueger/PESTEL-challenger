// Runs Vici's own page check (the vici skill's check-page.mjs, from the pinned ViciDesign clone) on every HTML
// file of the tool, the way Vici's brief asks before a prototype is shared: no 1.x name, no name Vici 2.0
// lacks, the guide, byline, writing, AI notice, exhibits, counts, short forms, panels, nothing that moves on
// by itself, storage only in js/lang.js, the security policy and the live-run dialog.
// It first makes sure the clone is the pinned commit vici/README.md names, so the page is held to the rules
// of the release it carries.
// Usage: node tools/check-pages.mjs   (ViciDesign in VICI_DIR or ../ViciDesign)
import { execFileSync, spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VICI = process.env.VICI_DIR || path.resolve(ROOT, "..", "ViciDesign");
const fail = (why) => { console.log(`FAIL  ${why}`); process.exit(1); };

const pin = (readFileSync(path.join(ROOT, "vici", "README.md"), "utf8").match(/\b[0-9a-f]{40}\b/) || [])[0];
if (!pin) fail("vici/README.md names no commit");
let head = "";
try { head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: VICI, encoding: "utf8" }).trim(); } catch { fail(`no ViciDesign clone at ${VICI}`); }
if (head !== pin) fail(`the ViciDesign clone is at ${head.slice(0, 7)}, not the pinned ${pin.slice(0, 7)}`);
console.log(`ViciDesign at the pinned ${pin.slice(0, 7)}`);

const SKIP = new Set(["vici", "node_modules", ".git", "tests", "tools", "history"]);
const pages = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name)); }
    else if (/\.html?$/.test(e.name)) pages.push(path.relative(ROOT, path.join(dir, e.name)));
  }
})(ROOT);
if (!pages.length) fail("no HTML file found");

const script = path.join(VICI, "integrations", "claude", "skills", "vici", "scripts", "check-page.mjs");
let bad = 0;
for (const page of pages) {
  const r = spawnSync(process.execPath, [script, page, "--vici", VICI, "--storage-allow", "js/lang.js"], { cwd: ROOT, encoding: "utf8" });
  const out = `${r.stdout}${r.stderr}`;
  const ok = r.status === 0 && /^PAGE OK$/m.test(out);
  console.log(`${ok ? "PASS" : "FAIL"}  ${page}`);
  if (!ok) { bad += 1; console.log(out.split("\n").filter((l) => /✗|^\s{4}/.test(l)).join("\n")); }
}
if (bad) fail(`${bad} of ${pages.length} page(s) fail Vici's check`);
console.log(`\n${pages.length} page(s) pass Vici's check.\nALL PAGES OK`);
