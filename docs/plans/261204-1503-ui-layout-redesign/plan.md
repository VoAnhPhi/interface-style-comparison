---
title: "UI layout redesign of all eight pages"
description: "Rebuild the reading layout and the visual system so each page gives its key insight at a glance and the full research text on demand."
status: pending
priority: P1
effort: 140h
branch: feat/layout-redesign
tags: [frontend, feature, ux, design-system]
blockedBy: []
blocks: []
created: 2026-12-04
---

# UI layout redesign of all eight pages

## Overview

The owner finds every page crammed: readers cannot retain what they read. The
/ux audit of 2026-12-04 (`reports/ux-audit-2026-12-04.md`) puts numbers on it:
a dossier is 11-12 screens at 1440px and 22-30 at phone widths, with 53
headings, 64 disclosures, and 28 rows of "label + level badge + chevron"; the
live style demo starts 8 screens down; Evolution is 15 screens (45 at 320px);
Methodology has 106 disclosures; a blue ring follows the mouse on the
workspace route.

Owner decisions (2026-12-04):

- Reader: people who love UI and layout, reading to learn.
- Keep every sentence of the research. Text may move into a detail layer; it
  is not shortened or rewritten (Hallmark stamp `copy: verbatim`).
- Refresh the whole look: colour, type, style, through `/hallmark redesign`,
  which the owner types (phase 2).
- Scope: expanded. Stretch items (phase 8) can be dropped without touching
  phases 0-7.
- Red team: all 15 findings applied (see below).

## Principles every phase follows

1. One page, one question. The first screen answers it.
2. Glance layer, then read layer. Levels and comparisons are drawn; reasons,
   evidence, and sources open on demand in one detail surface, with a "read
   all" view so no group needs one click per item.
3. One frame deep. A card never sits inside a card; renderers and specimens
   are the only framed objects inside a section (also Hallmark Floor rule 11).
4. Reading ergonomics: body 16-18px, line height 1.5-1.75, 65-75 characters per
   line (ui-ux-pro-max: Typography / Line Length, Line Height, Readable Font
   Size).
5. Nothing the research flags is hidden: evaluation `requires-care` and
   `weak`, performance risk `high` or `very-high`, and product fit
   `not-recommended` and `low` stay on the glance layer with their risk text;
   every level links to its Methodology definition; no scores, percentages,
   rankings, or winners.
6. URLs stay the contract: style slugs, Explorer, Finder, and Compare query
   keys, Evolution and Methodology anchors keep working; an open detail item
   is in the URL, Back closes it, and Close never leaves the site.
7. Renderers and specimens keep their own styling, frozen to literal values
   before any token changes.
8. Every phase ends shippable: committed on `feat/layout-redesign` after its
   owner gate, unmigrated pages still on today's tokens.
9. Every page phase ends with a measured before/after against
   `reports/baseline-446d2270.json` (same script) and an owner review of
   screenshots.

## Phases

| Phase | Name | Status |
|-------|------|--------|
| 0 | [Quick wins and measurement baseline](./phase-00-quick-wins.md) | Completed 2026-12-04 (`91f3e142`..`aa5b1758`) |
| 1 | [Content architecture and budgets](./phase-01-content-architecture.md) | Completed 2026-12-04 ([decisions](./content-architecture.md)) |
| 2 | [Hallmark redesign set-up and direction](./phase-02-visual-direction.md) | Completed 2026-12-04 ([Hum, approved](./visual-direction.md)) |
| 3 | [Tokens, chrome, specimen freeze, detail mechanism](./phase-03-design-system.md) | Completed 2026-12-04 (chrome; detail mechanism moved to phase 4 step 0) |
| 4 | [Dossier](./phase-04-dossier.md) | Completed 2026-12-05 (owner approved; 375 budget raised to 19) |
| 5 | [Evolution and Methodology](./phase-05-evolution-methodology.md) | Completed 2026-12-05 (owner approved; budgets raised to 7.5/20 and 7/18) |
| 6 | [Compare and Finder](./phase-06-compare-finder.md) | Completed 2026-12-05 (owner approved; budgets raised to Compare 5/15, Finder 3.5/9) |
| 7 | [Landing, Styles, Not Found, Ask](./phase-07-entry-pages.md) | Completed 2026-12-05 (owner approved) |
| 8 | [Stretch](./phase-08-stretch.md) | Closed 2026-12-05 (owner: no item built) |
| 9 | [Verification, tests, and documentation](./phase-09-verification.md) | Completed 2026-12-05 (merge into `developer` waits for the owner) |

