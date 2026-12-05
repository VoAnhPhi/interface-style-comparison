# Spec 3 Tests

Status: groups A-K written on 2026-10-04 after the owner picked all three
layers (unit, component, end-to-end). The list below is the contract each
group pins; "Further proposals" at the end are not written yet. The project
rule is to add tests only once a feature is stable and the owner picks them.

| Group | Files |
| --- | --- |
| A, B | `src/domain/research/researchContract.test.ts`, `explorerSearch.test.ts` |
| C | `src/domain/research/comparison.test.ts`, `compareInterpretation.test.ts`, `src/components/compare/compareLabels.test.ts` |
| D | `src/components/compare/ComparePage.test.tsx` |
| E, F | `src/components/specimens/DashboardSpecimen.test.tsx`, `src/domain/research/evolution.test.ts`, `src/components/evolution/relationshipMapLayout.test.ts` |
| G, H | `src/domain/research/methodology.test.ts`, `src/routing/hash.test.ts`, `src/components/landing/landingData.test.ts`, `useLandingMotion.test.tsx`, `useLandingHashTarget.test.tsx` |
| I, K4 | `src/routing/useDocumentTitle.test.tsx`, `src/components/RouteErrorBoundary.test.tsx`, `src/components/workspace/ResearchWorkspace.test.tsx`, `src/components/dossiers/styles/ClaymorphismDossier.test.tsx` |
| J, K | `e2e/*.spec.ts` with `playwright.config.ts` (`npm run test:e2e`: Chromium runs every spec, Firefox and WebKit the `@smoke` set) |

Contracts changed on purpose while the tests were written: A3 accepts a
relationship as the citing record (source cards now list relationships too),
A4 asks for at least three sources instead of three to six, A8 keeps only its
implementation-choice half (methodology layer A allows documented facts behind
a level), A12 counts distinct sources, and B1 expects neumorphism next to
skeuomorphism for "skeuomorph".

## A. Research data contract (Vitest, `src/domain/research`)

1. Every evaluation, product-fit, and relationship evidence id resolves to a
   source of the same record (pins the validator rule with a broken fixture).
2. A local production-reference source (a `localReference`, no URL) is cited
   only by `implementation-choice` claims, never by evaluation, product-fit,
   or relationship evidence.
3. Every source is cited by at least one claim or relationship, and its
   source card lists both.
4. Each record is `published` / `approved` by the project owner (`US-022`),
   while every source and claim keeps `under-review` / `research-reviewed`;
   all of them carry `reviewedBy` and `reviewedAt`. Each record has
   at least three external https sources and one local renderer reference
   whose path exists.
5. No core evaluation or product fit is `not-evaluated` without a reason that
   names the missing evidence, and `moderate` always has a reason.
6. All ten product types appear exactly once in `productFit`; strengths,
   risks, conditions, and limitations lists hold no duplicates (they are React
   keys).
7. Relationships: `sourceStyleId` equals the record id and targets are catalog
   ids; `related-to` edges carry an interpretation note and no
   `evolutionEventId`; causal edges cite a source; causation is stored once
   (flat-design `reacted-against` skeuomorphism, the reverse is `related-to`).
8. Visual DNA levels are never backed by an `implementation-choice` claim.
9. Content hygiene: no record string contains U+2014, and no evaluation or
   product-fit text contains a percentage or a decimal rating.
10. Deliberate level changes stay pinned: `density=medium` includes
    material-fluent and flat-design and `density=high` excludes them;
    editorial-portfolio keeps density low and weight high; neo-brutalism keeps
    density medium and weight very-high; claymorphism matches era 2020s +
    density low + weight high + emerging.
11. web20-gloss identity fields stay pinned (id, slug, classification,
    maturity, readiness, aliases, legacy renderer).
12. `corroborated` evidence with fewer than two distinct sources is rejected.

## B. Explorer search (Vitest)

1. Alias searches: `neubrutalism`, `magazine-layout`, `back-office`,
   `material-design`, `soft-ui`, and `metro` each return exactly their style;
   `skeuomorph` returns skeuomorphism and neumorphism, whose definition names
   "skeuomorphic depth".
2. `frosted-glass` and `backdrop blur` match only glassmorphism across all
   searchable text.
3. A multi-word query matches only records that contain every word.

## C. Compare domain and interpretation (Vitest)

1. `parseCompareQuery`: duplicates, invalid slugs, more than three, case,
   whitespace, empty segments, repeated params, `%2C`, a missing, empty, or
   invalid context, and `context=General`.
2. `serializeCompareQuery` writes the exact canonical strings, and
   parse(serialize(x)) is stable.
