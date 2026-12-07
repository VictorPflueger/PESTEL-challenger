# Gates: PESTEL Challenger 2.0.0, rebuilt on Vici 2.0

OWNS: **

Scope: the PESTEL Challenger becomes a Vici 2.0 exhibit (pinned ViciDesign bc5a0e6), keeps its case, its live run, its report and its handoff to the Prototype Ideator in English and German, and is merged and live as version 2.0.0.

Run from the repository's root with ViciDesign at bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235 in ../ViciDesign, the Prototype Ideator in ../PrototypeIdeator and Playwright reachable (NODE_PATH or a global install).

- [x] G1: vici/ holds Vici 2.0's dist/ and assets/ byte for byte from the pinned commit, and the tests workflow checks out the same commit
  CHECK: node tests/vici-files.mjs --require-vici
  EXPECT: VICI FILES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=a290c0bc8716e469883760f7128fc058de21e4d085958ebaa3111d2b4d3bf0ac; exit=0; EXPECT=matched; output-sha256=fe194d770fa535c907bceffebc286ba50a283009bf5716b3072eb48918e5c492; output-bytes=798; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G2: Vici's page check passes on every HTML file: no 1.x name, no name 2.0 lacks, guide, byline, writing, AI notice, exhibits, counts, short forms, panels, nothing moves on by itself, storage only in js/lang.js, security policy, live-run dialog
  CHECK: node tools/check-pages.mjs
  EXPECT: ALL PAGES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=c4ea791583eae00fcc5539abc396a9dd17474ce4e954cba058fd72416b7087ab; exit=0; EXPECT=matched; output-sha256=21733469cdcbc4b47fb4bdd4b72c464d321e205756c31167f556828dde0cafd9; output-bytes=93; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G3: the guide's browser test in Vici ends on GUIDE BEHAVIOUR OK for the page
  CHECK: node tests/guide-behaviour.mjs --require-vici
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=058e99312f1c38d678eaed766b40d8ef9f13a7ce8ab0f84e140f51bff0b0f8d7; exit=0; EXPECT=matched; output-sha256=5943bdb4846c48647f4dc3c78756eaf0e03e7e76ef79c57ff4ecfc70b2d555c0; output-bytes=2409; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G4: the screen is an exhibit on every step, in both languages and both themes at 1280 × 720: band with SIMULATION or LIVE, stepper with the current step, h1 claim with a marked figure, two to four key figures at the top right, numbered exhibits each with a source line and at most one point, the decision bar wherever the person decides, the byline in the screen's foot
  CHECK: node tests/exhibit.mjs
  EXPECT: EXHIBIT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=11337dabd343957b46808c735f4408c7d6ae859f512920e4f53e14efb5a56c9d; exit=0; EXPECT=matched; output-sha256=f22d94c47ae1dbca3b1cccb1e86e3d8e1e3ef91f3e713cfc5be8794a3598bde1; output-bytes=6913; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G5: nothing moves on by itself: on every step of every scenario, 30 seconds without input leave the step, the stage and the figures unchanged, and no Play, countdown or timer shows
  CHECK: node tests/idle.mjs
  EXPECT: IDLE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=7572b374d683b291c9e6b0baf41d4c711c39538d5b041603c5a648b0b03f6b31; exit=0; EXPECT=matched; output-sha256=446febe6143f0ac9b6e09b7cfdfe0405064eda88e4df586d806c053f892c66f8; output-bytes=1364; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G6: the whole test suite passes against Vici 2.0, no suite skipped or deleted
  CHECK: node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e89cd89b84e26df139f6dd04302d23f52107b16d5e5474c5cb6af4b901cf2392; exit=0; EXPECT=matched; output-sha256=cb0a7ce201d89cb7a44be3702d77a56d7c28dfaaf5d3ad465a7d7a46e02eb118; output-bytes=220556; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G7: the handoff stays readable by the Prototype Ideator: every scenario, language and choice read with the Ideator's own reader
  CHECK: node tests/run-all.mjs --require-vici handoff report-files
  EXPECT: 2 named suites passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=0ee2f8976ec013c5b896c00b24adc7bbcdadda1a68e8fd7faaf84503d6ddf2d1; exit=0; EXPECT=matched; output-sha256=2e96867f1043a0ad7914918a83c3ee12cff4c436a0b02318b65315d6b8be5d36; output-bytes=48850; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G8: the case is unchanged: the engine's golden cases, the scenarios and the shared byte-identical files equal the 1.0.1 release
  CHECK: node tools/case-unchanged.mjs
  EXPECT: CASE UNCHANGED
  EVIDENCE: automatic-evidence=v1; definition-sha256=84acec215a42f70ead2a078431383d14e7900222de5a5f1ce476cb6ac48fa65b; exit=0; EXPECT=matched; output-sha256=afebba77a2717ebc0b541699812ff3dbfc923c44d320e6dc48b2be81c18a441c; output-bytes=161; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G9: the page icon is the website card's icon (radar) in the favicon and the band
  CHECK: node tests/page-icon.mjs
  EXPECT: PAGE ICON OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=3bfb2a0889b6ba1f172463353913634a00393836fe9d1236b0a12825be39a5d5; exit=0; EXPECT=matched; output-sha256=12d2b2ded78e31f2584d812e72911b0df95b091c9ecc958abb792b83383ec2ff; output-bytes=749; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G10: README, DESIGN.md, both DEMO_SCRIPTs and the page say version 2.0.0 and describe the page as it now works (no Play)
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=da61df6a3d67e16fa71295ffae1ac3b8863afa03071572dbbbe9f55afd91b9b1; exit=0; EXPECT=matched; output-sha256=34411ff43f26059360ba57f6c4e7989c4eea4469c9696791d6dc5576ee018f07; output-bytes=2215; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G11: screenshots of every step at 1920 × 1080, 1280 × 720 and 375 px, light and dark, exist for the pull request
  CHECK: node tools/screens.mjs --check
  EXPECT: SCREENS PRESENT
  EVIDENCE: automatic-evidence=v1; definition-sha256=e76cb8f5464d52cf6ccd8bc27907eec7dcb71f6178b72efd74c35193f0be4c41; exit=0; EXPECT=matched; output-sha256=da063861c0e6aa77b56302cf642ba1562b7c9033f22d8a0fa4245a9979e97e37; output-bytes=89; shell=/bin/sh; cwd=/home/user/PESTEL-challenger; path=3260e5e9e930/16 entries