Order: 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9. Effort: 6 + 12 + 8 + 16 + 26 +
18 + 18 + 10 + 12 + 14 = 140h.

## Owner gates

| After | The owner approves |
| --- | --- |
| Phase 0 | Halo gone, live demo near the top, 16px reading text, in the browser |
| Phase 1 | Page table, glance-sentence list, detail and URL decisions, budgets, the US-021 option, dot plot and reading mode yes or no |
| Phase 2 | One of Hallmark's three dealt themes, and its Files row |
| Phase 3 | The chrome; unmigrated pages unchanged; specimens unchanged |
| Phases 4-7 | Each page at 1440 and 375 with before/after numbers |
| Phase 8 | Which stretch items ship |
| Phase 9 | Merging `feat/layout-redesign` into `developer` and pushing |

## Red Team Review (2026-12-04)

Four reviewers (Assumption Destroyer, Failure Mode Analyst, Scope & Complexity
Critic, Security Adversary) returned 34 findings; merged into 15; all accepted
by the owner.

| # | Severity | Finding | Applied in |
| --- | --- | --- | --- |
| 1 | Critical | `?detail=` stripped by the Explorer, Compare, and Finder canonicalisers; strict parsing needed | Phases 1, 3, 6 |
| 2 | Critical | No commit until phase 9; phase 3 repainted every page at once | Plan, phases 0, 3 |
| 3 | High | Panel history contract incomplete (switch, direct visit, scroll on Back, Escape, Android Back, breakpoint) | Phases 3, 6 |
| 4 | High | Specimens inherit product tokens; renderer widths; capture script | Phases 3, 4 |
| 5 | High | Measurement script not in the repo; baseline on the dev server | Phases 0, 9 |
| 6 | High | Panel recreates one-click-per-item; find-in-page; no sentence check | Phases 1, 4, 9 |
| 7 | High | Budgets conflict with risk-first on flagged-heavy styles; no word column; US-021 options unanswered | Phase 1 |
| 8 | High | Product-fit warnings would be hidden | Principle 5, phases 1, 4 |
| 9 | High | Phase 2 misdescribed Hallmark's `redesign` verb | Phase 2 rewritten |
| 10 | High | Halo and demo position waited about 40 hours | Phase 0 added |
| 11 | High | Eight components built on a sample page before any consumer | Phase 3 narrowed, phase 4 |
| 12 | High | Sub-pages for Methodology and Evolution needed a redirect layer for 46 links | Phase 5 |
| 13 | Medium | Stretch phase held core work and a late dot-plot decision | Phases 1, 3, 8 |
| 14 | Medium | Too few tests per phase; no Finder spec; stale preview reuse | Phases 0, 3-6, 9 |
| 15 | High | Dev AI endpoint answered cross-site requests (pre-existing) | Fixed in `server/ai/devServer.ts` on 2026-12-04; dist gate in phase 9 |

## Validation Log

### Session 1 - 2026-12-04
**Trigger:** `/make-plan --hard` validation step, after the red team.
**Questions asked:** 4

1. **[Risks]** The dev AI endpoint fix is done but not committed. How to handle it?
   - Options: commit and push now | commit only | with phase 0
   - **Answer:** with phase 0
2. **[Architecture]** Work on `feat/layout-redesign`, one commit per approved phase, merged into `developer` only with the owner's word?
   - Options: own branch, commit per phase | straight on `developer` | own branch, push each phase
   - **Answer:** own branch, commit per phase (no push per phase)
3. **[Assumptions]** Exception to the no-new-tests rule: one E2E spec for the detail round-trip in phase 3?
   - Options: allow this one test | keep the rule
   - **Answer:** allow this one test
4. **[Scope]** `docs/plans` is ignored by git. Keep the plan local or track it?
   - Options: track it on the new branch | keep local
   - **Answer:** track it as the branch's first commit (`.gitignore` now keeps `docs/plans/`)

## Cross-plan dependencies

None: no other plan exists in `docs/plans/`.

## Evidence

- `reports/ux-audit-2026-12-04.md` (baseline numbers)
- `research/researcher-01-reading-patterns.md`
- `research/researcher-02-interactions.md`
