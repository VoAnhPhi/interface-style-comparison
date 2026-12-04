# Spec 3 Research Platform Initiative

## Status

Spec 3 is complete: Explorer, Dossier, Finder, Compare, Evolution, and
Methodology run on normalized research data. The owner approved the 13 research records and the
Compare reasoning on 2026-12-01 (`S3-RES-002`, `US-022`), and
Finder followed the same day (`US-023`). The Report was closed on 2026-12-04
because its source document is lost; a local AI trial (`US-024`) runs on the
dev server.

## Source

- `SPEC.md` and `SPEC2.md`: Foundation research and visual implementation.
- `SPEC3.md`: next product chapter and primary source for this initiative.
- Intake: `#14`, type `new_initiative`, lane `normal`.
- Foundation story: `US-003`.
- Spec 3 foundation story: `US-004`.

## Product Outcome

Evolve Interface Style Research from a visual research workspace into a
structured research, contextual comparison, evolution, and decision-support
system.

The product should answer:

1. What interface directions exist?
2. What defines each direction?
3. How do directions differ under the same product context?
4. Why did they evolve?
5. Which direction is a better fit for a specific product and constraint set?

## Incremental Development Rule

Spec 1 and Spec 2 are the current Foundation. Spec 3 extends that Foundation.

- Preserve the existing landing, catalog, dossier renderers, local assets, and
  accepted responsive behavior.
- Introduce normalized research and business models beside the legacy
  `DesignStyle` model.
- Migrate one style at a time through an adapter.
- Move routes to shared domain data only after the relevant data slice is
  validated.
- Do not rewrite all dossier renderers or all style data in one pass.

## Current Phase

```text
Spec 1 + Spec 2 Foundation
  US-003 complete
  P1.9 closed with a documented raster waiver
  P1.14 final browser sweep complete

Spec 3
  planning harness complete
  Sprint 01 foundation complete
  S3-DATA-003 reviewed migration complete
  S3-EXP-002 complete
  S3-DOS-001 normalized dossier sections complete
  S3-DOS-002 dossier evaluation, fit, relationships, and sources complete

Spec 3 completion pass (2026-10-04)
  S3-RES-001 research review of all 13 records complete
  S3-CMP-001 to S3-CMP-004 Compare complete
  S3-EVO-001, S3-EVO-002 Evolution complete
  S3-MET-001, S3-MET-002 Methodology complete
  S3-INT-001, S3-LND-001, S3-PERF-001, S3-ENG-001 complete
  S3-FND-001, S3-ANL-001 defined as documents
  S3-RES-002, S3-RES-003, S3-FND-002 complete
```

## Documents

- [Current state](./CURRENT_STATE.md)
- [Roadmap](./ROADMAP.md)
- [Task ledger](./TASKS.md)
- [Sprint 01](./SPRINT-01.md)
- [Domain vocabulary](./DOMAIN_VOCABULARY.md)
- [Evaluation and testing rules](./EVALUATION_AND_TESTING_RULES.md)
- [Detailed implementation plan](./IMPLEMENTATION_PLAN.md)
- [Finder rules](./FINDER_RULES.md)
- [Analytics events](./ANALYTICS_EVENTS.md)
- [Tests and proposals](./PROPOSED_TESTS.md)
- [Product contract](../spec-3-research-platform.md)
- [Foundation story](../../stories/US-004-spec-3-research-platform-foundation.md)
- [Completion pass gates](../../stories/US-017-workspace-integration-hygiene.md)

## Accepted Architecture

- Normalized Spec 3 records become the source of truth incrementally.
- A compatibility adapter keeps existing `DesignStyle` consumers and dossier
  renderers working during migration.
- All 13 styles have hand-written normalized records with verified external
  sources; they are `research-reviewed`, not yet published.
- React Router owns paths and shareable query state.
- `src/domain/research/data/evolution.ts` is the canonical evolution dataset.
- See ADR 0008, ADR 0009, and ADR 0010 under `docs/decisions/`.

## Phase 15 - Dossier Evaluation And Evidence

Task: `S3-DOS-002`.

Status: completed on 2026-08-05.

- Added six normalized evaluation criteria with reasons, strengths, risks,
  conditions, claim types, and evidence references.
- Added ten product-fit contexts without universal scores or winner fields.
- Added relationship cards with typed dossier CTAs and honest empty states for
  records that have no reviewed relationship yet.
- Added source cards with review status, local/external references, claims,
  notes, and limitations.

Proof:

- `npm test`: 10 files, 65 tests passed.
- `npm run build`: passed with only existing Vite warnings.
- Browser QA at `1280x800` and `390x844`: all sections, responsive layout,
  related CTA navigation, and incomplete-record honesty passed without overflow
  or console warnings/errors.

## Definition of Ready for Feature Implementation

Feature code may begin only when:

- US-003 closure tasks have an explicit disposition;
- taxonomy, product context, evaluation, source, and relationship vocabularies
  are accepted;
- the incremental adapter strategy is accepted;
- URL ownership and routing direction are recorded;
- Sprint 01 acceptance criteria and proof commands are agreed.

## Scope Boundary

### Spec 3 core

- Structured research domain.
- Taxonomy and evidence.
- Product contexts and evaluation logic.
- Shareable routing.
- Explorer, slug dossier, Compare, Evolution, and Methodology.
- Canonical same-context specimens.

### Spec 3 later phase

- Finder recommendation engine and UI (completed 2026-12-01).
- Full report route.

### Future

- Analytics.
- Backend persistence.
- Authentication and collaborative research editing.
- User-generated research.
- Quantitative claims presented as scientific scoring.
