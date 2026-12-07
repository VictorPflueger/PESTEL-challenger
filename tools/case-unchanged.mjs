// The case stays the same in 2.0.0: every file that holds the case, the engine or the live run equals the
// 1.0.1 release byte for byte. That is the scenarios and their sources, the sector KPI library, the schemas
// (the handoff format shared with the other challengers and the Prototype Ideator), the engine and the run
// model, the agents' prompts, the pipeline and its checks, the estimate, the handoff writer, the files shared
// byte for byte with the other challengers (memory: method handoff), and the engine's golden cases and test
// fixtures. Only the page around them changed. A file planted with one changed byte proves the comparison.
// Usage: node tools/case-unchanged.mjs   (needs the repository's history back to the 1.0.1 release)
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RELEASE = "eeb850d509e314c567f0b837b7c04335e1c9df0f"; // Merge pull request #6, release-1.0.1
const CASE = ["data", "schemas", "js/agents", "js/engine.js", "js/run.js", "js/simulation.js", "js/risk.js", "js/anthropic.js", "js/sse.js",
  "js/cost.js", "js/keystore.js", "js/prompts.js", "js/pipeline.js", "js/guards.js", "js/facts.js", "js/estimate.js", "js/handoff.js",
  "js/scenario_check.js", "js/schemas.js", "tests/lib/pdf-text.mjs", "tests/engine.mjs", "tests/fixtures"];
const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "buffer", maxBuffer: 64 * 1024 * 1024 });
const fail = (why) => { console.log(`FAIL  ${why}`); process.exit(1); };

try { git("cat-file", "-e", `${RELEASE}^{commit}`); } catch { fail(`the 1.0.1 release ${RELEASE.slice(0, 7)} is not in this clone's history (fetch it, or clone without --depth)`); }
const files = git("ls-tree", "-r", "--name-only", RELEASE, "--", ...CASE).toString().split("\n").filter(Boolean);
const now = execFileSync("git", ["ls-files", "--", ...CASE], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
const same = (a, b) => Buffer.compare(a, b) === 0;

// The control: one changed byte is caught.
const first = git("show", `${RELEASE}:${files[0]}`);
const planted = Buffer.from(first); planted[0] ^= 1;
if (same(first, planted)) fail("control: a changed byte went unnoticed");
console.log(`PASS  control: one changed byte in ${files[0]} is caught`);

const differ = files.filter((f) => !existsSync(path.join(ROOT, f)) || !same(git("show", `${RELEASE}:${f}`), readFileSync(path.join(ROOT, f))));
const added = now.filter((f) => !files.includes(f));
console.log(`${differ.length ? "FAIL" : "PASS"}  ${files.length} case files equal the 1.0.1 release byte for byte${differ.length ? `; differ: ${differ.join(", ")}` : ""}`);
console.log(`${added.length ? "FAIL" : "PASS"}  no case file was added${added.length ? `: ${added.join(", ")}` : ""}`);
if (differ.length || added.length) process.exit(1);
console.log("\nCASE UNCHANGED");
