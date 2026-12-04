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

## Success criteria
- Within phase 1 budgets at 1440 and 375.
- Every anchor in the phase 1 inventory (not only links the app generates)
  lands on its content, checked by script.
- Named unit and E2E suites green; Hallmark sweep clean; owner review; commit.
