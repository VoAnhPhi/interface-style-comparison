# US-014 Spec 3 Evolution Data And Route

## Status

implemented

## Lane

normal

## Product Contract

`/evolution` explains what changed in interface style history, why, and what
influenced it. History is labelled as interpretation unless a source documents
it, and undated directions are not given invented periods.

## Relevant Product Docs

- `docs/decisions/0010-canonical-evolution-dataset.md`
- `docs/product/spec-3/ROADMAP.md` (S3.6)
- `docs/product/spec-3/TASKS.md` (`S3-EVO-001`, `S3-EVO-002`)

## Acceptance Criteria

- `data/evolution.ts` holds movements, transitions, and sources; it is
  validated at module load against the catalog ids.
- Movement and transition ids are stable `/evolution#<id>` deep links.
- The page shows the timeline, transition stories, the relationship map with a
  text alternative, the taxonomy guide, and the sources.
- Claim types link to Methodology; catalog styles link to their dossiers;
  dossiers link back to their first movement.

## Validation

| Layer | Expected proof |
| --- | --- |
| Integration | `validateEvolutionDataset` returns no issues for the shipped data. |
| E2E | Deep links, map keyboard access, reduced motion, six viewports. |
| Content | Every source fetched and every documented fact checked against its source. |

## Evidence

See `US-017` for the shared gate results of the 2026-10-04 completion pass.

QA follow-up on 2026-10-04 (11 findings fixed):

- Phones get a sticky section bar; anchors land below the measured header and
  bar, and each movement card folds its characteristics and limitations.
- Relationship colors and dimmed rows meet contrast; touch no longer leaves a
  hover preview pinned, and Clear selection returns focus to the pinned dot.
- Year ranges such as "2004-2013" never break at their hyphen; phone links are
  40px targets.
- Arc ends stay on their dots after a resize, and a late font load no longer
  pulls the page back to an old anchor.
