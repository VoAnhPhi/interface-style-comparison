# Phase 5: Taxonomy expansion

## Context links
- Taxonomy rule: `docs/product/project-report.md` ("Research Taxonomy Rule":
  base style, design-system language, pattern/appearance; "do not flatten
  every item into a single list of equal styles").
- Candidates: `SPEC2.md`; backlog row "Expand style taxonomy from SPEC2".
- Vocabulary: `STYLE_CLASSIFICATIONS` in `src/domain/research/vocabulary.ts`
  already has `design-language` and `interface-pattern`.
- Research pipeline: `US-011`, `US-021`, `US-022` (sources, claims, review,
  owner approval); data ownership ADR 0008; URLs ADR 0009; evolution ADR 0010
  (the dataset already has an "Apple Liquid Glass" movement).

## Overview
- Priority: P3. Effort: 52h (ADR 6h, model and validation 8h, research 24h,
  UI 14h). Branches: `docs/adr-0012-taxonomy`, then `feat/taxonomy-languages`
  and `feat/taxonomy-patterns`. Stories `US-030` (ADR and model) and `US-031`
  (records and UI).
- Add the two design-system languages and four patterns the research names,
  without pretending a pattern is a style: a reader should see what kind of
  decision each one is.

## Owner decisions, 2026-12-07 (these replace the recommendations below)

- Record shape: **all six are full research records**, like the 13 styles
  (Visual DNA, ten evaluations, ten product fits, sources, claims, a
  renderer). No lighter `PatternRecord`; patterns are classified
  `interface-pattern` and evaluated like any style.
- Scope: **all six in this round** (IBM Carbon, Apple HIG / Liquid Glass,
  Bento Grid, Corporate Memphis, Aurora / Mesh Gradient, Monochrome / Swiss).
- Placement: design languages join the Styles gallery with a label and a
  filter; patterns get `/patterns` and `/patterns/:slug`, and each dossier
  lists the patterns that layer onto it.

## Owner decisions (as first proposed)
1. Record shape. Recommended:
   - **Design-system languages** (Apple HIG / Liquid Glass, IBM Carbon) are
     full research records like Material / Fluent-like: definition, Visual DNA,
     all ten evaluations, ten product fits, sources, a renderer. They change a
     whole system, so the same questions apply.
   - **Patterns** (Bento Grid, Corporate Memphis, Aurora / Mesh Gradient,
     Monochrome / Swiss) get a lighter `PatternRecord`: definition, where it
     works and where it breaks, which base styles it layers onto (with a
     reason each), risks (accessibility, density), sources, and a small
     specimen. No product-fit levels and no evaluation levels: a background
     treatment cannot be "excellent for SaaS" on its own.
2. Which entries first. Recommended: IBM Carbon and Bento Grid (the clearest
   sources and the most asked-about), then the rest.
3. Where they appear. Recommended: languages join the Styles gallery with a
   "Design language" tag and a filter; patterns get their own `/patterns` list
   and `/patterns/:slug` page, and each base-style dossier lists the patterns
   that layer onto it.

## Requirements
- ADR 0012 records the three levels, the record shapes, the URLs, and how a
  pattern relates to base styles; it amends ADR 0008 and ADR 0009 where needed.
- No score, ranking, winner, or "trending" language; patterns say where they
  help and where they hurt, with sources.
- Every new record goes through the same review: `research-reviewed`, then the
  owner's approval, before it shows as approved anywhere (AI grounding uses
  approved records only).
- Existing URLs, anchors, and the 13 records are unchanged.
- Apple HIG / Liquid Glass links to the existing "Apple Liquid Glass"
  movement in Evolution instead of duplicating it.

## Steps
1. ADR 0012 (`docs/decisions/0012-three-level-taxonomy.md`) from
   `docs/templates/decision.md`; add the decision row with
   `scripts/bin/harness-cli decision add`. Owner approves before step 2.
2. Model: `PatternRecord` type and validator next to `style.ts`; a
   `layersOnto: { styleId, reason, sourceIds }[]` relation; catalog exports;
   vocabulary for pattern risks if the existing risk vocabulary does not fit.
   Unit validation follows the existing `validate*` pattern.
3. Research, one record per batch, each with at least three verified external
   sources (official design-system docs first: Carbon, Apple HIG; then NN/g,
   design press for patterns), labelled claims, and limitations. Sentence
   check and contract tests run on each batch.
4. Renderers and specimens: a renderer for each language (same scene contract
   as the 13), a small specimen per pattern applied over one or two base
   styles; captures for gallery thumbnails with
   `scripts/capture-style-thumbnails.mjs`.
5. UI: gallery tag and filter for languages; `/patterns` and
   `/patterns/:slug`; "Patterns that layer onto this style" on dossiers;
   Methodology explains the three levels; routes and Explorer search updated.
6. Owner review of each record (the `US-022` approval flow), then publish.

## Todo
- [x] Owner decisions: record shape, first entries, placement (2026-12-07)
- [x] ADR 0012 written, decision row added, approved (2026-12-07)
- [x] ~~`PatternRecord` model~~ not needed: the owner chose one record shape
- [x] IBM Carbon record, renderer, specimen, thumbnail, gallery label
      (`US-029`); approved by the owner 2026-12-07, existing Classification
      filter kept instead of a second kind filter
- [x] Apple HIG / Liquid Glass record, renderer, specimen, thumbnail, Evolution
      link (`US-030`); approved by the owner 2026-12-08, Compare chips kept
      ungrouped
- [ ] Research: Bento Grid, Corporate Memphis,
      Aurora / Mesh Gradient, Monochrome / Swiss (one at a time, each
      reviewed by the owner before the next)
- [ ] `/patterns`, "Patterns that layer onto this style", Methodology section
      (with the first pattern)
- [ ] Owner approval of each record

## Success criteria
- A reader can tell from any page whether an entry is a base style, a design
  language, or a pattern.
- Every new record validates and carries at least three verified sources.
- The 13 existing dossiers, Compare, Finder and Evolution behave as before
  (full E2E green).

## Risks
- Scope: six records is the size of `US-021`. Batch 1 alone is a shippable
  slice.
- Apple's material is partly under its own terms; quote and link, do not copy
  imagery into the repo.
- Finder: languages with product fits would change Finder results; decide in
  the ADR whether they join the Finder at once or after approval.

## Proposed tests (owner picks)
- Unit: `PatternRecord` validation (missing sources, unknown `styleId` in
  `layersOnto`); catalog contract for the new kinds.
- E2E: `/patterns/:slug` renders; a dossier lists its patterns; the gallery
  filter shows languages only.
