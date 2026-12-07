# US-029 IBM Carbon As The First Design-Language Record

## Status

implemented and approved by the owner (2026-12-07), on
`feat/taxonomy-ibm-carbon`

## Lane

normal (one new research record and its renderer, inside the existing record
shape; ADR 0012 batch 1)

## Product Contract

Phase 05 of `docs/plans/261206-1533-project-completion/`, ADR 0012 (local):

- IBM Carbon is a full research record like the 13 styles, classified
  `design-language`, with Visual DNA, the six core and four extended
  evaluations, ten product fits, sources, claims, relationships, a renderer, a
  Dashboard specimen, and a renderer-captured thumbnail.
- It was `research-reviewed` until the owner approved it on 2026-12-07; it is
  now `published` and grounds the AI (ADR 0011). Sources and claims keep the
  research-pass review, as in the 13 records.
- The gallery tells a design language from a base style.

## How It Works

- Record: `src/domain/research/data/styles/ibm-carbon.ts`, registered last in
  `migratedStyles.ts`, with a legacy `DesignStyle` entry in
  `src/data/designStyles.ts`. 18 external sources retrieved 2026-12-07: 15
  pages of Carbon's own documentation and repository (themes, color, tokens,
  2x Grid, spacing, typography, motion, accessibility, data table,
  notification, v11 migration, ecosystem, Carbon for AI), IBM Plex, web.dev on
  fonts, NN/g "Design Systems 101". Two project inferences (productive
  defaults, IBM identity) carry interpretation notes. No claim about corner
  radius: Carbon publishes no shape page, so the renderer's square corners are
  an implementation choice.
- Renderer: `IbmCarbonDossier.tsx` and `src/styles/renderers/ibm-carbon.css`.
  A Carbon-like operations screen (UI shell, side nav, tabs, inline warning,
  data table with batch actions and a 40px / 32px row-height switch, form
  tile, layer stack, spacing and type scales). A theme switcher (White, Gray
  10, Gray 90, Gray 100) changes `--cds-*` values only, the point of Carbon's
  Themes page. Carbon resets apply only to `.carbon-scene`, so the reference
  tabs below keep the page's own type and color in every theme.
- Specimen: `ibm-carbon` in `DASHBOARD_SPECIMEN_STYLE_IDS`, treatment 14 in
  `specimens.css` (gray layers, square corners, Plex, 40px controls).
- Gallery: `StyleCard` takes an optional `kind`; `getGalleryStyles` sets
  "Design language" for records classified `design-language`, so Material /
  Fluent-like and IBM Carbon carry the badge. The existing Classification
  filter already has a "Design language" option, so no second kind filter was
  added; the owner chose to keep the existing filter on 2026-12-07 (ADR 0012
  amended locally).
- AI: `server/ai/ask.ts` already grounds on approved records only; its comment
  now says a record awaiting the owner is left out.
- Tests changed on purpose (catalog contract grew by one record):
  `dataset.test.ts` and `researchContract.test.ts` keep a list of ADR 0012
  entries awaiting the owner (empty after this approval) that must stay
  `research-reviewed`; `compareInterpretation.test.ts`
  expects 14 records; `ResearchWorkspace.test.tsx` reads the gallery count
  from the catalog and checks the two "Design language" badges.

## Validation

| Layer | Proof |
| --- | --- |
| Unit | 362 passed |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | `npx playwright test`: 252 passed, 10 skipped (IBM Carbon joins the contrast and card-edge loops) |
| Platform | Renderer at 1440, 1024 and 390 in White and Gray 100: no box overflows except the data table's own horizontal scroller and the shared token list; no console errors; screenshots in `~/Pictures/Claude/interface-style-comparison/ibm-carbon/` |
| Release | Not merged |

## Not Verified

- Gray 10 and Gray 90 were not screenshotted.

## Harness Delta

None.
