# US-012 Spec 3 Compare Domain And Route

## Status

implemented

## Lane

normal

## Product Contract

`/compare?styles=a,b[,c]&context=<product type>` compares two or three
directions in one context. The URL is the source of truth and always has one
canonical shape. Output explains when to choose each direction and never
names a winner, a best style, or a score.

## Relevant Product Docs

- `docs/product/spec-3/EVALUATION_AND_TESTING_RULES.md` (sections 2, 3, 7, 8)
- `docs/decisions/0009-routing-and-url-ownership.md`
- `docs/product/spec-3/TASKS.md` (`S3-CMP-001` to `S3-CMP-003`)

## Acceptance Criteria

- `parseCompareQuery` handles comma lists, repeated params, case, whitespace,
  empty segments, duplicates, invalid slugs, more than three styles, and an
  invalid or missing context (falls back to `general`).
- `serializeCompareQuery` writes `?styles=a,b&context=x` with literal commas
  and omits `general`; every Compare link in the app uses it.
- Normalization replaces the URL and shows a dismissible notice that names
  what changed; user changes push history so back/forward restores them.
- Below two styles the page shows an explicit selection state; a fourth style
  is disabled with the explanation "Remove a style to compare another".
- `buildComparison` returns criteria rows, Visual DNA rows, product fit for a
  concrete context, conditional guidance, trade-offs, missing data, and
  notices; `CONTEXT_FOCUS` covers all ten product types as project inference.
- The criteria matrix is a table from 720px and stacked cards below; levels use
  text plus a non-color glyph; criteria link to Methodology.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | Existing `normalizeCompareSelection` tests stay green; proposed parser and interpretation tests are listed in the completion report. |
| E2E | URL normalization cases, selection, context, back/forward, reload, 0-3 styles, all six viewports. |

## Evidence

See `US-017` for the shared gate results of the 2026-10-04 completion pass.

QA follow-up on 2026-10-04 (11 findings fixed):

- Guidance never pairs the "distinctive look" avoid clause with the "more
  visual expression" selective clause: a scan of every pair and triple in all
  eleven contexts went from 30 contradictions to 0.
- The criteria matrix header row sticks under the measured site header (64px,
  or 99px where the header wraps), and backward Tab never hides focus under it.
- Removing a direction keeps focus in the results, or returns it visibly to
  the setup toggle below two directions; dismissing the notice focuses the
  context select and clears the notice from the history entry.
- Section links write no fragment, so Back to a comparison restores the
  reading position (3567 before, 3567 after).
- `/compare/` is rewritten to `/compare`; phone chips fit seven rows at 360.