- [x] G12: the review skills ran (impeccable audit and critique, unslop, accessibility review, ux heuristics, refactoring-ui, design audit, the cold look, code review) and their findings are fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: 2026-12-07, code review (7 findings, fixed in e09cffe); impeccable audit and critique, unslop, accessibility review, ux heuristics, refactoring-ui and a cold look on the 36 screenshots (15 findings, 10 fixed, 5 answered by Vici's rules or the unchanged case); history/REVIEW-2.0.md

- [x] G13: the partner review's verdict is "ready" with nothing on its fix list (history/REVIEW-2.0.md)
  EVIDENCE: 2026-12-07, history/REVIEW-2.0.md section Partner review: verdict ready, fix list empty

- [x] G14: the pull request's CI is green
  EVIDENCE: 2026-12-07, PR #7 at 0ff1b3f: tests workflow success (actions runs 47922485500 and 47922469706)

- [x] G15: after the merge, https://victorpflueger.github.io/PESTEL-challenger/ serves version 2.0.0 and the live-site workflow passes
  EVIDENCE: 2026-12-07, after PR #7 (54ca476) and PR #8 (6ba944e): the live-site workflow passed on 6ba944e (run 47935899238): 63 files as served equal the checkout, which holds APP.version 2.0.0, and the page starts and plays in English and German
