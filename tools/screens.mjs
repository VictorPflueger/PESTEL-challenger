// The screenshots for the pull request: every step of the default scenario (Auental Energie, English) at
// 1920 × 1080, 1280 × 720 and 375 px wide (the phone's whole page), in the light and the dark theme, into
// history/screens-2.0/. 1280 and 375 are taken at twice the pixels, as a person sees them on a sharp
// screen; 1920 at its own size, which is sharp already. With --check it only confirms all 36 are there, as
// JPEG files of the right size.
// Usage: node tools/screens.mjs           (take them)
//        node tools/screens.mjs --check   (SCREENS PRESENT)
import { mkdirSync, readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "history", "screens-2.0");
const STEPS = ["start", "scan", "challenge", "assess", "respond", "summary"];
const SIZES = [{ w: 1920, h: 1080, scale: 1, full: false }, { w: 1280, h: 720, scale: 2, full: false }, { w: 375, h: 812, scale: 2, full: false }];
const THEMES = ["light", "dark"];
const name = (s, theme, i) => `${s.w}-${theme}-${i + 1}-${STEPS[i]}.jpg`;

/** Width and height of a JPEG from its start-of-frame marker. */
function jpegSize(buf) {
  for (let i = 2; i < buf.length - 9;) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}

if (process.argv.includes("--check")) {
  const problems = [];
  let n = 0;
  for (const s of SIZES) for (const theme of THEMES) STEPS.forEach((_, i) => {
    const f = path.join(OUT, name(s, theme, i));
    n += 1;
    if (!existsSync(f)) { problems.push(`${name(s, theme, i)} is missing`); return; }
    const size = jpegSize(readFileSync(f));
    if (!size || size.w !== s.w * s.scale || (!s.full && size.h !== s.h * s.scale) || (s.full && size.h < s.h * s.scale)) problems.push(`${name(s, theme, i)} is ${size ? `${size.w} × ${size.h}` : "not a JPEG"}`);
  });
  const extra = existsSync(OUT) ? readdirSync(OUT).filter((f) => !SIZES.some((s) => THEMES.some((t) => STEPS.some((_, i) => name(s, t, i) === f)))) : [];
  for (const p of problems) console.log(`FAIL  ${p}`);
  if (extra.length) console.log(`FAIL  not one of the set: ${extra.join(", ")}`);
  if (problems.length || extra.length) process.exit(1);
  console.log(`PASS  ${n} screenshots: 6 steps × 1920, 1280 and 375 px × light and dark`);
  console.log("SCREENS PRESENT");
  process.exit(0);
}

const { launchBrowser, serveStatic } = await import(path.join(ROOT, "tests", "lib", "harness.mjs"));
mkdirSync(OUT, { recursive: true });
const server = await serveStatic(ROOT);
const browser = await launchBrowser();
for (const s of SIZES) for (const theme of THEMES) {
  const context = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.scale, colorScheme: theme, reducedMotion: "reduce" });
  await context.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked */ } }, theme);
  const page = await context.newPage();
  for (let i = 0; i < STEPS.length; i += 1) {
    await page.goto(`${server.base}?guide=0&lang=en&scenario=s3&step=${i}`);
    await page.waitForSelector(`#stage[data-step="${STEPS[i]}"]`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, name(s, theme, i)), type: "jpeg", quality: 82, fullPage: s.full });
  }
  await context.close();
}
await browser.close();
await server.close();
console.log(`36 screenshots in ${path.relative(ROOT, OUT)}`);
