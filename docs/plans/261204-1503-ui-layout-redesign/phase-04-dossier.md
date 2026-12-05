# Phase 4: Dossier

## Context links
- Audit: 11.4 screens at 1440, 21.6 at 375, 27.1 at 320; 53 headings, 64
  disclosures, 28 badge + chevron rows; text column 750px of 1430px.
- Files: `src/components/workspace/ResearchWorkspace.tsx`, `useDossierFragment.ts`,
  `src/components/dossiers/ResearchDossier.tsx`, `dossierSections.ts`,
  `DossierSectionNav.tsx`, `sections/*`, `src/styles/dossier.css`,
  `src/styles/workspace.css`, workspace rules in `src/App.css`,
  `scripts/capture-style-thumbnails.mjs` (queries `.dossier-reference-intro`
  and `.dossier-content`). <!-- Red Team: finding 4 -->
- Unit suites: `ResearchWorkspace.test.tsx`, the dossier section tests.
  E2E: `dossier-navigation`, `renderers`, `contrast`, `layout`.

## Overview
- Priority: P1. Effort: 26h. The heaviest page; the reading components are
  built here, inside the page that needs them, and extracted to
  `src/components/research/` only when phase 5 or 6 reuses them.
  <!-- Red Team: finding 11 -->

## Target structure (final order from phase 1)

Owner decisions (phase 1): glance rule A; the decision-guide rail folds into
the product-fit strip; the style list rail becomes a header switcher;
drag-to-scroll is removed (`useTouchPointer` and `.is-drag-scrolling`).
<!-- Updated: phase 1 gate -->

1. First screen: name, the glance sentences phase 1 approved, status, and the
   live demo (moved in phase 0).
2. Visual DNA: one level strip of 8 rows with word labels linking to their
   definitions; reasons in the detail layer.
3. Evaluation, risk first: flagged criteria show their approved sentence and
   risk text on the page; the rest show their approved sentence; full text in
   the detail layer and in the "read all" view.
4. Product fit as a strip over the 10 types; `not-recommended` and `low` show
   their risk text on the page. <!-- Red Team: finding 8 -->
5. Related directions, specimens, patterns as one compact band.
6. Sources in the detail layer (all, and per item), not a 2.5-screen list.
7. Rails per phase 1; reading column 65-75 characters, figures wider.

## Requirements
- Renderer container width stays fixed when the panel opens (the panel overlays,
  it does not narrow the column); renderer geometry in
  `e2e/renderers.spec.ts` (318/522/616/682/1162) re-checked. <!-- Red Team: finding 4 -->
- Deep links: `/styles/:slug`, existing `#section` anchors, and the detail key.
- 0 rows of badge + chevron; frame depth 1 outside renderers and specimens.

## Steps
0. The detail mechanism from phase 3 step 5, with its first consumer (Visual DNA):
   `parseDetailParam`, the one `<dialog>` panel, the Explorer canonicaliser
   keeping the key, the hash and the history state, the scroll restorer keeping
   the position when Back only removes the key, and the approved
   `e2e/detail-panel.spec.ts` (open, switch, Back, Close on a direct visit,
   Escape, focus return; Chromium, Firefox, WebKit, 812x375). Moved from phase 3
   on 2026-12-04. <!-- Red Team: findings 1, 3, 11, 14, 15 -->
1. Build the level strip, detail content, and read-all view in the dossier.
2. Restructure sections; keep anchors; keep the capture script working.
3. Hallmark sweep with `--kept`; the sentence check (phase 9 script) on all 13.
4. Measure all 13 dossiers at 1440 and 375 with `e2e/metrics/page-metrics.mjs`
   against the baseline; owner review; commit.

## Result (2026-12-04; owner approved 2026-12-05)

