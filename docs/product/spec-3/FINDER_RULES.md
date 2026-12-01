# Spec 3 Finder Matching Rules

## Status

Implemented on 2026-12-01 (`S3-FND-002`, `US-023`): the matcher is
`src/domain/research/finder.ts` and the page is `/finder`
(`src/components/finder`).

The rules were proposed on 2026-10-04 (`S3-FND-001`). The owner answered the
open questions on 2026-11-28 and chose the page layout and the two updated
constraint rules on 2026-12-01 (see "Owner decisions" below). The same day the
owner approved the three rules added during implementation to fill gaps:
usage conflicts, trade-offs and alternatives, and the platform as a note only.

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
| Mobile Product | Not a product type. Ask for the product type, then record `native-mobile` or `mobile-web` as the platform. The platform adds each direction's `responsive-adaptability` level as a note and never changes the matching. |

`content-platform`, `consumer-product`, `enterprise-system`, and
`experimental-experience` are offered as well. Finder has no `general`
context: strong recommendations require a concrete `ProductType`.

### Step 2 - Usage context (optional, multi-choice)

`UsageContext` values. The selected product type pre-selects its
`usageContextHints` from `src/domain/research/context.ts`; the user may change
them. Choosing another product type starts again from its own hints and keeps
the platform, priorities, and constraints.

### Step 3 - Priorities (optional, at most three)

| Priority | Research signal it reads |
| --- | --- |
| Accessibility | `accessibility` evaluation |
| Information density | `information-density` evaluation and Visual DNA `density` |
| Brand expression | Visual DNA `brand-expression` and `visual-expression` evaluation |
| Visual impact | `visual-expression` evaluation and Visual DNA `decoration` |
| Scalability | `scalability` evaluation |
| Fast implementation | `implementation-complexity` evaluation (lower cost reads as better) |
| Long-term maintainability | `maintainability` evaluation (no proxy) |

### Step 4 - Constraints (optional, multi-choice)

Any one listed source triggers the risk, once per constraint.

