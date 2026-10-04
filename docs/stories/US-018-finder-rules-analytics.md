# US-018 Finder Rules And Analytics Definition

## Status

implemented (documentation only)

## Lane

tiny

## Product Contract

Finder and analytics are defined before anything is built. Finder matching is
explainable and never shown as a percentage; analytics describes product use
and never ranks styles.

## Relevant Product Docs

- `docs/product/spec-3/FINDER_RULES.md` (`S3-FND-001`)
- `docs/product/spec-3/ANALYTICS_EVENTS.md` (`S3-ANL-001`)
- `docs/product/spec-3/ROADMAP.md` (Finder deferral rule)

## Acceptance Criteria

- Finder inputs map onto the controlled vocabulary; internal ordinals,
  weights, risk penalties, recommendation levels, the output contract, an
  acceptance scenario, and open questions are written down.
- The analytics event taxonomy and privacy constraints are written down; no
  tracking code is added.
- `S3-FND-002` (Finder UI) is blocked until a human approves the rules and the
  research records.

## Evidence

- Both documents added on 2026-10-04; `RiskType`, `RiskSeverity`,
  `ComparisonContext`, and `RecommendationLevel` landed in
  `src/domain/research/vocabulary.ts`.
