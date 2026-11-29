# Spec 3 Finder Matching Rules

## Status

Proposed on 2026-10-04 (`S3-FND-001`); the owner answered its open questions
on 2026-11-28 (see "Owner decisions" below). This file defines the matching
contract only. The four extended criteria were researched on 2026-11-28
(`S3-RES-003`, `US-021`). `S3-FND-002` (the `/finder` UI) stays deferred until
the research-reviewed style records, extended evaluations included, are
approved (`S3-RES-002`). Nothing in this file is implemented in `src/` yet, apart from
the reserved vocabularies `RiskType`, `RiskSeverity`, and `RecommendationLevel`
in `src/domain/research/vocabulary.ts`.

## Purpose

Finder answers: "I have a product requirement but do not know which UI
direction to choose." It is a decision-support workflow, not a style quiz. It
never asks "which style do you like?" and never returns a percentage.

## Inputs

The four Finder steps map onto the accepted vocabulary
(`DOMAIN_VOCABULARY.md`). Free-form input is not accepted.

### Step 1 - Product type (required, single choice)

| SPEC3 option | Vocabulary value |
| --- | --- |
| SaaS | `saas-product` |
| Admin Dashboard | `dashboard-admin` |
| Portfolio | `portfolio` |
| E-commerce | `ecommerce` |
| Marketing Website | `marketing-landing` |
| Documentation | `documentation` |
| Mobile Product | Not a product type. Ask for the product type, then record `native-mobile` or `mobile-web` as the platform. |

`content-platform`, `consumer-product`, `enterprise-system`, and
`experimental-experience` are offered as well. Finder has no `general`
context: strong recommendations require a concrete `ProductType`.

### Step 2 - Usage context (optional, multi-choice)

`UsageContext` values. The selected product type pre-selects its
`usageContextHints` from `src/domain/research/context.ts`; the user may change
them.

### Step 3 - Priorities (optional, at most three)

| Priority | Research signal it reads |
| --- | --- |
| Accessibility | `accessibility` evaluation |
| Information density | `information-density` evaluation and Visual DNA `density` |
| Brand expression | Visual DNA `brand-expression` and `visual-expression` evaluation |
| Visual impact | `visual-expression` evaluation and Visual DNA `decoration` |
| Scalability | `scalability` evaluation |
| Fast implementation | `implementation-complexity` evaluation (lower cost reads as better) |
| Long-term maintainability | `maintainability` evaluation (researched in `S3-RES-003` before Finder ships; no proxy) |

### Step 4 - Constraints (optional, multi-choice)

