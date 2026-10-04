# US-015 Spec 3 Methodology Contract And Route

## Status

implemented

## Lane

normal

## Product Contract

`/methodology` publishes how the research is done and where it is limited:
the workflow, the three-layer rule, every controlled value with its meaning,
comparison and specimen rules, limitations, and versioning. Every controlled
value shown elsewhere links to its definition here.

## Relevant Product Docs

- `docs/product/spec-3/EVALUATION_AND_TESTING_RULES.md`
- `docs/product/spec-3/DOMAIN_VOCABULARY.md`
- `docs/product/spec-3/TASKS.md` (`S3-MET-001`, `S3-MET-002`)

## Acceptance Criteria

- `methodology.ts` exposes stable anchor helpers and typed content for every
  section; anchors render exactly once.
- Deep links land below the sticky header with the target highlighted, on
  first load and after client navigation.
- A live dataset status panel counts records by content and review status.
- Dossier criteria, levels, product contexts, claim types, source types,
  statuses, and version labels link to their definitions.

## Validation

| Layer | Expected proof |
| --- | --- |
| E2E | Deep links, desktop table of contents, mobile contents panel, six viewports. |

## Evidence

See `US-017` for the shared gate results of the 2026-10-04 completion pass.
