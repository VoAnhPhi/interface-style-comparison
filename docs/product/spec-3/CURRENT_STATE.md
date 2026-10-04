# Spec 3 Current State

Audit date: 2026-07-23
Implementation update: 2026-10-04

## Executive Status

All non-deferred Spec 3 epics are implemented: Explorer, Dossier, Compare,
Evolution, and Methodology run on normalized research data, and the landing
page links into each of them. All 13 style records completed a research pass
with verified external sources; they are `under-review` /
`research-reviewed`, so human approval (`S3-RES-002`) is the next step before
any record is published. Finder has a proposed rule set awaiting review and no UI,
the Report is blocked on its missing source document, and analytics is defined
without tracking.

| Area | Current state | Remaining gap |
| --- | --- | --- |
| Landing | `/` with GSAP motion (entrance timeline, scroll reveals, scrubbed history line, pointer parallax) that respects reduced motion; CTAs reach `/styles/:slug`, `/compare`, `/evolution`, and `/methodology`; the compare teaser shows qualitative levels from the records | None for Spec 3 |
| Explorer | `/styles` with URL-backed search and facet filters in a command palette; the search input keeps every keystroke; empty state offers recovery | Sorting stays future scope (SPEC3 section 22) |
| Dossier | `/styles/:slug` with nine normalized sections, a sticky section navigation, quick facts from product fit, cross-links to Compare, Evolution, and Methodology, and a live dashboard specimen | Research records await human approval |
| Decision guide | Reads normalized product fit and relationships; links to context-specific comparisons | None |
| Comparison | `/compare?styles=...&context=...` with canonical URL normalization, 2-3 selection, context focus, criteria matrix, Visual DNA, same-context dashboard specimens, and conditional guidance with no winner | Additional canonical scenarios (landing, navigation, pricing, content card) are reserved but not rendered |
| Evolution | `/evolution` with 14 movements, 13 transitions, a relationship map, a taxonomy guide, 19 sources, and a section bar on phones | Dark Futuristic has no dated movement yet |
| Methodology | `/methodology` publishes the research contract with stable anchors and a live dataset status panel | Several definitions are project-authored and need human review |
| Finder | `FINDER_RULES.md` defines the matching contract | UI blocked until a human approves the rules and the research |
| Report | Not started | Blocked on the source report named in SPEC3 section 50 |
| Analytics | `ANALYTICS_EVENTS.md` defines events and privacy constraints | No tracking by design |

## Foundation Completion

The active Foundation story is `US-003`.

- P1.1-P1.8: completed.
- P1.9 Flat Design: completed with a user-accepted documented waiver for its
  historical planned raster asset; the code-native B2 scene is the final
  dossier evidence.
- P1.10-P1.13: completed.
- P1.14 final sweep: completed on 2026-07-29.

## Current Engineering Shape

### Routing

- React Router owns the route shell; `src/routing/routes.ts` provides typed
  constants and helpers for `/`, `/styles`, `/styles/:slug`, `/compare`,
  `/evolution`, and `/methodology`.
- The landing is the eager entry route. The workspace, Compare, Evolution, and
  Methodology routes are lazy chunks with their own stylesheets.
- `useDocumentTitle` sets every route title; unknown paths and unknown slugs
  render the Not Found page.

### State

- Explorer filters, the selected style, and the Compare selection and context
  are shareable URL state.
- Compare writes the canonical URL with `replace` after normalization and
  pushes history for user changes; the normalization notice travels with the
  history entry it explains.
- In-page navigation on the dossier and on Compare scrolls in place and never
  writes a fragment. Evolution, Methodology, and landing anchors are shareable
  fragment URLs.
- The app restores scroll positions itself (`src/routing/scrollRestoration.ts`):
  back, forward, and reload return to the reader's saved position after the
  route renders, fragment URLs included, in Chromium, Firefox, and WebKit. A
  link to a new page starts at its top, and a link or direct load with a
  fragment lands on that section.

### Data

- `src/domain/research/data/modernSaas.ts` and
  `src/domain/research/data/styles/*.ts` hold the 13 hand-written records,
  aggregated by `catalog.ts`.
- `src/domain/research/data/evolution.ts` is the canonical evolution dataset
  (ADR 0010); per-style `evolution` arrays stay empty.
- `validateResearchStyle` now also rejects evaluation and product-fit evidence
  ids that are not sources of the record.
- `src/data/designStyles.ts` keeps the legacy renderer fields (tokens,
  examples, patterns) behind the normalized-first adapter.
- `src/domain/research/labels.ts` holds the display labels for every
  controlled vocabulary.

### UI architecture

- `src/App.tsx` only declares routes; the workspace lives in
  `src/components/workspace/ResearchWorkspace.tsx`.
- Style-specific dossier renderers remain examples, not canonical
  definitions; `DashboardSpecimen` is the shared same-context specimen.
- `src/styles/base.css` holds global tokens and resets; `src/App.css` holds
  the workspace and renderer styles and loads with the workspace route.
- `src/styles/renderers/*.css` adapt ten renderer scenes to the dossier width
  with container queries (`.dossier-panel` is the `dossier` container), so the
  scenes no longer depend on viewport breakpoints alone.
- `src/components/usePublishedHeight.ts` publishes measured sticky-chrome
  heights as CSS variables for Compare and Evolution offsets.

## What Must Be Preserved

- Accepted landing composition and responsive behavior.
- All 13 style renderers and their local assets (PNG originals stay as
  provenance; the app serves WebP copies).
- Font Awesome icon usage.
- URL contracts: style slugs, Explorer query keys, Compare `styles` and
  `context`, Evolution and Methodology anchor ids.

## Open Items

1. `S3-RES-002`: human approval of the 13 research-reviewed records, including
   the judgment calls flagged in `docs/stories/US-011-spec-3-research-review.md`.
2. `S3-FND-002`: Finder UI after the rules and research are approved.
3. `S3-RPT-001`: needs the source report.
4. The extracted Font Awesome Pro kit under `vendor/` is tracked in a public
   repository; removing it (and from history) is an owner decision.
