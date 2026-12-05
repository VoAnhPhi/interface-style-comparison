# US-025 Layout Redesign

## Status

implemented (2026-12-05); merged into `developer` and pushed (`446d2270..933120ac`)

## Lane

normal (every route's layout and look; no research content, URL, or data
contract removed)

## Product Contract

The owner, 2026-12-04: every page "nhiều chữ quá", read as crammed, and left
little behind. The reader is someone who loves interface design and reads to
learn. Redesign all pages so they carry the same information with less text on
screen: move text into a detail layer, never cut or rewrite it.

Plan, decisions, and per-phase evidence:
`docs/plans/261204-1503-ui-layout-redesign/` (`plan.md`, `phase-00` to
`phase-09`, `content-architecture.md`, `visual-direction.md`, `reports/`).

## Owner Decisions

- 2026-12-04, phase 1 (`content-architecture.md`):
  - Glance rule A: definition, summary, every level, and the risks of flagged
    items on the page; every reason, condition, evidence, and source in the
    detail layer. This settles the dossier word budget left open by US-021
    (flagged reasons collapse, the source list moves to the detail layer).
  - Compare and Finder expand reasons inline; no URL key there.
  - No dot plot. The decision-guide rail folds into the product-fit strip. The
    style-list rail becomes a header switcher. Drag-to-scroll is dropped.
  - Compare's word budget counts research text only, specimen text excluded:
    the open US-019 option.
- 2026-12-04, phase 2 (`visual-direction.md`): the Hallmark theme Hum, with
  smaller radii (cards 12px, controls 10px, inputs 8px; "corners must not be so
  round that they look bad"). Chillax is self-hosted.
- 2026-12-04, phase 3: DM Sans for long reading text, Chillax for heads,
  labels, and the chrome. The detail mechanism moves into phase 4.
- 2026-12-05, budgets raised to the measurements at each gate: dossier 375 to
  19 screens; Evolution 7.5 / 20; Methodology 7 / 18; Compare 5 / 15; Finder
  3.5 / 9 (1440 / 375).
- 2026-12-05, phase 8: no stretch item (no reading mode, no definition
  previews, no shared table of contents).
- 2026-12-05: research levels become words in ink with their glyph, coral only
  for flagged levels, everywhere.

## How It Works

```text
?detail=<kind>:<id> -> parseDetailParam (ids from the page's records) -> useDetailParam -> one <dialog>
```

- `src/domain/research/detailParam.ts`: the key, its kinds, a 64-character cap,
  ids checked against the page's own records. `withDetailParam` keeps the
  other keys and a readable colon.
- `src/components/research/detail/`: `DetailPanel` (a side panel from 1100x500,
  a modal sheet below), `useDetailParam` (open pushes, switching replaces,
  Close goes back only over this document's own push), `Findable`
  (`hidden="until-found"` read-all copies that find-in-page and print reach),
  `DetailNotice` (an invalid key is removed without repeating it).
- Dossier: level strips for Visual DNA, Evaluation, and Product fit; reference
  sections under each scene as tabs; the stage keeps each style's tokens.
  Evolution: the period chart is the timeline and opens movement stories;
  transitions and sources are rows. Methodology: terms in columns beside their
  section. Compare: one matrix component for criteria and Visual DNA.
- Tokens: `src/styles/tokens.css` (Hum); `base.css` maps the page token names
  onto it; `.dossier-stage` keeps the pre-redesign values for the renderers.

## Acceptance Criteria

- Every research sentence stays in its page's DOM.
- Every Evolution and Methodology anchor still lands on its content.
- Specimens and renderers keep their computed styles.
- Each page is within its approved budget, or the gap is named and accepted.

## Validation

| Layer | Proof |
| --- | --- |
| Unit | 362 passed; new: `detailParam.test.ts`, canonicaliser cases in `explorer.test.ts` and `ResearchWorkspace.test.tsx` (owner picked them, 2026-12-05) |
| Integration | `npm run typecheck`, `npm run lint` clean |
| E2E | `npx playwright test`: 248 passed, 10 skipped (existing WebKit tab-order and Chromium-only skips); new: `e2e/detail-panel.spec.ts` (owner exception) |
| Platform | `e2e/metrics/page-metrics.mjs` and `e2e/metrics/sentence-check.mjs` on `vite preview`; anchor, specimen, and token-refactor diffs below |
| Release | Commits per approved phase on `feat/layout-redesign`; fast-forwarded into `developer` and pushed on 2026-12-05 at the owner's request |

## Evidence

Screens per page, build, before (`446d2270`) and after (`reports/phase-09.json`):

| Page | 1440 before / after | 375 before / after | Budget 1440 / 375 |
| --- | --- | --- | --- |
| Dossier (13 styles) | 10.5-12.8 / 5.4-7.2 | 20.2-25.6 / 13.7-18.8 | 6 / 19 |
| Evolution | 15 / 7.2 | 35.3 / 20 | 7.5 / 20 |
| Methodology | 12.4 / 6.8 | 19.8 / 17.9 | 7 / 18 |
| Compare, 3 styles | 5.6 / 5.0 | 13.3 / 14.3 | 5 / 15 |
| Finder, example | 3.4 / 3.3 | 8.6 / 9.0 | 3.5 / 9 |
| Landing | 2 / 2 | 2.4 / 2.4 | content unchanged |

- Gap named and accepted at the phase 4 gate: 7 of 13 dossiers are 6.1-7.2
  screens at 1440 against a budget of 6.
- Sentence check: 3,141 strings (13 dossiers, Evolution, Methodology), 0
  missing after; 0 missing on `446d2270` too
  (`reports/sentence-check.json`).
- Anchors: 208 of 212 inventoried ids land below the pinned chrome at 1440 (the
  4 left are SVG `<marker>` definitions no link names); 107 of 107 links point
  at an existing id. The baseline had 31 problems at 1440.
- Specimens: 0 computed-style differences across 3,081 nodes after the token
  refactor.
- Token refactor (phase 9): HEAD and the refactor compared element by element
  on 22 routes at 1440 and 375. The only differences are inherited ink on
  wrapper elements and the Hum gallery; nothing inside the stage, records,
  or panels changed.
- Build output: no `api/ai`, `AskPage`, `Ask the research`, `OPENAI_API_KEY`,
  or `research-ai-dev-server`; no chunk over 500 kB (largest 231 kB).
- Hallmark sweeps after each page phase: links, handlers, fields, headings,
  and figures kept or recorded as dropped in the stylesheet stamps.
- Screenshots: `~/Pictures/Claude/interface-style-comparison/` (phase folders).

## Tests Changed on Purpose

- `renderers.spec.ts`: the stage is the measured container; the five widths
  stay, the viewports that give them changed.
- `dossier-navigation.spec.ts`: folded reference tabs are skipped like the nav
  skips them; the last-section test uses Sources.
- `layout.spec.ts` J6: level and related rows replace disclosure rows.
- `contrast.spec.ts`: read-all blocks are unfolded and audited too.
- `compare.spec.ts`: matrix checks scoped to `#criteria`.

## Harness Delta

None.
