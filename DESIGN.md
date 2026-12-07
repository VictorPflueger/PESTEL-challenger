# Design

The PESTEL Challenger is built on Vici 2.0, Victor's design system, at the commit `vici/README.md` names.
This file records what Vici leaves to the tool.

## 1. Who looks at it, and where

A consulting partner shows it to a customer on a projector, often without Victor, or someone tries it on
their company. So the first screen says what the tool does, every figure says what it rests on, and
the page reads from the back of a room.

## 2. The frame

Since 2.0.0 the screen is Vici's exhibit (`vc-screen`), like every prototype on Vici 2.0:

- **The band:** the radar icon, the card's, and the name; SIMULATION or LIVE; the six steps as Vici's
  stepper, the current one named; Method, How it works, the theme and English | Deutsch.
- **The head:** the step's claim with its figure under the highlighter, the sentence under it, and the
  four key figures at the top right.
- **The exhibits:** numbered by step ("Exhibit 4.1"), each with one point and a source line; where two
  panels stand side by side, each names itself and one sentence says how they relate.
- **The decision bar:** "Your turn" where the person decides, "Your move" elsewhere, with Back.
- **The foot:** the byline, and what is real.

Nothing moves on by itself: no Play, no countdown.

## 3. The steps

| Step | Left | Right |
|---|---|---|
| Start | The scenarios, the company, the team's list | The ring: the company amid its six dimensions |
| Scan | The dated signals, or the note on the model's June 2026 cutoff; what the agents added | The ring with counts and states |
| Challenge | One card per issue, its correction in words and an Undo | The ring, where a dimension comes under pressure |
| Assess | The risk matrix; the horizon strip and the three largest threats | |
| Respond | Each factor's options, the recommended one chosen | |
| Summary | The report, page by page; Save as PDF and the two files in the bar | The ring with what was addressed |

The key figures show the analysis before anything runs; the decision strikes the old value through
beside the new one. Every short form is written out where it first appears on a step, from the glossary
in `js/glossary.js`.

A live run uses the same steps: an empty form under the public-information notice, then Vici's live-run
dialog. While an agent works, its step shows its role, the time, the spend against the cap and Abort. A
stop says why and keeps what is done. At Scan the person keeps, edits or removes each AI factor.

## 4. Colour

Colour never carries meaning alone: each state also has a mark and a word.

| Colour | Means |
|---|---|
| Merlot (Vici's accent) | You: your turn, your choice, the pressed language |
| Blue (Vici's info tone) with the sparkle | The AI: what it wrote, suggested or estimated, and the AI notice |
| Red, amber, green | A dimension under pressure, one to watch, a factor responded to |
| Ink | Everything else |

Every box is square, as Vici 2.0's Square Rule asks. The page starts light until a visitor chooses dark.

## 5. Two languages

English opens every first visit; German switches every word in place, and has its own guide.
"KI‑Agenten" and "Live‑Lauf" use non-breaking hyphens.

## 6. The shape of the report

- **Job:** after the run, the customer gets a document to keep and forward. Read mode.
- **Outcome:** Save as PDF prints the report alone on A4 with the footer on every page; the HTML and
  handoff files download beside it.
- **Direction:** Vici's report: light sheets in either theme, a cover, one heading per page, the footer
  in the margins.
- **Constraints:** the strict security policy, nothing kept, a live run's report in the run's language,
  tables that break between rows; on screen, 1920 × 1080 to 1280 × 720 without page scroll, no text
  cut, targets of at least 40 px.
