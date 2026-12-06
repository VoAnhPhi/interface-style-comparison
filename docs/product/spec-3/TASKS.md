# Spec 3 Task Ledger

## Status Vocabulary

| Status | Meaning |
| --- | --- |
| completed | Acceptance criteria and evidence exist |
| in_progress | Work is actively selected |
| ready | Dependencies are complete and the task can be selected |
| planned | Accepted but dependencies remain |
| blocked | A named dependency or decision prevents progress |
| deferred | Explicitly outside the current development horizon |
| closed | Dropped by an owner decision; the reason is recorded and nothing is pending |

## Current Position

```text
Current sprint: Spec 3 completion pass (2026-10-04)
Active phase: none (the deferred epics wait for outside input)
Foundation closure: completed
Architecture decisions: completed (ADR 0010 adds the canonical evolution dataset)
Controlled vocabulary: completed (risk, comparison context, recommendation vocabularies landed)
Normalized research model and compatibility adapter: completed
13-style research review pass: completed (records approved by the owner 2026-12-01)
Typed routing shell: completed (/, /styles, /styles/:slug, /finder, /compare, /evolution, /methodology)
Explorer and dossier: completed
Comparison engine: completed
Evolution: completed
Methodology: completed
Landing motion and route wiring: completed
Finder: completed 2026-12-01 (US-023), rules approved by the owner the same day
Report: closed 2026-12-04 (source report lost)
Analytics: event taxonomy defined; no tracking added
US-019 declutter, gallery landing, AI contract: completed 2026-10-07, owner approved the defaults 2026-11-28
US-020 UX review fixes: completed 2026-11-28, pushed to origin/developer
US-021 extended criteria research (S3-RES-003): completed 2026-11-28, approved 2026-12-01
US-022 research approval (S3-RES-002): completed 2026-12-01
US-023 Finder (S3-FND-002): completed 2026-12-01
US-024 local AI trial (S3-AI-002): completed 2026-12-04, OpenAI gpt-6-luna
US-025 layout redesign: completed 2026-12-05, pushed to origin/developer
US-026 light SaaS landing and shared header: completed 2026-12-06, pushed to origin/developer
Next task: none; S3-AI-003 (AI online) waits for an owner decision
```

## Ledger

