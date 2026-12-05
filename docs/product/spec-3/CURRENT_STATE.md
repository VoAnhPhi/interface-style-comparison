# Spec 3 Current State

Audit date: 2026-07-23
Implementation update: 2026-12-05 (US-025 layout redesign, on `feat/layout-redesign`)

## Executive Status

Spec 3 is complete. Explorer, Dossier, Finder, Compare, Evolution, and
Methodology run on normalized research data. The Report was closed on
2026-12-04 because its source document is lost.
The shared navigation links to each of them. All 13 style records completed a research pass
with external sources, and the project owner approved them on 2026-12-01
(`S3-RES-002`, `US-022`): each record is `published` / `approved`, while its
sources and claims keep the research pass that checked them. The owner also
approved the Compare reasoning (`CONTEXT_FOCUS`). Analytics is defined without
tracking.

US-025 (2026-12-05, on `feat/layout-redesign`, not yet merged) redesigned the
layout of every route so pages carry the same research with less text on
screen: the Hum look (Chillax heads, DM Sans reading text, grained paper), a
URL-driven detail panel (`?detail=<kind>:<id>`) for every reason, condition,
evidence, and source on the dossier and Evolution, level strips with flagged
risks on the page, Methodology terms in columns, and one matrix for Compare's
criteria and Visual DNA. Every research sentence stays in the page; budgets
and evidence are in `docs/stories/US-025-layout-redesign.md`.

US-023 (2026-12-01) built Finder (`S3-FND-002`): four steps about the product
beside explained directions, with no scores and a Compare handoff. It also
fixed quick clicks losing answers on Finder and Compare, the Explorer search
icon and its narrow-phone row, the Not Found route map, and the interface text
under 12px that US-020 missed.

US-019 (2026-10-07) rebuilt the landing as a style gallery, made every route
summary-first with keyboard-reachable disclosures, turned `/styles` into a
filterable gallery, and added an AI domain contract with no UI and no network.
Its open owner decisions are listed in
`docs/stories/US-019-declutter-gallery-landing-ai-readiness.md`.

US-021 (2026-11-28) researched the four extended criteria (maintainability,
performance risk, responsive adaptability, brand distinctiveness) for all 13
styles: 52 evaluations with 58 new sources, shown in each dossier's
Evaluation section and defined on Methodology. They were approved with the
records on 2026-12-01.

US-020 (2026-11-28) fixed the seven defects of a browser review of every
route plus two the end-to-end suite surfaced: style cards show captures of
their own renderers, no route scrolls sideways from 320 to 1440px, the
dossier tabs gain mouse-only Previous and Next buttons, interface text is at
least 12px outside renderers, short landscape screens unpin the header on
Evolution and Methodology, and keyboard focus never rests under the sticky
chrome on Compare. Everything through `29bf9ba5` is on `origin/developer`.

| Area | Current state | Remaining gap |
| --- | --- | --- |
| Landing | `/` (Hum since US-025) is a style gallery: a full-bleed Claymorphism hero with one CTA, a scroll-snap strip of all 13 styles linking to `/styles/:slug` (Previous and Next, no native scrollbar), and a facts row linking to Compare, Evolution, and Methodology; no GSAP | None (the owner accepted the image licences as they stand on 2026-11-28) |
| Explorer | `/styles` is a filterable gallery of style cards (no dossier until a style is chosen); each card image is a capture of the style's own renderer from `scripts/capture-style-thumbnails.mjs`; URL-backed search and facet filters in a command palette; catalog and gallery links keep the Explorer query string | Sorting stays future scope (SPEC3 section 22) |
| Dossier | `/styles/:slug` (US-025): a header style switcher, the live scene on a stage that keeps the style's tokens, its reference sections as tabs, then nine normalized sections in two reading columns: Visual DNA, Evaluation (ten criteria), and Product fit as level strips with flagged risks on the page; every reason, condition, evidence, relationship, and source opens in the detail panel (`?detail=`) or a read-all view that find-in-page and print reach; a sticky section navigation and a live dashboard specimen | 7 of 13 dossiers are 6.1-7.2 screens at 1440 against a budget of 6 (accepted by the owner) |
| Decision guide | Folded into the dossier's Product fit strip (US-025); its Compare links live in each fit's detail and in Related directions | None |
| Comparison | `/compare?styles=...&context=...` with canonical URL normalization, 2-3 selection, context focus, a criteria matrix and a Visual DNA matrix whose reasons open per row (Why) or all at once, same-context dashboard specimens, and conditional guidance with no winner | Additional canonical scenarios (landing, navigation, pricing, content card) are reserved but not rendered |
| Evolution | `/evolution` with 14 movements (the period chart is the timeline), 13 transitions, a relationship map, a taxonomy table, and 19 sources; movement and transition stories and source notes open in the detail panel; every anchor still lands | Dark Futuristic has no dated movement yet |
| Methodology | `/methodology` publishes the research contract with stable anchors; terms in columns beside their section, each definition one disclosure that a deep link opens; the dataset status is one sentence with the full breakdown one press away | Several definitions are project-authored and need human review |
| AI | `src/domain/ai` holds the contract: deterministic grounding with citation ids, prompt contract, and answer validation with no scores or winners. A local trial (`US-024`) answers questions at `/ask` on the dev server only, through OpenAI `gpt-6-luna` with the key in `.env.local` | Not online: hosting, a spend cap, and a request limit are `S3-AI-003`, deferred |
| Finder | `/finder?product=&platform=&usage=&priorities=&constraints=` with four steps and live results: three full directions, then rows, selected-surface directions, low fit, not recommended, and missing data; every direction has reasons, trade-offs, risks, and an alternative, and the first two or three open in Compare | None (the owner approved the added rules on 2026-12-01) |
| Report | Closed 2026-12-04 (`S3-RPT-001`): the source report named in SPEC3 section 50 is lost, and the research it was meant to feed is already in the 13 approved records | None |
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
  constants and helpers for `/`, `/styles`, `/styles/:slug`, `/finder`,
  `/compare`, `/evolution`, and `/methodology`, and `PRIMARY_LINKS`, the
  navigation order that the header and the Not Found map share.
