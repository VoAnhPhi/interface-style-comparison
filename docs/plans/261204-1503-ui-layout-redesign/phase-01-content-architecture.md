# Phase 1: Content architecture and budgets

## Context links
- Audit: `reports/ux-audit-2026-12-04.md`; baseline `reports/baseline-446d2270.json`
- Research: `research/researcher-01-reading-patterns.md`, `research/researcher-02-interactions.md`
- Product rules: `docs/product/ui-design-style-explorer.md`, `docs/product/project-report.md`,
  `docs/product/spec-3/CURRENT_STATE.md` ("What Must Be Preserved")
- Open owner items: `docs/stories/US-021-extended-criteria-research.md` (three
  options for the dossier word budget), US-019 word guards (Compare 450,
  `/styles` 130, dossier 1,150 or 1,300)

## Overview
- Priority: P1. Effort: 12h. No product code.
- Decide what each page says first, what moves into the detail layer, and the
  numbers the redesign must hit. Hallmark (phase 2) builds against this.

## Requirements
- Every sentence of the research stays on the page or in the detail layer;
  nothing is deleted or rewritten.
- Flagged items stay on the glance layer: evaluation `requires-care` and
  `weak`, performance risk `high` or `very-high`, and product fit
  `not-recommended` and `low`, each with its risk text. <!-- Red Team: finding 8 -->
- One question per page, answered on the first screen at 1440 and 375.

## Steps
1. Inventory every content block per page from the components and data: block,
   source field, words at 1440 in three states (all closed, all open, flagged
   items open as the new default), current screen position. Run it for
   Neumorphism, Glassmorphism, Skeuomorphism, and Web 2.0 Gloss as well as
   Modern SaaS. <!-- Red Team: finding 7 -->
2. Per page write: the question; the first screen; the glance layer (drawn:
   levels, comparisons, timelines); the read layer (full reasons, strengths,
   risks, conditions, evidence, sources) and where it opens.
3. Glance-layer sentences: for each field shown on the glance layer, name the
   exact existing sentence (record field and index), never a new summary. The
   owner approves this list. <!-- Red Team: finding 6 -->
4. Detail layer: one `DetailPanel` per content type, plus a "read all" view per
   group (for example all 10 evaluation reasons in reading order) so no one
   needs 10 clicks. Panel text stays in the DOM (`hidden="until-found"` or
   rendered closed) so find-in-page and print still work. <!-- Red Team: finding 6 -->
5. Budgets, set on the heaviest style, not on Modern SaaS, with a range per
   style where flagged-heavy styles need it:

   | Page | Screens 1440 | Screens 375 | Visible words in `main` | Clicks to read all reasons |
   | --- | --- | --- | --- | --- |
   | Dossier | per style, from step 1 | per style | per style, against US-021 | 1 |
   | Evolution | 6 or fewer (draft) | 14 or fewer (draft) | from step 1 | |
   | Methodology | 6 or fewer (draft) | 12 or fewer (draft) | from step 1 | |
   | Compare (3 styles) | 4 or fewer (draft) | 9 or fewer (draft) | against US-019's 450 | 1 |
   | Finder (example) | 3 or fewer (draft) | 7 or fewer (draft) | from step 1 | |

   Plus: reading text 16px or more, 65-75 characters per line, frame depth 1
   outside renderers and specimens, the live demo on the first or second screen.
   Put US-021's three options to the owner with the measured numbers.
   <!-- Red Team: finding 7 -->
6. URLs: name the detail key and its grammar (`kind` from a fixed list, `id`
   from a per-kind set, length cap, invalid values removed with a fixed message
   that never echoes input). Decide whether Compare and Finder panels are
   deep-linked at all or open inline. <!-- Red Team: findings 1, 3 -->
7. Anchor inventory: every `/methodology#` and `/evolution#` id from
   `src/domain/research/methodology.ts` helpers and the evolution data, and
   every call site (about 46). Phase 5 keeps them working.
   <!-- Red Team: finding 12 -->
8. Owner decisions to record: dot plot for Compare and the dossier summary
   (yes or no, so phase 6 builds one visual); reading mode (what it changes
   once rails are gone, or drop it); drag-to-scroll on the style list (keep or
   drop). Measured in phase 0: a 300px mouse drag on the dossier style
   list scrolls it 15px, before and after the halo removal (likely a
   pre-existing defect; fix it if kept). <!-- Red Team: finding 13 -->
9. Write `content-architecture.md`; owner review; commit.

## Success criteria
- Owner approves the page table, the glance-sentence list, the detail and URL
  decisions, the budgets, and the US-021 option.
- Each existing content block has a destination; none is removed.