| Constraint | Risk it introduces | Penalty source |
| --- | --- | --- |
| Accessibility-critical | `accessibility`, severity `critical` | `accessibility` at `requires-care` or `weak`; Visual DNA `contrast-dependency` at `high` or `very-high` |
| Data-heavy | `usability`, severity `high` | `information-density` at `requires-care` or `weak`; Visual DNA `density` at `very-low` or `low` |
| Low-end devices | `performance`, severity `high` | `performance-risk` at `high` or `very-high` (no proxy) |
| Complex responsive requirements | `responsive`, severity `medium` | `responsive-adaptability` at `requires-care` or `weak` |
| Strict brand guidelines | `visual-noise`, severity `medium` | Visual DNA `decoration` at `very-high` (the style's own identity competes with the brand) |
| Small development team | `maintainability`, severity `high` | `maintainability` at `requires-care` or `weak`; `implementation-complexity` at `high` or `very-high` |

Complex responsive requirements and small development team first read only
`implementation-complexity`. The owner chose the sources above on 2026-12-01,
once the extended criteria were researched.

## Matching logic

The conceptual formula from SPEC3 section 59 stays:

```text
match = product-context fit + usage-context match + priority match
        + constraint compatibility - risk penalties
```

The recommendation level always comes first: the formula only orders
directions that share a level, and equal directions keep the catalog order.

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
| `not-recommended` | listed separately with its reason, never matched | `not-applicable` | ignored |
| `not-evaluated` | excluded and reported as missing data | `not-evaluated` | excluded and reported as missing data |

`implementation-complexity` reads inverted for "Fast implementation"
(`low` = 4, `medium` = 3, `high` = 1, `very-high` = 0). Visual DNA levels read
`very-low` = 0 to `very-high` = 4. A priority that reads several signals uses
their mean, and a mean of 3 or more counts as supporting that priority.

### Weights

| Component | Weight |
| --- | --- |
| Product-context fit | 0.40 |
| Priority match (mean of the selected priority ordinals) | 0.30 |
| Usage-context match: 4 x the share of assessed usage contexts with no conflict | 0.15 |
| Constraint compatibility: 4 x the share of assessed constraints that raise no risk | 0.15 |
| Risk penalty | `critical` -1.5, `high` -1.0, `medium` -0.5, `low` -0.25 per triggered risk |

The weights are a project choice, recorded as `project-inference`. They exist
to order candidates, not to measure quality.

A step without answers is left out. A check is assessed when at least one of
its sources has a level. A component the research cannot assess is left out
too, and the others are scaled up to the same total weight, so missing
research neither helps nor hurts. With complete data this is the plain
weighted sum.

### Usage conflicts

The rules first compared usage with each record's fit conditions. Those are
prose and cannot be matched reliably, so each usage context reads the
evaluated criteria it depends on. It conflicts when any of them is at
`requires-care` or `weak`. A conflict lowers the order inside a level and is
shown on the direction; it never changes the level.

| Usage context | Criteria it reads |
| --- | --- |
| Frequent daily use, long session, short session, task-heavy | `usability` |
| Data-heavy | `information-density` |
| Transactional | `usability`, `accessibility` |
| Content reading, accessibility-critical | `accessibility` |
| Brand discovery | `visual-expression` |

### Recommendation level

| Condition | `RecommendationLevel` |
| --- | --- |
| Product fit `excellent`, no `critical` or `high` risk triggered | `very-strong-fit` |
| Product fit `excellent` with one `high` risk, or `high` with at most one, and no `critical` risk | `strong-fit` |
| Product fit `medium`, or a higher fit with a `critical` risk or two or more `high` risks | `conditional-fit` |
| Product fit `use-selectively` | `use-selectively` (offered for selected surfaces, never as the full system) |
| Product fit `low` | `low-fit` (shown only as an explained alternative) |

Constraints can lower a level, never raise it, and the direction says when
they did.

### Trade-offs and alternatives

- Both compare all ten criteria with the ranking Compare uses
  (`getHeadroomRank`). The chosen priorities come first, then the product
  context's focus criteria, then the rest.
- The trade-off is against the next direction in the main list (the one
  before, for the last). Selective and low-fit directions are read against
  the first main direction.
- The alternative leads on at least one criterion the trade-off does not name,
  whenever one exists. It comes from the main or low-fit list, never from the
  selective group, because it has to be able to carry the full system.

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
  `/compare?styles=<top two or three>&context=<productType>`: the first three
  main directions, or two filled from the low-fit and selective groups when
  the main list is shorter than two;
- missing-data notes for every `not-evaluated` value the result skipped;
- the research status of each style (`under-review` records are labelled as
  research drafts).

Forbidden: percentages, "match score", "winner", "best style", decimal
ratings, or a recommendation without an explanation.

The page shows the first three directions in full and the rest as rows.
Triggered risks stay visible while a row is closed. Directions for selected
surfaces, low fit, and not recommended each have their own section.

## URL contract

```text
/finder?product=&platform=&usage=&priorities=&constraints=
```

- `product` is required; without it the page is empty and every other
  parameter is removed with an explanation.
- Values are vocabulary values, comma-separated, always written in vocabulary
  order.
- `usage` is left out while it equals the product's own hints; `usage=none`
  means the reader cleared them.
- Unsupported values and values over a limit are removed, and the page says
  which and why. `/finder/` and other spellings become `/finder`.
- Every answer replaces the history entry, so one Back leaves Finder. The URL
  stays shareable and survives a reload.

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

Result on the approved records (2026-12-01). "Complex workflows" is not a
constraint value, so the run adds the task-heavy usage context instead:
Enterprise / Admin very strong; Material / Fluent-like strong; Minimal / Clean,
Modern SaaS, Dark Futuristic, and Flat Design conditional; Glassmorphism on
selected surfaces; six styles not recommended.

## Proposed tests (not written)

`PROPOSED_TESTS.md` also lists the page and URL tests.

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

## Owner decisions (2026-12-01)

1. Layout: the four steps beside results that update at once; on a phone the
   results follow the steps.
2. Complex responsive requirements read `responsive-adaptability`. A small
   team is at risk when `maintainability` needs care or
   `implementation-complexity` is high.
3. Usage conflicts follow the table above. They can lower the order inside a
   level, never the level.
4. Trade-offs and alternatives compare all ten criteria, and an alternative
   never comes from the selected-surfaces group.
5. The mobile platform only adds a responsive note; it never changes the
   match.

## Related

- `src/domain/ai` (`S3-AI-001`) defines an AI style-advisor contract that
  overlaps Finder. Both take the same answers (`FinderAnswers`, priorities,
  constraints, and the three-priority limit) and follow the same no-score,
  no-winner output rules. The advisor prompt quotes only the general rules
  above, which did not change, so `PROMPT_VERSION` stays `advisor-v1`.