3. `toggleCompareStyle`: add, remove, refuse a fourth, keep order.
4. `CONTEXT_FOCUS` covers all ten product types with core criteria, a
   rationale, and the `project-inference` claim type.
5. `buildComparison` over every pair and triple in all eleven contexts: no
   winner, best, score, percent, or digit text; every statement is
   conditional; no card pairs the "distinctive look" avoid clause with the
   "more visual expression" selective clause.
6. The general context has no product-fit row and its no-trade-off notice
   never mentions product fit; a product context names the context.
7. `not-evaluated` and `not-applicable` cells stay out of trade-offs, appear
   in missing data, and never read as moderate.
8. `formatChipName` inserts U+00AD only before "morphism" inside a word.

## D. Compare page (React Testing Library + MemoryRouter)

1. An invalid URL is replaced with the canonical one and a notice;
   `/compare/` is rewritten to `/compare`.
2. Selecting and removing push history entries; a context change replaces the
   entry; a fourth toggle is `aria-disabled` with its explanation.
3. Dismissing the notice clears the entry's state and focuses the context
   select.
4. After a removal, focus goes to the next card, the previous card, the
   heading, or the setup toggle with a visible ring.
5. Section links write no fragment and move focus to the section heading; a
   fragment deep link lands on its section on the first render only.
6. One `DashboardSpecimen` renders per selected style.

## E. Same-context specimens (Vitest)

1. The markup is identical across the 13 treatments once style hooks and
   generated ids are stripped.
2. KPI content, headings, and actions come from the canonical scenario; the
   transactions are frozen.
3. Two specimens in one tree produce no duplicate ids, and every ARIA
   reference resolves.
4. Every catalog style has a treatment; each transaction status maps to its
   own icon and text label.

## F. Evolution (Vitest)

1. `validateEvolutionDataset` passes for the dataset and rejects each rule on
   its own (ids, periods, attribution, claim rules, review metadata).
2. Timeline ordering helpers, and incoming and outgoing transitions per
   movement, including a convergence with several `from` ids.
3. `collectStyleRelationships` keeps direction and removes duplicates; the map
   layout puts a movement year before the era facet, undated styles last, and
   keeps arcs inside the map width.

## G. Methodology (Vitest)

1. One definition per vocabulary value, in vocabulary order; anchor ids are
   unique, kebab-case, and cover every helper output; the original section ids
   stay pinned.
2. Core and deferred criteria, source-type priority order, and product
   contexts that mirror `PRODUCT_CONTEXTS`.
3. `summarizeMethodologyDataset` on a mixed fixture and on an empty input.
4. `decodeHashId`: empty and `#` give null, percent-encoding is decoded, a
   malformed sequence returns the raw text.

## H. Landing (Vitest)

1. `describeLevel` maps every level and never shows "Moderate" for a missing
   or unknown value.
2. The compare teaser links to the canonical Compare URL, follows criterion
   order, and shows no numeric label.
3. The history teaser sorts, samples at most six movements, and falls back
   when the dataset is empty.
4. With reduced motion, no inline styles land on reveal targets and no
   ScrollTrigger is created.
5. `getHistoryTeaser` gives `image: null` for a movement whose only style is
   in `TEXTURE_ONLY_STYLES`.
6. `useLandingHashTarget` scrolls for a link navigation and the document's own
   load, not for back or forward; it waits for fonts up to its cap, and reader
   input cancels it.

## I. Routing and app shell (Vitest / RTL)

1. `useDocumentTitle` formats titles and restores the previous one on unmount.
2. `RouteErrorBoundary` reloads once per 30 seconds on a chunk-load error, and
   a new `resetKey` clears the error.
3. An unknown style slug renders Not Found and keeps the query string.

## J. Browser end-to-end (Playwright)

1. No horizontal overflow at 320, 360, 390, 1024, 1280, and 1440 on every
   route; the shared navigation fits one row at 320.
2. Dossier: the first Tab reaches the skip links; a section link lands the
   section below the sticky chrome, marks it, moves focus to its heading, and
   writes no fragment; the marked link follows wheel and keyboard scrolling;
   the last section stays marked when the page ends first.
3. Compare: the sticky matrix header row sits under the measured site header
   at 1440, 1024, and 720; backward Tab never hides focus; Back restores the
   reading position; the chip grid stays within seven rows at 360 and 390.
4. Evolution and Methodology: deep links land below the sticky chrome, the
   phone section bars work, and reduced motion leaves nothing hidden.
