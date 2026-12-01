# US-021 Extended Criteria Research

## Status

implemented (2026-11-28); approved with the records on 2026-12-01, see
`US-022`, which also settles the Geist statement flagged below

## Lane

normal (research data for all 13 records plus a schema addition; no URL,
anchor, or Compare contract changes)

## Product Contract

`S3-RES-003`. The owner decided on 2026-11-28 that Finder ships without
proxies, so the four criteria that were defined but deferred are now
researched for every style:

- `maintainability`, `responsive-adaptability`, and `brand-distinctiveness`
  use the evaluation levels (very strong to weak, or not evaluated);
- `performance-risk` uses the complexity scale from low to very high, where
  higher means more risk, like implementation complexity.

Each of the 52 evaluations carries a level, a reason, strengths, risks,
conditions, cited external evidence, and a claim type. Records stay
`under-review` / `research-reviewed`; nothing is published or approved.

## Relevant Product Docs

- `docs/product/spec-3/FINDER_RULES.md` (owner decisions, no proxies)
- `docs/product/spec-3/TASKS.md` (`S3-RES-003`)
- `docs/product/spec-3/DOMAIN_VOCABULARY.md`
- `docs/stories/US-011-spec-3-research-review.md` (the core research pass)

## Acceptance Criteria

- Every record has `extendedEvaluations` with all four criteria; the
  validator rejects a missing criterion, a wrong scale, and evidence that is
  not a source of the record.
- Every evaluation cites at least one external source; no evaluation cites
  the local renderer reference.
- Every new source is cited by at least one claim; `corroborated` claims cite
  two or more sources.
- Methodology lists the four criteria as extended (not deferred), each with
  what it considers; the dataset status counts extended evaluations.
- Dossiers show ten criteria; performance risk at high or very high keeps its
  reason visible, like requires care and weak.
- Compare keeps its matrix to the six core criteria.

## Results

| Style | Maintainability | Performance risk | Responsive | Brand |
| --- | --- | --- | --- | --- |
| Modern SaaS | strong | medium | strong | moderate |
| Minimal / Clean | very strong | low | strong | requires care |
| Enterprise / Admin | very strong | low | moderate | weak |
| Editorial / Portfolio | requires care | high | requires care | strong |
| Glassmorphism | requires care | high | requires care | requires care |
| Neo-brutalism | moderate | low | moderate | strong |
| Material / Fluent-like | very strong | medium | very strong | requires care |
| Neumorphism | weak | medium | requires care | weak |
| Flat Design | strong | low | strong | moderate |
| Skeuomorphism | weak | high | weak | moderate |
| Claymorphism | requires care | high | requires care | moderate |
| Dark Futuristic | moderate | high | moderate | requires care |
| Web 2.0 Gloss | requires care | high | requires care | requires care |

No evaluation is `not-evaluated` and no style reaches very high performance
risk. 58 sources (33 distinct pages: web.dev, MDN, W3C WAI, Microsoft Learn,
Android Developers, Apple HIG, Carbon, Atlassian, Material Web, Geist, Nielsen
Norman Group, Smashing Magazine, LogRocket, Sketch) and 98 claims were added.

## Design Notes

- Domain: `EXTENDED_EVALUATION_CRITERIA`, `COST_EVALUATION_CRITERIA`, and
  `isCostEvaluationCriterion` in `vocabulary.ts`; `CostEvaluation`,
  `ExtendedEvaluationSet`, `isCostEvaluation`, and
  `validateExtendedEvaluationSet` in `evaluation.ts`; the record field
  `extendedEvaluations` in `style.ts`.
- Versions: every record moves to schema `1.1.0` (new field) and content
  `1.1.0`, updated 2026-11-28; the methodology moves to `1.1.0`. New sources
  and claims carry their own review metadata (`claude-research-pass-2026-11-28`).
- UI: the dossier Evaluation section, the Methodology criteria section and
  dataset status, and the landing facts row (now ten criteria).
- Build: the single `research-data` chunk grew to 567 kB, over the 500 kB
  budget of `S3-PERF-001`, so `vite.config.ts` now emits one chunk per data
  file (`research-<file>`); the largest is `research-evolution` at 61 kB.
- Not changed: Compare and the AI grounding still read the six core criteria.

## Method

Four research agents each covered one criterion across all 13 styles from a
shared brief (definitions, level anchors, evidence and writing rules), to keep
each scale consistent. The brief required opening every cited page; the
agents report doing so, and this was not re-checked page by page.
A merge script rejected unknown or local evidence, uncited new sources,
single-source corroborated claims, bad levels, and em dashes; it found none.
A separate agent checked five of the 98 new claims (picked at fixed positions,
at least one per criterion, not a random sample) and found all five supported
by quotes from their pages. The other 93 rest on the research agents' own
reading.

