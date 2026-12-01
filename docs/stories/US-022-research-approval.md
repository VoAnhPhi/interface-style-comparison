# US-022 Research Approval

## Status

implemented (2026-12-01)

## Lane

normal (review metadata on all 13 records, one sourced correction, and the
copy that described the records as unapproved)

## Product Contract

`S3-RES-002`. On 2026-12-01 the project owner confirmed, after looking
through them, that two things are approved:

- the research records of all 13 styles, extended evaluations included;
- the Compare reasoning: `CONTEXT_FOCUS`, which picks the criteria and Visual
  DNA dimensions each of the ten product contexts emphasises.

The approval covers each record as a whole and the levels as they stood. It is
not a claim that the owner opened every source or checked every claim.

## What Changed

- Each record's own review is `published` / `approved`, reviewed by
  `project-owner` on 2026-12-01 (a role, not a name, because the repository is
  public). Dossiers read "Approved", and Compare no longer shows its
  unpublished-records notice.
- Every source and claim keeps `under-review` / `research-reviewed` with the
  research pass and date that checked it.
- The Methodology limitation and the AI grounding note say what approval
  covers. The limitation now names the latest AI-assisted pass, 2026-11-28; it
  still said 2026-10-04. Methodology version 1.1.1.
- `CONTEXT_FOCUS` stays `project-inference`: approval makes it the project's
  accepted reasoning, not an external standard.
- The Evolution dataset has its own review and was not part of this approval;
  it stays under review.

## Flagged Data

Two statements were left for this review. Both pages were read again on
2026-12-01.

- Corrected, Dark Futuristic (content 1.1.1). Geist's introduction calls the
  grid "A core part of the Vercel aesthetic". It does not mention display
  themes and does not say its typefaces are designed for developers and
  designers. The source note, the `dark-futuristic-grid-and-mono` claim, and
  the Modern SaaS relationship now say only what the pages say. The
  relationship cites Geist's Grid page, which asks teams to "Confirm guide
  contrast on both themes". This wording was corrected after the owner's
  approval; no level changed.
- Kept, Claymorphism. "Shadow sets tuned per color and size" is a project
  inference. Smashing Magazine ties shadow values to "the design and element
  dimensions" and neither states nor rules out color. The record's other
  source, the Malewicz article, blocks automated readers, so whether it
  supports the color part is still unconfirmed.

## Not Settled By This Approval

- One rule for when a project inference may be labelled `corroborated`
  (`US-011`). The current labels are approved as they stand.
- The dossier and Compare word budgets (`US-021`, `US-019`).
- Independent checking of the research: five of the 98 claims added in
  `US-021` were checked by a separate agent.

## Acceptance Criteria

- All 13 records validate as `published` / `approved` with a reviewer and date.
- No source or claim is marked approved.
- All 13 dossiers show "Approved" and no draft label.
- Evolution still reads "Under review".

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | `dataset.test.ts` and `researchContract.test.ts` pin the approved record and the unchanged source and claim reviews (contract changed on purpose) |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | `npx playwright test` |
| Platform | Browser check of all 13 dossiers at 1440 and 375, Compare, Methodology, and Evolution |
| Release | Committed on `developer` with `US-023`, 2026-12-01 |

## Harness Delta

None.

## Evidence

Gates on the final code, 2026-12-01:

- `npm run typecheck` and `npm run lint`: exit 0.
- `npm test`: 26 files, 350 tests passed.
- `npx playwright test` (builds first): 218 passed, 10 skipped.
- Browser: all 13 dossiers at 1440 and 375 (26 cells) show "Approved", no
  draft label, and no sideways scroll. Compare was checked with one pair of
  styles and shows no unpublished notice. Methodology counts 13 published and
  13 approved. Evolution still reads "Under review". No console errors.