| ID | Epic | Feature / route | Task | Priority | Dependency | Status | Acceptance criteria |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S3-GOV-001 | Governance | Docs harness | Audit Spec 1, Spec 2, Spec 3, codebase, and durable matrix | P0 | none | completed | Baseline identifies implemented behavior, open Foundation work, and Spec 3 gaps |
| S3-GOV-002 | Governance | Docs harness | Create initiative, roadmap, task ledger, sprint plan, and product contract | P0 | S3-GOV-001 | completed | Project phase, next task, dependencies, priorities, statuses, and future scope are visible |
| F0-FLAT-001 | Foundation | `/styles`, Flat Design dossier | Reconcile Flat Design asset id, manifest record, and renderer use or documented waiver | P0 | none | completed | User-accepted code-native B2 scene is documented as a waiver for the historical planned raster asset |
| F0-SWEEP-001 | Foundation | `/styles`, all dossiers | Run P1.14 full desktop/mobile/style sweep | P0 | F0-FLAT-001 | completed | 2026-07-29 build plus Browser QA at `1280x720` and `390x844` passed for all 13 styles: selection, `Examples`, image integrity, overflow, and console checks |
| F0-CLOSE-001 | Foundation | Harness | Close US-003 or record an explicit carry-forward | P0 | F0-SWEEP-001 | completed | US-003 is complete; the durable matrix and story evidence record the final sweep |
| S3-ADR-001 | Architecture | Shared domain and data | Decide incremental domain modules, legacy adapter boundary, and source ownership | P0 | S3-GOV-002 | completed | ADR 0008 makes normalized records source of truth incrementally and preserves renderers through a normalized-first adapter |
| S3-ADR-002 | Architecture | Routing | Decide router approach, route parsing, URL ownership, and not-found behavior | P0 | S3-GOV-002 | completed | ADR 0009 accepts React Router, path/query ownership, stable slug routes, Compare URL normalization, and Not Found |
| S3-DOM-001 | Research | Taxonomy | Implement the accepted Sprint 01 controlled vocabulary | P0 | S3-ADR-001 | completed | `src/domain/research/vocabulary.ts` defines TypeScript/runtime vocabularies and structured validation; 6 Vitest tests and production build passed on 2026-07-29 |
| S3-DOM-002 | Product | Product context | Define product type separately from platform and usage context, plus canonical product records | P0 | S3-DOM-001 | completed | Ten canonical product contexts include five descriptive characteristics, separate platform/usage vocabularies, structured validation, and negative tests passed on 2026-07-30 |
| S3-DOM-003 | Product | Evaluation | Define the six core criteria, controlled levels, product fit, reasoning, risks, conditions, and evidence references | P0 | S3-DOM-001 | completed | Six-criterion completeness, criterion-specific complexity levels, product-fit levels, `not-evaluated`, required reasoning, and forbidden score fields are covered by tests passed on 2026-07-30 |
| S3-DOM-004 | Research | Evidence | Define sources, claim type, source reference, inference label, review metadata, and content status | P0 | S3-DOM-001 | completed | Sources, claims, evidence strength, review gates, dates, documented-fact requirements, interpretation labels, and broken-reference checks passed on 2026-07-30 |
| S3-DOM-005 | Research | Evolution | Define style relationships, evolution references, and transition semantics | P0 | S3-DOM-001, S3-DOM-004 | completed | Directional edges, all nine accepted relationship semantics, evidence attribution, non-causal `related-to`, evolution drivers, and unknown-target checks passed on 2026-07-30 |
| S3-SCN-001 | Product | Same-context specimens | Define Dashboard, E-commerce, and Form canonical scenarios | P0 | S3-DOM-002 | completed | Dashboard, Form, and E-commerce Product lock shared content, goals, actions, hierarchy, semantics, and task flow with deep-freeze and canonical mismatch tests |
| S3-DATA-001 | Engineering | Shared data | Create normalized research module and compatibility adapter | P0 | S3-DOM-002, S3-DOM-003, S3-DOM-004, S3-DOM-005 | completed | `ResearchStyle`, aggregate validation, normalized-first adapter, renderer-id protection, and Modern SaaS/Glassmorphism/Flat Design fixtures passed 46 tests and production build on 2026-07-30 |
| S3-DATA-002 | Research | Modern SaaS vertical slice | Normalize one complete style including evidence, evaluation, product fit, relationships, and versioning | P0 | S3-DATA-001, S3-SCN-001 | completed | Modern SaaS is the normalized source for migrated catalog fields; 12 styles retain exact legacy fallbacks; build and desktop/mobile Browser QA passed on 2026-07-30 |
| S3-DATA-003 | Research | 13-style dataset | Migrate remaining styles in reviewed batches | P0 | S3-DATA-002 | completed | 12 explicit normalized records validate with unique ids/slugs, legacy renderer mappings, source/claim references, six evaluation entries, ten product-fit entries, and honest `incomplete`/`not-reviewed` status; `npm test` passed 57 tests, build passed, and desktop/mobile smoke passed on 2026-08-02 |
| S3-DATA-004 | Engineering | Validation | Add unit checks for uniqueness, references, controlled values, completeness, compare limits, adapter precedence, and scenario invariants | P0 | S3-DATA-001 | completed | 53 tests cover aggregate completeness, references, duplicate ids/slugs, Compare normalization, scenario invariants, and adapter precedence; production build passed on 2026-07-30 |
| S3-ROUTE-001 | Engineering | All routes | Introduce typed route map and navigation shell | P0 | S3-ADR-002 | completed | React Router `7.18.2` owns `/` and `/styles`; typed helpers and Not Found exist; 56 tests, build, direct load, reload, back/forward, CTA navigation, and `1280x720`/`390x844` Browser QA passed on 2026-07-30 |
| S3-ROUTE-002 | Engineering | `/styles/:slug` | Add stable style detail URL and selection synchronization | P0 | S3-ROUTE-001, S3-DATA-002 | completed | `/styles/:slug` resolves catalog styles; selection pushes bookmarkable URLs; direct load, back, forward, mobile overflow, console logs, and unknown slug Not Found behavior passed Browser QA |
| S3-EXP-001 | UX | `/styles` | Enhance search and primary classification filter from normalized data | P1 | S3-DATA-003, S3-ROUTE-001 | completed | Normalized search covers aliases, characteristics, definitions, signals, and classifications; primary classification buttons filter the catalog; accessible empty state offers recovery; 61 tests, build, and Browser QA passed on 2026-08-02 |
| S3-EXP-002 | UX | `/styles` | Add secondary era, density, visual weight, and maturity filters with URL state | P1 | S3-EXP-001 | completed | Era, density, visual weight, maturity, search, classification, and tag filters combine; canonical URL state restores on refresh/share; invalid values recover safely; 65 tests, build, and desktop/mobile Browser QA passed on 2026-08-03 |
| S3-DOS-001 | UX | `/styles/:slug` | Render normalized Overview, Visual DNA, implementation, patterns, and same-context sections | P1 | S3-ROUTE-002, S3-DATA-002 | completed | `US-009` adds five normalized sections before the preserved renderer; desktop/mobile Browser QA, 65 tests, and build passed on 2026-08-05 |
| S3-DOS-002 | UX | `/styles/:slug` | Add evaluation, product fit, related directions, and sources | P1 | S3-DOM-003, S3-DOM-004, S3-DOM-005, S3-DOS-001 | completed | `US-010` renders six evaluations, ten product-fit contexts, evidence-backed relationship CTAs, and source/claim provenance; Browser QA, 65 tests, and build passed on 2026-08-05 |
| S3-CMP-001 | Product | Compare domain | Implement pure 2-3 style selection and query parser | P1 | S3-DATA-003, S3-ROUTE-001, S3-DATA-004 | completed | `parseCompareQuery` and `serializeCompareQuery` define outcomes for invalid, duplicate, fewer-than-two, over-limit, case, whitespace, repeated params, and invalid context (falls back to `general`); `normalizeCompareSelection` keeps its pinned behavior; browser QA on 2026-10-04 |
| S3-CMP-002 | Product | Compare domain | Implement context-aware criteria and trade-off summary | P1 | S3-CMP-001, S3-DOM-002, S3-DOM-003 | completed | `buildComparison` returns per-criterion rows, Visual DNA rows, context product fit, conditional guidance, trade-offs, missing data, and notices with no winner, score, or percentage; `CONTEXT_FOCUS` covers all 10 product types as project inference |
| S3-CMP-003 | UX | `/compare` | Build selector, URL state, at-a-glance, matrix, and decision summary | P1 | S3-CMP-002, S3-ADR-002 | completed | `/compare` restores 2-3 styles and context from the URL, normalizes invalid input with a dismissible notice, pushes history for user changes, disables a 4th style with an explanation, and renders at-a-glance, matrix (table and mobile cards), Visual DNA, and decision summary |
| S3-CMP-004 | UX | `/compare` | Add same-context Dashboard specimen comparison | P1 | S3-CMP-003, S3-SCN-001 | completed | `DashboardSpecimen` renders the frozen dashboard scenario with identical KPIs, rows, and actions in 13 visual treatments; Compare renders it per selected style; dossiers lazy-load it in Same-context |
| S3-EVO-001 | Research | Evolution data | Normalize initial movements, transitions, drivers, relationships, and sources | P2 | S3-DATA-003, S3-DOM-005 | completed | `data/evolution.ts` holds 14 movements, 13 transitions, and 19 verified sources, validated at load by `validateEvolutionDataset`; undated directions stay unplaced |
| S3-EVO-002 | UX | `/evolution` | Build timeline, transition stories, taxonomy, and dossier links | P2 | S3-EVO-001, S3-ROUTE-001 | completed | `/evolution` shows the timeline, transition stories, relationship map with a text alternative, taxonomy guide, and sources; deep links land on movements and transitions |
| S3-MET-001 | Research | Methodology contract | Publish workflow, evaluation definitions, source standards, limitations, and versioning | P2 | S3-DOM-003, S3-DOM-004 | completed | `methodology.ts` publishes the workflow, three-layer rule, criteria, levels, contexts, claim and source types, evidence strength, statuses, comparison and specimen rules, limitations, and versioning with stable anchors |
| S3-MET-002 | UX | `/methodology` | Build accessible methodology page and cross-links | P2 | S3-MET-001, S3-ROUTE-001 | completed | `/methodology` renders every definition anchor; dossier criteria, levels, product contexts, claim types, source types, statuses, and version labels link to their definitions |
| S3-RES-001 | Research | 13-style dataset | Research review of all 13 normalized records | P1 | S3-DATA-003 | completed | Each record has at least three verified external sources, labelled claims, six evaluations, ten product fits with strengths, risks, and conditions, and outgoing relationships; status is `under-review` / `research-reviewed`, never published |
| S3-RES-002 | Research | 13-style dataset | Human approval review of the research-reviewed records | P1 | S3-RES-001 | completed | A human reviewer confirms sources, levels, and flagged judgment calls, then moves records to `published` with `approved` review metadata; done 2026-12-01 in `US-022` (record-level approval; sources and claims keep their research-pass review) |
| S3-RES-003 | Research | 13-style dataset | Research the four deferred criteria (maintainability, performance risk, responsive adaptability, brand distinctiveness) for every style | P2 | S3-RES-001; owner decision 2026-11-28 (Finder ships without proxies) | completed | Each criterion has a methodology definition with its `considers` list and level scale; each of the 13 records carries all four evaluations with a level, reason, claim type, and at least one cited source, or `not-evaluated` with the missing evidence named; records stay `research-reviewed` until human approval; done 2026-11-28 in `US-021`: 52 evaluations, 58 sources, 98 claims, none not-evaluated |
| S3-INT-001 | UX | `/styles`, `/styles/:slug` | Integrate the workspace with Spec 3 routes and normalized data | P1 | S3-CMP-003, S3-EVO-002, S3-MET-002 | completed | Normalized decision rail, dossier cross-links to Compare, Evolution, and Methodology, a sticky dossier section navigation that writes no fragment, header navigation, skip links, route titles, search input keeps every keystroke, dialog focus trap, empty-state recovery; renderer scenes adapt to the dossier width through container queries in `src/styles/renderers/` |
| S3-LND-001 | UX | `/` | Landing GSAP motion and Spec 3 wiring | P1 | S3-ROUTE-001 | completed | GSAP entrance, scroll reveals, scrubbed timeline, and pointer parallax with reduced-motion and cleanup; numeric scores replaced by qualitative levels; CTAs reach real routes |
| S3-PERF-001 | Engineering | All routes | Route code splitting, CSS split, and image optimization | P1 | S3-ROUTE-001 | completed | Lazy workspace, Compare, Evolution, and Methodology routes; vendor chunks and one research chunk per data file (split in `US-021` when the single research-data chunk reached 567 kB); no chunk above 500 kB; referenced style assets served as WebP |
| S3-ENG-001 | Engineering | Tooling | Lint and typecheck scripts | P1 | none | completed | ESLint flat config with TypeScript and React hooks rules, `npm run lint` and `npm run typecheck`, Vite config with the React plugin and a watcher that ignores `vendor/` |
| S3-FND-001 | Product | Finder engine | Define matching inputs, weights, penalties, explanation, and alternative rules | P3 | S3-CMP-002, product-context validation | completed | `FINDER_RULES.md` defines inputs, internal ordinal mapping, weights, risk penalties, recommendation levels, output contract, acceptance scenario, and open questions; implemented by `S3-FND-002` |
| S3-FND-002 | UX | `/finder` | Build product-context wizard and compare handoff | P3 | S3-FND-001, S3-RES-002, S3-RES-003 | completed | Meets the output contract, URL contract, and acceptance scenario in `FINDER_RULES.md`: four steps beside live results, levels with reasons, trade-offs, risks, and alternatives but no scores, a separate group for selected surfaces, and a Compare handoff; done 2026-12-01 in `US-023` |
| S3-RPT-001 | Research | `/report` | Transform long-form report into a deep publication | P3 | normalized report pipeline | closed | Closed 2026-12-04: the owner reported on 2026-12-04 that the source report is lost; the research it was meant to feed is already in the 13 approved records |
| S3-ANL-001 | Product | Analytics | Define product events and privacy constraints | Future | mature core journeys | completed | `ANALYTICS_EVENTS.md` defines the event taxonomy and privacy constraints; no tracking code is added |
| S3-LND-002 | UX | `/` | Rebuild the landing as a style gallery (supersedes the motion scope of S3-LND-001) | P1 | US-019 shared primitives | completed | Full-bleed hero with one CTA, 13-style scroll-snap strip, facts row, no GSAP; about 110 visible words; `#directions` lands without layout shift |
| S3-DCL-001 | UX | All routes | Summary-first declutter of dossier, Compare, Explorer, Evolution, and Methodology | P1 | US-019 shared primitives | completed | Disclosures remember open state per history entry, open on deep links and for print; flagged risks stay visible; word counts recorded in US-019 |
| S3-UX-001 | UX | All routes | Fix the defects of the post-US-019 browser review (`US-020`) | P1 | S3-LND-002, S3-DCL-001 | completed | No route scrolls sideways from 320 to 1440px; no scrollbar outside the content frame; mouse-only Previous/Next on the dossier tabs; interface text at least 12px outside renderers; pinned chrome under 30% at 812x375; one shared route top spacing; 24px Compare criterion links; keyboard focus never under sticky chrome; renderer-capture thumbnails |
| S3-AI-001 | Engineering | `src/domain/ai` | AI-readiness domain contract | P2 | S3-RES-001 | completed | Deterministic grounding with unique citation ids, prompt contract, answer validation with no scores or winners; no UI, no network; ADR 0011 keeps the provider open |
| S3-AI-002 | Engineering | Server proxy | AI proxy, client service, and endpoint config | P3 | S3-AI-001, S3-RES-002, provider decision | completed | Local trial (`US-024`, 2026-12-04): the dev server holds the OpenAI key and answers `/ask` with `gpt-6-luna`; answers pass `parseResearchAnswer`; the build has no page, endpoint, or key; the owner accepted it |
| S3-AI-003 | Engineering | Hosting | Put AI Q&A online | P3 | S3-AI-002, owner decision | deferred | A hosted server-side endpoint with a spend cap and a per-visitor request limit; the production build calls it only when configured |

## Dependency Spine

```text
Foundation closure
  -> domain vocabularies
  -> normalized shared data
  -> routing and slug dossier
  -> comparison domain
  -> comparison UI
  -> evolution and methodology
  -> Finder
```