## Judgment Calls For The Human Reviewer

Levels the research flagged as close calls or inference:

- Performance risk: Dark Futuristic is high, the closest call to very high
  (animated WebGL or video backdrops would be very high); no source measures
  `backdrop-filter` cost directly, so Glassmorphism's high is inferred from
  blur paint cost and Microsoft's acrylic GPU note; Neo-brutalism's low
  assumes a zero-blur offset shadow is cheap; Enterprise / Admin's low covers
  visual effects only (large tables bring DOM-size risk from content);
  Skeuomorphism is high while its implementation complexity is very high
  (asset production, static result).
- Maintainability: Minimal / Clean at very strong rests on its small token set
  rather than a system that names the style (strong would match its
  scalability); Web 2.0 Gloss is requires care rather than weak because its
  recipe can be recoloured; Neumorphism is weak while Claymorphism is requires
  care (Smashing: clay works on any background); Material / Fluent keeps very
  strong although Material Web is in maintenance mode (recorded as a risk);
  Modern SaaS cites the Linear redesign, an external first-party production
  reference.
- Responsive adaptability: Neumorphism requires care rather than weak (layout
  reflows; touch affordance and sunlight legibility fail); Enterprise / Admin
  moderate rather than requires care (Polaris and Carbon document mobile
  fallbacks); Glassmorphism requires care although Apple uses glass across
  iPhone; Skeuomorphism weak applies to fluid layouts, not the fixed screens it
  once ran on; Neo-brutalism, Claymorphism, and Web 2.0 Gloss have no source
  about the style on mobile and rest on inference from their recipe.
- Brand distinctiveness: no style is very strong; Enterprise / Admin is weak as
  a deliberate trade-off (requires care could fit standalone products); the
  LogRocket and Sketch articles are vendor blogs typed industry analysis
  (community source is an option); Modern SaaS and Dark Futuristic apply
  LogRocket's critique of the dark, Linear-style look by inference;
  Glassmorphism, Claymorphism, Dark Futuristic, and Web 2.0 Gloss rate lower
  here than their Visual DNA brand expression, because ownability is limited
  by platform adoption, a shared vocabulary, or ties to an era.

Existing data the pass could not confirm (not changed; check in `S3-RES-002`):

- Claymorphism implementation complexity says shadow values change "per color
  and size"; Smashing ties them to element dimensions only.
- Dark Futuristic's Geist source note mentions light and dark display themes
  and quotes the grid as "a huge part" of the aesthetic; the page now reads "A
  core part" and showed no theme mention.
- Unreadable for automated clients, so not cited this pass: m3.material.io
  pages (client-rendered), web.archive.org copies of the iOS 6 and iOS 7 HIG,
  the uxdesign.cc Malewicz claymorphism article (HTTP 403). Apple HIG pages were
  read through their JSON data endpoint; their limitations say so.

## Open For The Owner

- Dossier word budget: visible words in `main` at 1440x900 with disclosures
  closed went from 1001-1247 to 1066-1495 (target 1100), because flagged
  reasons of the new criteria stay visible and the source lists grew.
  Options: accept a larger budget, collapse flagged reasons of the four
  extended criteria only, or collapse the source list.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | `npm test`: the research contract suites now walk extended evaluations (evidence resolves, no local evidence, not-evaluated names the gap, no score language) |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | `npx playwright test` (J7 contrast covers the new flagged rows) |
| Platform | Browser check of the dossier, Methodology, and landing |
| Release | Pushed to `origin/developer` on 2026-11-29 |

## Harness Delta

None.

## Evidence

Final code on `developer`, gates run 2026-11-28, browser counts 2026-11-29:

- `npm run typecheck` and `npm run lint`: exit 0.
- `npm test`: 26 files, 350 tests passed; the research contract suites walk
  the 52 extended evaluations.
- `npx playwright test` against a fresh production build: 218 passed, 10
  skipped (unchanged WebKit Tab-order and Chromium-only skips).
- `npx vite build`: no chunk above 500 kB.
- Browser: all 13 dossiers show ten criteria at 1440 and 375 with no sideways
  scroll (26 cells); three of them were also reviewed by eye; Methodology lists "Four extended criteria" and counts 52 extended
  evaluations, all with a level; the landing reads 10 criteria. Screenshots
  live outside the repository in
  `~/Pictures/Claude/interface-style-comparison/res-003/`.
