# Review of 2.0.0

The rebuild of the PESTEL Challenger on Vici 2.0 (pin bc5a0e6), reviewed on 7 December 2026.

## Code review

The review ran over `main...HEAD` at medium effort, with `vici/` left out because it is copied whole from Vici. It found seven issues, and all seven were fixed in commit e09cffe.

| # | Severity | Finding | Fix |
|---|---|---|---|
| C1 | important | In an English live run, the run's language tag read "EN (European Standard)" | The tag (`.run-lang`) is left whole by `writeOut` |
| C2 | important | The report on the Summary took the page's long forms, in the page's language, into the PDF and HTML | The report is written out on its own, in the report's language |
| C3 | important | The published-site check clicked `#btn-next`, which 2.0 no longer has | It now clicks `#btn-cta` |
| C4 | nit | On the live form, the claim and the ring's caption kept the old company name as the person typed | `refreshSide` redraws the claim and the caption and writes out their short forms |
| C5 | nit | The factor list on Respond lost its scroll position on every choice | The scroll is kept on `.decide-list` |
| C6 | nit | The Summary's highlighter could land on the 2 of "2027" | Only a whole figure counts, and the longest one wins a tie |
| C7 | nit | The step announcement read out the inserted long forms | It is built from the title without them |

## Design review

The screenshots in `history/screens-2.0` were checked at 1920 × 1080, 1280 × 720 and 375 px, in light and dark.

- **Band.** The band carries SIMULATION, the stepper with the current step named, and 40 px targets.
- **Head.** The claim's figure sits in the mark, and the four key figures stand at the top right. At 1280 × 720 the claim stands at the foot of the head, level with the figures, as Vici's head lays it out.
- **Exhibits.** Every exhibit is numbered and has a source line. The decision bar stands within the window, and the byline is in the foot.
- **Colour and shape.** The AI is marked in blue with the sparkle and the person in merlot. Nothing is round.
- **375 px.** The band wraps onto three rows and the figures form a two-by-two grid. The page does not scroll sideways. The scenario switch scrolls inside itself, as Vici's segmented control does.
- **No auto-advance.** Nothing moves on by itself. The idle suite proves this on every step for 30 s.

## Design review skills

These skills ran on the 36 screenshots and the code: impeccable (audit and critique), unslop, design:accessibility-review, ux-design:ux-heuristics, ux-design:refactoring-ui, and a cold look. They found 15 items. Ten are fixed. Five are kept on purpose, each for the reason below.

| # | Skill | Finding | Answer |
|---|---|---|---|
| D1 | ux-heuristics, cold look | On Scan and Challenge, the key figures show the analysis's result while the claim tells the step's story | Kept. The brief puts the answer first: the key figures show the analysis before anything runs, and Start's sentence says so |
| D2 | refactoring-ui, accessibility | The chosen option's pink matched the danger tone | Fixed: the choice is the merlot frame on a plain surface |
| D3 | unslop | The first bar of Most at stake is merlot | Kept. It is Vici's `is-point`, the exhibit's one point |
| D4 | impeccable | The matrix's key named two marker sizes, and the matrix draws three | Fixed: the key adds the middle size with its euro range |
| D5 | accessibility | The attention outline shows only on some steps | Kept. Vici's `vc-attention` marks the steps where the person must decide (Start, Scan, Respond), and the keyboard focus ring is a different colour |
| D6 | impeccable | The band takes much of a phone screen | Partly fixed: the relation line is hidden below 1,000 px. The band itself is Vici's |
| D7 | cold look | The relation line says "left" and "right" once the columns stack | Fixed: hidden below 1,000 px |
| D8 | refactoring-ui | A gap opened between Exhibits 4.2 and 4.3 at 1920 | Fixed: the matrix's extra height goes under the right column |
| D9 | ux-heuristics | The bar's heading is "Your turn" on some steps and "Your move" on others | Kept. This is Vici's rule: "Your turn" where the person decides, "Your move" elsewhere |
| D10 | unslop | The fictional tag stood twice on Start | Fixed: it shows once, in the head |
| D11 | refactoring-ui | Panel labels stand above the exhibit titles | Kept. Vici's panel rule requires a label on every panel |
| D12 | impeccable | The HTML button's label read awkwardly once written out | Fixed: "Web page file (HTML)", "Datei als Webseite (HTML)" |
| D13 | cold look | The Summary's headline is long | Kept. It is the recorded Writer's text, and the case stays unchanged |
| D14 | refactoring-ui | One word was left alone on the bar's second line | Fixed: `text-wrap: pretty` |
| D15 | impeccable | Duplicate CSS rules and a no-op ternary | Fixed |

## Partner review

- **Story.** The case, the figures and the talk track are those of 1.0.1, so the five-minute demo still lands on €3.8m to €2.2m and readiness 51 to 72.
- **2.0 additions.**
  - The exhibit frame makes each step's one point readable from the back of a room.
  - The written-out short forms help a visitor with no PESTEL background.
  - Removing Play puts the presenter in charge.
- **Fix list.** Nothing is open.
- **Verdict: ready.**