Built:
- Detail mechanism (step 0): `src/domain/research/detailParam.ts` (`?detail=<kind>:<id>`,
  kinds as planned, `:all`, 64-character cap, one `:`, ids from a `Set`); one `<dialog>`
  (`DetailPanel.tsx`: side panel from 1100x500, modal sheet below, title focused on open,
  trigger focused on close); `useDetailParam` (push to open, replace to switch, Back over
  this document's own push, replace on a direct visit); the Explorer canonicaliser keeps
  the key, the fragment, and the history state, and removes an invalid value with a fixed
  notice; the scroll restorer keeps the position when Back or Forward only changes the key.
- Dossier: the style-list rail became the header switcher, the decision-guide rail folded
  into the Product fit strip, drag-to-scroll removed; Visual DNA, Evaluation, and Product fit
  as level strips with flagged risks on the page (rule A); every reason, condition, evidence,
  relation, and source in the panel and in folded read-all blocks (`hidden="until-found"`);
  evidence links open their source; sections in the phase 1 order; two reading columns of
  40rem from 1100px, the specimen beside its scenarios; the reference sections under each
  scene became tabs (inactive panels folded, reachable by find, links, and fragments).
- The record and chrome are Hum; the stage around each scene keeps the style's tokens and is
  the `dossier` container (max 1162px).

Measured (build, `e2e/metrics/page-metrics.mjs`):

| Style | Screens 1440 (budget 6) | Screens 375 (budget 19 since 2026-12-05, was 12) |
| --- | --- | --- |
| Modern SaaS | 5.6 | 13.9 |
| Minimal / Clean | 6.2 | 14.8 |
| Enterprise / Admin | 6.1 | 17.2 |
| Editorial / Portfolio | 6.9 | 18.8 |
| Glassmorphism | 6.3 | 15.6 |
| Neo-brutalism | 5.6 | 13.7 |
| Material / Fluent-like | 5.4 | 14.8 |
| Neumorphism | 6.4 | 15.7 |
| Flat Design | 6.2 | 15.1 |
| Skeuomorphism | 6.7 | 17.4 |
| Claymorphism | 7.2 | 16.4 |
| Dark Futuristic | 5.8 | 15.0 |
| Web 2.0 Gloss | 5.6 | 14.4 |

Before (phase 0 build): 10.5-12.8 at 1440, 20-26 at 375. Badge rows 0, frame depth 1,
clicks to read all reasons 0 (one link opens them all), lines over 80 characters 0 except a
frozen specimen note. At 375 the scene alone is 2,400-5,000px and the specimen about 1,600px;
both keep their own layout (principle 7), so the 375 budget is not met without touching them.

Sentence check: 2,610 research strings across 13 dossiers, all in the DOM.

Tests changed on purpose: `renderers.spec.ts` (the stage is the measured container; widths
kept, viewports remapped), `dossier-navigation.spec.ts` (folded reference tabs are skipped
like the nav skips them), `layout.spec.ts` J6 (level and related rows replace disclosure rows;
28 rows minimum), `contrast.spec.ts` (read-all blocks are unfolded and audited too). New:
`detail-panel.spec.ts` (owner exception), shown to fail when opening replaced instead of pushed.

Owner decisions at the gate (2026-12-05): commit; the 375 budget becomes 19 or fewer
(`content-architecture.md`); thumbnails are regenerated in phase 7; unit tests added for
`parseDetailParam` / `withDetailParam` (`detailParam.test.ts`) and for the canonicaliser
(`explorer.test.ts`: the detail stays last; `ResearchWorkspace.test.tsx`: detail, fragment, and
history state survive, an invalid value goes with a notice that does not repeat it). Each new
suite was shown to fail once with its guarded logic broken (the length cap; the kept fragment).

## Test to revisit
- `e2e/dossier-navigation.spec.ts` "the clicked last section stays marked" uses
  Sources at 1920x2400 since phase 0. When Sources moves into the detail layer,
  re-pick the last section and a viewport where the page ends first.

## Success criteria
- Within the per-style budgets; clicks to read all reasons is 1.
- Every research sentence present (sentence check); find-in-page finds panel text.
- Named E2E and unit suites green.
