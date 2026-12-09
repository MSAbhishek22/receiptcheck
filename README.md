# ReceiptCheck

Paste a claim and the source it claims to come from. ReceiptCheck extracts the
checkable claims and marks each one **supported**, **distorted**, or **not
found** against that source — quoting the exact source sentence as the receipt.

Built for the Silicon Valley Buildathon (Devpost). Deadline 16 Dec 2026.

## Run it

Open `index.html` in a browser. No build step, no dependencies, no API key.
Nothing you paste leaves your browser.

Tests: `node --test tests/logic.test.js` (9 tests).

## How it works

1. **Extract** — sentences containing numbers/dates, named people/places/orgs,
   or event verbs become checkable claims, each with its reason shown.
2. **Match** — every claim is matched to its closest source sentence by
   key-term overlap (stopwords removed).
3. **Interrogate** — the claim's numbers must appear in that sentence, its
   named entities must be present, and its negation must not flip the source.
4. **Verdict** — Supported / Distorted (topic right, detail wrong) / Not
   found, with the matching source sentence quoted as the receipt, the
   term-match score, and a copyable Markdown report.

## Disclosure — what is new, what is reused

ReceiptCheck is a **fresh prototype built inside the hackathon window
(8 Nov – 15 Dec 2026)** specifically for this event. It is not the author's
earlier Verity/StaleCheck project resubmitted.

Reused, with credit to the author's own prior work:

- The *idea* of claim-survival checking (supported / distorted / invented
  style verdicts with receipts) from StaleCheck/Verity.
- The honest-limits reporting style used across the author's fleet.

Written new for this prototype: all code in this repo (`logic.js`, `app.js`,
`index.html`, `styles.css`, tests), the deterministic matching engine, the
samples, and this README. No third-party code or assets are used.

## Prompts used

Built with AI assistance (Muse). Representative prompts:

- "Build a fresh small in-window prototype reusing StaleCheck/Verity
  claim-checking ideas with disclosure: paste a claim + source text, extract
  checkable claims, mark supported/distorted/not-found against the source
  with receipts. Single-page app, working end-to-end, tests, honest limits."
- Design and copy were generated in the same session and reviewed against the
  rule: no verdict without a quoted receipt, no claim the code cannot back.

The app itself makes **no AI calls** — verdicts are deterministic
term/number matching, labelled as such in the UI.

## Honest limits

- Deterministic matching, not understanding: heavy paraphrase with different
  words can be marked "not found" even when the source supports the claim.
- Word overlap can be gamed; a claim can match terms and still mislead.
- It checks a claim against *the source you paste*. It cannot judge whether
  that source itself is true.
- English only; sentence splitting is punctuation-based.
- Numbers are compared as written (25% vs "a quarter" will not match).

## Files

- `index.html`, `styles.css`, `app.js` — UI and samples
- `logic.js` — extraction + matching engine (browser and Node)
- `tests/logic.test.js` — 9 tests: extraction, supported, distorted-by-number,
  not-found, negation flip, comma numbers, counts/survival, empty input,
  Markdown report