| Constraint | Risk it introduces | Penalty source |
| --- | --- | --- |
| Accessibility-critical | `accessibility`, severity `critical` | `accessibility` at `requires-care` or `weak`; Visual DNA `contrast-dependency` at `high` or `very-high` |
| Data-heavy | `usability`, severity `high` | `information-density` at `requires-care` or `weak`; Visual DNA `density` at `very-low` or `low` |
| Low-end devices | `performance`, severity `high` | `performance-risk` evaluation at a high level (researched in `S3-RES-003`; no proxy) |
| Complex responsive requirements | `responsive`, severity `medium` | `implementation-complexity` at `high` or `very-high` |
| Strict brand guidelines | `visual-noise`, severity `medium` | Visual DNA `decoration` at `very-high` (the style's own identity competes with the brand) |
| Small development team | `maintainability`, severity `high` | `implementation-complexity` at `high` or `very-high` |

## Matching logic

The conceptual formula from SPEC3 section 59 stays:

```text
match = product-context fit + usage-context match + priority match
        + constraint compatibility - risk penalties
```

### Internal ordinal scale

Levels are converted to ordinals inside the matcher only. The numbers are never
rendered, logged to the UI, or exported.

| Product fit | Ordinal | Evaluation level | Ordinal |
| --- | --- | --- | --- |
| `excellent` | 4 | `very-strong` | 4 |
| `high` | 3 | `strong` | 3 |
| `medium` | 2 | `moderate` | 2 |
| `use-selectively` | 1 and the selective flag | `requires-care` | 1 |
| `low` | 0 | `weak` | 0 |
| `not-recommended` | excluded as a full-system match | `not-applicable` | ignored |
| `not-evaluated` | excluded and reported as missing data | `not-evaluated` | excluded and reported as missing data |

`implementation-complexity` reads inverted for "Fast implementation"
(`low` = 4, `medium` = 3, `high` = 1, `very-high` = 0).

### Weights

| Component | Weight |
| --- | --- |
| Product-context fit | 0.40 |
| Priority match (mean of the selected priority ordinals) | 0.30 |
| Usage-context match (share of selected usage contexts the style's fit conditions do not contradict) | 0.15 |
| Constraint compatibility | 0.15 |
| Risk penalty | `critical` -1.5, `high` -1.0, `medium` -0.5, `low` -0.25 per triggered risk |

The weights are a project choice, recorded as `project-inference`. They exist
to order candidates, not to measure quality.

### Recommendation level

| Condition | `RecommendationLevel` |
| --- | --- |
| Product fit `excellent`, no `critical` or `high` risk triggered | `very-strong-fit` |
| Product fit `excellent` or `high`, at most one `high` risk | `strong-fit` |
| Product fit `medium`, or a higher fit with conditions the user must accept | `conditional-fit` |
| Product fit `use-selectively` | `use-selectively` (offered for selected surfaces, never as the full system) |
| Product fit `low` | `low-fit` (shown only as an explained alternative) |

## Output contract

Every recommendation returns, at minimum:

- why it is recommended (reasons quoted from the evaluation and product-fit
  records, with their claim types);
- where it fits (surfaces or components, especially for `use-selectively`);
- trade-offs (what the user gives up against the next candidate);
- risks (each with `RiskType`, `RiskSeverity`, and the condition under which
  it applies);
- at least one alternative with a different trade-off;
- a "Compare these directions" handoff to
  `/compare?styles=<top two or three>&context=<productType>`;
- missing-data notes for every `not-evaluated` value the result skipped;
- the research status of each style (`under-review` records are labelled as
  research drafts).

Forbidden: percentages, "match score", "winner", "best style", decimal
ratings, or a recommendation without an explanation.

## Acceptance scenario

SPEC3 section 60, using the current research records:

```text
Product: dashboard-admin
Usage: frequent-daily-use, long-session, data-heavy
Priorities: information density, accessibility, scalability
Constraints: data-heavy, complex workflows
```

Expected ordering: Enterprise / Admin (`very-strong-fit` or `strong-fit`),
Modern SaaS (`strong-fit` or `conditional-fit`, trade-off: decorative
treatment needs control), Glassmorphism (`use-selectively`: dominant
transparency is not suitable for dense financial information, but selective
surfaces can work). The exact levels follow the records at evaluation time.

## Proposed tests (for `S3-FND-002`)

- every `ProductType` produces a non-empty ranked list or an explicit
  missing-research state;
- `not-evaluated` values never contribute to the ordering and always appear
  in missing-data notes;
- no output object contains score, percentage, winner, or best fields;
- each result includes reasons, trade-offs, risks, alternatives, and a
  Compare handoff URL that parses back to the same styles and context;
- constraint penalties change the ordering in the documented direction;
- the SPEC3 section 60 scenario orders Enterprise / Admin above Glassmorphism.

## Owner decisions (2026-11-28)

1. Weights: the weights above are accepted as the first internal ordering.
2. `use-selectively` styles never appear in the main list. They form a
   separate group below it, labelled along the lines of "Works on selected
   surfaces" (the owner's wording: "Có thể dùng cho một vài vùng"), and each
   one names the surfaces it suits.
3. Finder waits until the four deferred criteria (`maintainability`,
   `performance-risk`, `responsive-adaptability`, `brand-distinctiveness`) are
   researched for all 13 styles (`S3-RES-003`); it ships with no proxies.

## Related

- `src/domain/ai` (`S3-AI-001`) defines an AI style-advisor contract that
  overlaps Finder. A future Finder UI and advisor should share one product
  context input and the same no-score, no-winner output rules.
