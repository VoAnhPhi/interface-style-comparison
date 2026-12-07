# US-028 Stable Contrast Sampling And Touch Targets

## Status

implemented (2026-12-07), on `chore/completion-housekeeping`

## Lane

normal (a test helper, coarse-pointer CSS, and one global working rule; no
product behaviour for mouse users changes)

## Product Contract

Phases 01 and 06 of `docs/plans/261206-1533-project-completion/`:

- The contrast audit gives the same answer under a loaded parallel run as
  alone (one claymorphism case had failed once on 2026-12-06).
- Every link and control is comfortable to tap, with nothing reachable only by
  hover, then the backlog row "Pointer/touch interaction polish" closes.
- Owner, 2026-12-07: commit `.hallmark/log.json` (done in `21213826`); add the
  "ask for reference sites, never pick a theme" rule to the global
  `claude.md` (done; outside the repo).

## How It Works

- `e2e/helpers.ts` `findLowContrastText`: before measuring it loads every
  image now (a full-page screenshot loaded the lazy ones mid-capture) and waits
  until the page height holds still for three frames; after the capture it
  compares the audited root's position and the page height with what was
  measured and repeats the pass if they moved (three tries, then a clear
  error). Rects from one layout sampled on another had reported headings at
  1.00:1.
- `src/styles/base.css`, `@media (pointer: coarse)`: links under 24px that sit
  within 12px of another target (WCAG 2.5.8) get a 24px hit area. Inline links
  grow by vertical padding, which widens the hit area without moving the line,
  and their lines get room so the areas never overlap: Evolution relationship
  meta lines and source titles, dossier claim notes and the "updated" line.
  The Evolution "Notes" link and the Finder's stacked direction links get a
  28px minimum height; "Read all" links an inline-block hit area.
- Kept as they are: controls at 40px (navigation, chips, toggles). They pass
  2.5.8 (24px); raising them to 44px would grow the phone header past the 64
  and 99px heights the sticky offsets read.

## Validation

| Layer | Proof |
| --- | --- |
| Unit | 362 passed |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | Contrast claymorphism `--repeat-each=20 --workers=4`: 2 of 20 failed before, 20 of 20 after; whole contrast spec x3 with 4 workers: 39 of 39 |
| Platform | Touch probe (`hasTouch`, `isMobile`) on seven routes at 390 x 844 and 768 x 1024: links under 24px, not inline in a sentence, and within 12px of another target: 61 at 390 before any fix (Evolution 56, dossier 1, Finder 4), 22 at 768 after the first fix (Evolution relation meta and source titles, dossier "updated" line), then 0 at both; no `:hover` rule changes display, visibility or opacity; no `user-select: none` on reading content |
| Release | Not merged |

## Not Verified

- A pass on a real iOS Safari and Android Chrome device (owner or tester).

## Harness Delta

None.
