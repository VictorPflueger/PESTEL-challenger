# Gates: PESTEL Challenger 2.0.0, rebuilt on Vici 2.0

OWNS: **

Scope: the PESTEL Challenger becomes a Vici 2.0 exhibit (pinned ViciDesign bc5a0e6), keeps its case, its live run, its report and its handoff to the Prototype Ideator in English and German, and is merged and live as version 2.0.0.

Run from the repository's root with ViciDesign at bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235 in ../ViciDesign, the Prototype Ideator in ../PrototypeIdeator and Playwright reachable (NODE_PATH or a global install).

- [ ] G1: vici/ holds Vici 2.0's dist/ and assets/ byte for byte from the pinned commit, and the tests workflow checks out the same commit
  CHECK: node tests/vici-files.mjs --require-vici
  EXPECT: VICI FILES OK
  EVIDENCE: pending

- [ ] G2: Vici's page check passes on every HTML file: no 1.x name, no name 2.0 lacks, guide, byline, writing, AI notice, exhibits, counts, short forms, panels, nothing moves on by itself, storage only in js/lang.js, security policy, live-run dialog
  CHECK: node tools/check-pages.mjs
  EXPECT: ALL PAGES OK
  EVIDENCE: pending

- [ ] G3: the guide's browser test in Vici ends on GUIDE BEHAVIOUR OK for the page
  CHECK: node tools/guide-render.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: pending

- [ ] G4: the screen is an exhibit on every step, in both languages and both themes at 1280 × 720: band with SIMULATION or LIVE, stepper with the current step, h1 claim with a marked figure, two to four key figures at the top right, numbered exhibits each with a source line and at most one point, the decision bar wherever the person decides, the byline in the screen's foot
  CHECK: node tests/exhibit.mjs
  EXPECT: EXHIBIT OK
  EVIDENCE: pending

- [ ] G5: nothing moves on by itself: on every step of every scenario, 30 seconds without input leave the step, the stage and the figures unchanged, and no Play, countdown or timer shows
  CHECK: node tests/idle.mjs
  EXPECT: IDLE OK
  EVIDENCE: pending

- [ ] G6: the whole test suite passes against Vici 2.0, no suite skipped or deleted
  CHECK: node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES OK
  EVIDENCE: pending

- [ ] G7: the handoff stays readable by the Prototype Ideator: every scenario, language and choice read with the Ideator's own reader
  CHECK: node tests/run-all.mjs --require-vici --require-ideator handoff report-files
  EXPECT: ALL SUITES OK
  EVIDENCE: pending

- [ ] G8: the case is unchanged: the engine's golden cases, the scenarios and the shared byte-identical files equal the 1.0.1 release
  CHECK: node tools/case-unchanged.mjs
  EXPECT: CASE UNCHANGED
  EVIDENCE: pending

- [ ] G9: the page icon is the website card's icon (radar) in the favicon and the band
  CHECK: node tests/page-icon.mjs
  EXPECT: PAGE ICON OK
  EVIDENCE: pending

- [ ] G10: README, DESIGN.md, both DEMO_SCRIPTs and the page say version 2.0.0 and describe the page as it now works (no Play)
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: pending

- [ ] G11: screenshots of every step at 1920 × 1080, 1280 × 720 and 375 px, light and dark, exist for the pull request
  CHECK: node tools/screens-present.mjs
  EXPECT: SCREENS PRESENT
  EVIDENCE: pending

- [ ] G12: the review skills ran (impeccable audit and critique, unslop, accessibility review, ux heuristics, refactoring-ui, design audit, the cold look, code review) and their findings are fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: pending

- [ ] G13: the partner review's verdict is "ready" with nothing on its fix list (history/REVIEW-2.0.md)
  EVIDENCE: pending

- [ ] G14: the pull request's CI is green
  EVIDENCE: pending

- [ ] G15: after the merge, https://victorpflueger.github.io/PESTEL-challenger/ serves version 2.0.0 and the live-site workflow passes
  EVIDENCE: pending
