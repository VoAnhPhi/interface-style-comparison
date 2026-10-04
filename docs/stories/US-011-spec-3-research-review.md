# US-011 Spec 3 Research Review Of The 13 Styles

## Status

implemented (research-reviewed; human approval pending in `S3-RES-002`)

## Lane

normal

## Product Contract

Every normalized style record answers the six dossier questions with real
research: verified external sources, labelled claims, six core evaluations,
ten product fits with strengths, risks, and conditions, and relationships to
other catalog styles. Records stay honest about their review state: an
automated research pass is not a publication gate.

## Relevant Product Docs

- `docs/product/spec-3/DOMAIN_VOCABULARY.md`
- `docs/product/spec-3/EVALUATION_AND_TESTING_RULES.md`
- `docs/product/spec-3/TASKS.md` (`S3-RES-001`, `S3-RES-002`)
- `spec.md`, `SPEC2.md` (source copy)

## Acceptance Criteria

- Each record cites at least three external sources whose URL, title, author,
  and date were checked, plus one local renderer source used only by
  implementation-choice claims. Every source is cited by a claim or a
  relationship, and its dossier card lists both.
- Every claim carries a claim type; documented facts cite a source that states
  them; other claims carry an interpretation note.
- All six core evaluations and all ten product fits have levels, reasons,
  strengths, risks, conditions, evidence, and claim types.
- Identity, slugs, classifications, aliases, and characteristics keep the
  Explorer contract.
- Review metadata is `under-review` / `research-reviewed`; nothing is
  `published` or `approved`.

## Design Notes

- Each migrated record moved from the generated blueprint to a hand-written
  file under `src/domain/research/data/styles/`; `migrationBlueprints.ts` was
  removed.
- `validateResearchStyle` rejects evaluation and product-fit evidence ids that
  are not sources of the record.

## Judgment Calls For The Human Reviewer

- Visual DNA changes: material-fluent density high to medium and motion low to
  medium; flat-design density high to medium and motion low to medium;
  neumorphism visual weight medium to low; editorial-portfolio depth medium to
  low and decoration high to medium; neo-brutalism motion medium to low and
  surface complexity high to medium.
- Implementation complexity: neo-brutalism and neumorphism moved from high to
  medium; material-fluent stays medium (could be high when built by hand).
- Production readiness: neo-brutalism moved from prototype-only to
  use-selectively (NN/g 2025 names production uses).
- Eras: skeuomorphism adds 2010s; web20-gloss adds revival.
- Kept values that differ from SPEC2 tables: minimal-clean density medium,
  web20-gloss density low, editorial-portfolio visual weight high.
- Levels to confirm: enterprise-admin visual expression weak and portfolio
  not-recommended; web20-gloss usability moderate (reasoned, not a fallback);
  claymorphism dashboard not-recommended.
- Modern SaaS review metadata moved from `content-reviewed` to
  `research-reviewed`; its brand-expression level moved from high to medium
  after the content verification found the reason overreached its source.
- Relationship types changed after verification: glassmorphism to web20-gloss
  and material-fluent to flat-design are now `shares-principles-with` (no
  documented influence or revival).
- Evidence strength: several project-inference claims moved from
  `corroborated` to `interpretive`. Remaining project inferences labelled
  `corroborated` (modern-saas reusable-hierarchy; minimal-clean definition and
  under-signaled affordance; editorial-portfolio definition, imagery, image
  contrast; glassmorphism selective fit; neo-brutalism definition, hierarchy
  erosion, visual profile; material-fluent definition) need one consistent
  rule from the reviewer.
- Sources a human should open in a browser: the UX Collective claymorphism
  article and the Microsoft Metro blog (bot-protected for automated clients).
- Visual DNA levels: 60 of 104 level signals in ten records cite
  documented-fact claims. Methodology layer A names documented fact as the
  usual claim type for style-principle statements, so the tests allow it; the
  reviewer should confirm that a level backed by a documented principle may
  show "Claim type: Documented fact".
- Source counts: material-fluent cites eight external sources and neumorphism
  seven, after the content passes added evidence. The contract is now "at
  least three" with no upper limit.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | `dataset.test.ts` validates all 13 records and pins the honest review state; explorer tests keep alias, characteristic, and classification behavior. |
| Integration | Each record validates against the 13 catalog ids at module load. |
| E2E | Every dossier renders six evaluations, ten product fits, related directions, and sources. |
| Content | Adversarial source and claim verification across all 13 records. |

## Evidence

- Content verification on 2026-10-04: two adversarial passes fetched every
  external source and checked documented facts against their pages. No
  fabricated source or quote was found. All 30 findings (1 high: a stale
  renderer claim) were fixed, including dates
  aligned with the evolution dataset (neumorphism 2019, claymorphism
  December 2021) and lineage labels made consistent across records.
- A validator rule now rejects `corroborated` evidence with fewer than two
  sources.
- Shared gate results: see `US-017`.
