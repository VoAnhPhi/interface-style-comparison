# US-013 Spec 3 Same-Context Dashboard Specimens

## Status

implemented

## Lane

normal

## Product Contract

The same business dashboard (the frozen `dashboard` canonical scenario) is
rendered in each of the 13 visual directions. Content, data, tasks, order, and
semantics are identical; only typography, color, surfaces, borders, radius,
shadow, spacing, decoration, and subtle motion change.

## Relevant Product Docs

- `docs/product/spec-3/EVALUATION_AND_TESTING_RULES.md` (section 3)
- `docs/product/spec-3/TASKS.md` (`S3-CMP-004`)

## Acceptance Criteria

- `DashboardSpecimen` renders the scenario KPIs exactly, one shared
  transaction table, the date range and filter controls, and the inspect
  action, with ids from `useId` so several specimens can share a page.
- 13 treatments keyed by `data-style`; each is recognisable as its style.
- Container queries adapt the specimen from about 280px to 640px wide; text
  never clips; every variant meets WCAG AA text contrast.
- Compare renders one specimen per selected style; dossiers lazy-load the
  specimen for their own style.

## Validation

| Layer | Expected proof |
| --- | --- |
| E2E | Identical specimen text across selected styles in Compare; overflow, contrast, keyboard order, and reduced motion per treatment. |

## Evidence

See `US-017` for the shared gate results of the 2026-10-04 completion pass.