5. Landing: nothing stays hidden after scrolling to the end, ScrollTriggers
   return to zero after leaving the page, and focus rings are visible;
   rotating a phone or toggling reduced motion keeps `scrollY`; a fresh
   `/#compare` load lands on its section without extra layout shift; every Tab
   stop is fully opaque on the first frame; the closing CTA lifts on hover.
6. Dossier cards: no level badge or heading crosses its card edge at 1024,
   1280, and 1440.
7. Text in the normalized sections meets 4.5:1 in every style theme.
8. Workspace header from 921px to 1100px: the last navigation link ends
   before the search box starts.

## K. Renderer scenes

1. Geometry per renderer at 1280, 1024, and 390 (Playwright): no text crosses
   its card, no `overflow: hidden` box clips text, no two text runs intersect.
   Cover editorial (hero copy against the project facts, the gallery quote),
   minimal-clean (the workspace stays inside the dossier panel), the
   enterprise table and material board at dossier widths 318, 522, 616, 682,
   and 1162, the dark-futuristic pipeline labels, and the neumorphism,
   claymorphism, and skeuomorphism scenes.
2. A 1920px guard: the editorial copy still sits beside the project facts.
3. Enterprise table header and row columns line up in both the one-line and
   the two-line layouts.
4. Exactly one `main` on every dossier; `ClaymorphismDossier` renders its tab
   panel as a labelled `div` in both states.
5. The Modern SaaS navigation buttons keep their accessible names in the icon
   rail (1280) and the phone top bar (390).
6. The Web 2.0 search placeholder fits at 360 and 390.

## Further proposals (not written)

1. Browser: back, forward, and reload return to the reader's saved position on
   every route, fragment URLs included, in Chromium, Firefox, and WebKit
   (today a scratch script checks 26 cases across the three engines).
2. Unit: `src/routing/scrollRestoration.ts` keys positions per history entry,
   waits for a tall enough page before restoring, and stops when the reader
   scrolls.
3. Browser: an axe-core audit (WCAG 2.2 AA) of every route, as a regression
   guard for the renderer contrast and ARIA fixes.
4. Browser: catalog thumbnails never cut their label from 360px to 1440px.
5. Browser (US-020): no route scrolls sideways at 768px, added to the J1
   widths (320 and 1440 today); the header defect lived at 724-800px.
6. Browser (US-020): the dossier tabs show Next only at the start and Previous
   only at the end with a mouse, show neither with touch, and a Next press
   reveals the last section link.
7. Browser (US-020): at 812x375 the pinned chrome of Evolution and Methodology
   holds under 30% of the height, and a deep link lands below it.
8. Browser (US-020): no interface text under 12px on any route, outside the
   renderer scenes and specimens. Include open disclosures and the open
   command palette: US-020's check missed text that US-023 then fixed.
9. Unit (US-023): the Finder tests listed in `FINDER_RULES.md`, plus: a
   constraint never raises a level or puts a flagged direction ahead of an
   unflagged one with the same level and fit; every alternative differs from
   the trade-off and is never selective; every constraint and usage row
   triggers exactly as its table says.
10. Unit (US-023): `parseFinderQuery` and `serializeFinderQuery` round-trip,
    including `usage=none`, the hints, case, repeats, limits, and rejections.
11. Browser (US-023): quick clicks on Finder and Compare keep every answer,
    and Back or a header link right after a click still wins.
12. Browser (US-023): the Finder flow by keyboard: the fourth priority stays
    blocked and explained, risks show on closed rows, reload restores the
    answers, the Compare handoff matches the named directions, Back returns to
    the answers, and a broken link is corrected and explained.
13. Browser (US-023): add `/finder`, empty and with results, to the J1 route
    sweep, and extend J8 to 721-1280px so the search is checked where it
    shrinks to its icon, its contents included.
14. Unit (US-024): `estimateCostUsd` for cached, cache-written, and
    long-context requests; `answerQuestion` with a stubbed `fetch` for a valid
    answer, a refusal, an incomplete answer, a 429 quota error, and an answer
    citing an unknown id.
15. Browser (US-024): the build has no `/ask` route (it renders Not Found).
16. Browser (US-025): each page's screens at 1440 and 375 stay within its
    budget in `content-architecture.md` (from `e2e/metrics/page-metrics.mjs`).
17. Browser (US-025): frame depth 1 and reading text of 16px or more outside
    renderers and specimens, on every route.
18. CI (US-025): `e2e/metrics/sentence-check.mjs` against the build, failing
    when a research string leaves its page.
19. Browser (US-025): with reduced motion, the detail panel and the reference
    tabs open without transitions.