- `src/routing/useOptimisticSearch.ts` gives Finder and Compare the query the
  reader just asked for. The router applies navigation in a React transition,
  so building the next query from `location.search` loses a quick click.
- Compare and Finder share `compare.css`, and the build may load shared
  stylesheets in another order than the dev server. A rule that overrides
  another file needs a more specific selector; check it on the build.
- Every route, the landing included, is a lazy chunk with its own stylesheet;
  the entry chunk holds only the router shell. GSAP loads with Evolution only.
- `useDocumentTitle` sets every route title; unknown paths and unknown slugs
  render the Not Found page.

### State

- Explorer filters, the selected style, and the Compare selection and context
  are shareable URL state.
- Compare writes the canonical URL with `replace` after normalization and
  pushes history for user changes; the normalization notice travels with the
  history entry it explains.
- In-page navigation on the dossier and on Compare scrolls in place and never
  writes a fragment. Evolution and Methodology anchors and the landing
  `#directions` and `#top` anchors are shareable fragment URLs; the retired
  landing anchors (`#criteria`, `#compare`, `#history`, `#about`) open the
  landing at its top.
- Disclosures are native `<details>` (`src/components/research/Disclosure.tsx`)
  whose open state is remembered per history entry
  (`src/routing/disclosureMemory.ts`), so Back, Forward, and reload show the
  same content the saved scroll position points at. A deep link into collapsed
  content opens it first (`src/routing/revealInPageTarget.ts`), and printing
  opens every closed disclosure.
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

- `src/components/research/` holds the shared primitives: `Disclosure`,
  `DisclosureGroup`, `ExpandAllButton`, `LevelBadges`, `StyleCard`, and
  `styleImagery`. `SiteHeader` is the one header for every route except Not
  Found, on one shared content frame.
- `src/domain/ai/` is the AI contract (no UI, no network); see ADR 0011.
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
  heights as CSS variables for Compare and Evolution offsets; with
  `pinnedOnly` it publishes 0 while the element is not sticky, and
  `pinnedHeight()` does the same for the Methodology chrome. Below 500px of
  height the site header of Evolution and Methodology is static.
- `src/components/useStripScroll.ts` pages a horizontal scroller and reports
  its ends (landing strip, dossier tabs);
  `src/components/useRevealFocusBelowChrome.ts` scrolls keyboard focus out
  from under sticky chrome on Compare, where Firefox would leave it covered.
- Type and spacing floors: interface text outside renderer scenes and
  specimens is at least `0.75rem` (12px), and every route heading starts at
  `--site-page-top` below the header (`base.css`), except the dossier panel,
  which keeps its even 30px padding.

## What Must Be Preserved

- The gallery landing composition (US-019, 2026-10-07), which supersedes the
  earlier accepted landing.
- Summary-first disclosure on every route; flagged risks stay visible.
- All 13 style renderers and their local assets (PNG originals stay as
  provenance; the app serves WebP copies).
- Font Awesome icon usage.
- URL contracts: style slugs, Explorer query keys, Finder answers, Compare
  `styles` and `context`, Evolution and Methodology anchor ids.

## Open Items

1. Done 2026-12-01: the owner approved the 13 records and the Compare
   reasoning (`S3-RES-002`, `US-022`). The rule for `corroborated` project
   inferences (`US-011`) is still open, and the Evolution dataset stays under
   review.
2. Done 2026-11-28: `S3-RES-003` researched the four extended criteria for
   all 13 styles (`US-021`); approved with
   the records. The dossier word budget was settled by glance rule A in
   US-025 (owner, 2026-12-04).
3. Done 2026-12-01: `S3-FND-002`, Finder (`US-023`). The owner approved the
   three rules added during implementation.
4. Closed 2026-12-04: `S3-RPT-001`, because the source report is lost.
5. Closed 2026-11-28: the owner accepts the Font Awesome Pro kit under
   `vendor/`, the 51 Pro Light SVGs, and the editorial photos with an
   "Unknown" licence in the public repository; no action is planned.
6. US-019: the owner approved the twelve agent defaults on 2026-11-28. The
   Compare word budget was settled in US-025: specimen text is excluded
   (owner, 2026-12-04).
7. Proposed tests in `PROPOSED_TESTS.md`: the owner deferred 1-8 on
   2026-11-28; the Finder tests 9-13 are new.
