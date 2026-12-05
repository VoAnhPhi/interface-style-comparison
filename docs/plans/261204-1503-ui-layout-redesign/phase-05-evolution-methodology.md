# Phase 5: Evolution and Methodology

<!-- Red Team: single routes by default for finding 12 (2026-12-04) -->

## Context links
- Audit: Evolution 15 screens at 1440, 35.3 at 375, 45.4 at 320; 108 headings,
  54 disclosures. Methodology 12.4 screens at 1440, 25.4 at 320; 106
  disclosures; the first screen leads with 7 counters, 5 of them zero.
- Files: `src/components/evolution/*`, `src/styles/evolution.css` (2,328 lines);
  `src/components/methodology/*`, `src/styles/methodology.css` (1,442 lines);
  `src/routing/revealInPageTarget.ts`, `methodologyNavigation.ts`
  (`IN_PAGE_TARGET_PROPS`, `useRememberedOpen`).
- Unit suites: `methodology.test.ts`, `evolution.test.ts`,
  `relationshipMapLayout.test.ts`, `hash.test.ts`. E2E: `evolution-methodology`.

## Overview
- Priority: P1. Effort: 18h.

## Approach
- Each page stays one route, so every anchor keeps working with no redirect
  layer. Replace the disclosure walls with reading text under the page's own
  section navigation, and move long tails (per-movement stories, per-term
  detail, source lists) into the phase 3 detail layer.
- Only if a page still misses its budget after that, split it, and then:
  a static `Map<legacyAnchorId, path>` from the phase 1 inventory, navigation
  only through the router with `replace`, unknown fragments stay on the index,
  and the link check feeds one hostile fragment. <!-- Red Team: findings 12, 15 -->

## Evolution target
- First screen: the 14-movement timeline and the key transitions.
- Stories, map, taxonomy, and sources stay on the page as compact views, with
  their long text in the detail layer.

## Methodology target
- First screen: the core principle, the workflow as a diagram, the section list.
- Dataset status: one sentence plus the non-zero counts; full breakdown in the
  detail layer.
- At most one disclosure level anywhere; expand all; expanded when printing.

## Result (2026-12-05; owner approved the same day)

Built:
- The detail mechanism moved to `src/components/research/detail/` (`DetailPanel`,
  `useDetailParam`, `Findable`, `ReadAll`, `DetailNotice`, `clicks`) now that a second page
  uses it; the panel's top offset is a per-page `--detail-panel-top`; focus returns to the
  element that opened the panel, even after switching items (the dialog's own autofocus had
  hidden it).
- Evolution: the period chart is the timeline; each row carries its movement's anchor and
  opens the movement's story (impact, context, characteristics, limitations, transitions,
  attribution) in the panel. Transitions are one row each (kind, name, route, period); their
  stories are in the panel. Sources are numbered rows; notes, authors, and limitations are in
  the panel. Read all per kind, folded read-all blocks for find and print. Taxonomy is a
  compact table. Source refs inside the panel switch the panel to that source. `?detail=`
  values the page does not have are removed with a notice; the hash and history state stay.
  Opening or closing the panel never moves the page (the hash landing ignores `?detail=` only
  changes). The rail animation, the movement cards, and their styles are gone.
- Methodology: Hum tokens; the dataset status is one sentence with the non-zero counts ("13
  records, all published and approved"), every count in the breakdown (a Content status group
  added); section names and summaries beside their content from 1100px; terms, rules, steps,
  layers, and domains in columns; each term's stored value moved into its disclosure. Terms
  keep their one inline disclosure, as `content-architecture.md` decided for this page.
- Both: tracked capitals removed, side stripes removed, spacing on the token scale.
- Fixed on the way: 31 Evolution ids (headings, the map summary, the disclosure group) landed
  under the sticky header for lack of a scroll margin (same on the baseline build).

Measured on the build (`e2e/metrics/page-metrics.mjs`):

| Page | Screens 1440 (budget) | Screens 375 (budget) | Research words (budget) | Disclosures |
| --- | --- | --- | --- | --- |
| Evolution | 7.2 (6) [15] | 20 (14) [35.3] | 1,029 (700) [1,613] | 8 [54] |
| Methodology | 6.8 (6) [12.4] | 17.9 (12) [19.8] | 919 (700) [998] | 105 [105] |

Frame depth 1 on both. No prose line over 80 characters (the metric flags chart rows, map
rows, and one meta line). Reading text: Methodology 17px for 78% of words; Evolution 16-17px
for 75%, the rest is metadata (source meta, map labels).

Anchors (every id in `reports/anchor-inventory.json`, opened as a fresh link, plus all 107
links): 208 of 212 land below the pinned chrome at 1440; the 4 left are the map's SVG
`<marker>` definitions, which no link names. At 375 the extra 6 are a measuring artefact the
baseline build shows identically (ids at the top of Methodology, and the desktop table of
contents title that phones hide). The baseline build had 31 problems at 1440, 37 at 375.

Sentence check: all 288 Evolution strings and 243 Methodology strings in the DOM.

Owner decisions at the gate (2026-12-05): commit; Evolution's budgets become 7.5 screens at
1440 and 20 at 375, Methodology's 7 and 18 (`content-architecture.md`). The research-word
budget (700) stays as written; both pages are over it.

Tests changed on purpose: `detail-panel.spec.ts` reads `.detail-notice` (the notice is shared
now). E2E evolution-methodology, detail-panel, dossier-navigation, layout, contrast, landing:
181 passed, 6 skipped (the existing WebKit tab-order skips); unit 362/362.

## Success criteria
- Within phase 1 budgets at 1440 and 375.
- Every anchor in the phase 1 inventory (not only links the app generates)
  lands on its content, checked by script.
- Named unit and E2E suites green; Hallmark sweep clean; owner review; commit.
