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

## Partner review

- **Story.** The case, the figures and the talk track are those of 1.0.1, so the five-minute demo still lands on €3.8m to €2.2m and readiness 51 to 72.
- **2.0 additions.**
  - The exhibit frame makes each step's one point readable from the back of a room.
  - The written-out short forms help a visitor with no PESTEL background.
  - Removing Play puts the presenter in charge.
- **Fix list.** Nothing is open.
- **Verdict: ready.**
