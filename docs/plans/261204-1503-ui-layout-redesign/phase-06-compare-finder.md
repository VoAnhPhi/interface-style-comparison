# Phase 6: Compare and Finder

## Context links
- Audit: Compare 5.6 screens at 1440, 13.3 at 375; 35% of reading words in
  lines over 80 characters. Finder 3.4 screens at 1440, 8.6 at 375.
- Files: `src/components/compare/*`, `src/styles/compare.css` (1,779 lines);
  `src/components/finder/*`, `src/styles/finder.css`. Finder loads
  `compare.css`: scope overrides by selector, never by load order.
- Unit suites: `ComparePage.test.tsx` (531 lines), `comparison.test.ts`
  (exact `canonicalSearch` strings), `compareInterpretation.test.ts`,
  `compareLabels.test.ts`. E2E: `compare`. Finder has no spec.
  <!-- Red Team: finding 14 -->

## Overview
- Priority: P2. Effort: 18h.

## Compare target
- Small multiples: the same level strip per style, rows aligned, never in tabs.
  No dot plot (owner, phase 1).
- Specimens: one frame each.
- Reasons: inline expansion (owner, phase 1); no URL key on Compare.

## Finder target
- Answers beside results; results as strips plus the approved sentences; full
  reasons, trade-offs, conditions inline (owner, phase 1).
- History: Finder keeps "every answer replaces the entry, one Back leaves
  Finder"; inline expansion keeps that without any history change.

## Checks standing in for missing Finder tests
- Scripted on the real page in Chromium, Firefox, WebKit: quick clicks at 0-250ms
  keep every answer (the US-023 script), inline reasons open and close by
  keyboard, one Back leaves Finder, reload restores the answers.

## Result (2026-12-05; owner approved the same day)

Built:
- `CompareMatrix`: the criteria matrix's table (wide) and cards (phones), the inline "Why"
  per row, and "Show all reasons", shared by Criteria and Visual DNA. Visual DNA is now rows
  aligned across the styles (the same meter in each style's column), replacing eight cards.
- Hum on `.cmp-page` (Compare, Finder, and the dev-only Ask page): palette, Chillax heads,
  DM Sans text, the owner's radii, weights 500/600, no tracked capitals.
- Matrix rows: name, tags, and "Why" on one line where they fit. Decision summary: no box
  inside a card (statements are lines; trade-offs are hairline rows in columns). Notes and
  footnotes at 16px and 65 characters a line. Phone cards keep the level column; meter
  segments shrink under 400px so a style name has room for its longest word.
- Finder: tighter cards; step numbers in ink (blue on the sugar tint was 4.25:1).
- Select edges in muted ink (were 1.43:1; Hallmark gate 40 since the before record).

Measured on the build (`e2e/metrics/page-metrics.mjs`):

| Page | Screens 1440 (budget) | Screens 375 (budget) | Research words (budget) | Lines over 80 characters |
| --- | --- | --- | --- | --- |
| Compare, 3 styles | 5.0 (4) [5.6] | 14.4 (9) [13.3] | 566 (450) [589] | 0% [35%] |
| Finder, example | 3.3 (3) [3.4] | 9.0 (7) [8.6] | 562 (450) [562] | 0% [6%] |

At 375 both pages grew a little: Chillax and DM Sans set wider than Inter, and every section
of Compare is 1,300-1,900px tall on a phone (the three specimens alone 1,500px). Meeting 9
screens would need a different phone layout (for example a compact matrix with icon badges),
not spacing.

Checks: specimens in Compare unchanged against the phase 3 snapshot (0 differences); the
dossier specimens differ only in KPI figure sizes, their own clamp at the wider phase 4 width.
Finder quick clicks (0-250ms) keep every answer, header Finder link and Back behave, console
clean, in Chromium, Firefox, and WebKit (`b-race3`). Finder and Compare with every disclosure
and reason open at 1440, 1024, 768, 375, 320: no overflow, no clipping, nothing under 12px;
the only contrast findings are inside specimens with gradient backgrounds the audit cannot
read. Unit 362/362; E2E compare, layout, contrast, detail-panel: 120 passed, 4 skipped.

Owner decisions at the gate (2026-12-05): commit; budgets follow the measurements: Compare
5 screens at 1440 and 15 at 375, Finder 3.5 and 9 (`content-architecture.md`). The 450-word
budget stays; both pages are over it.

Tests changed on purpose: `compare.spec.ts` scopes its matrix checks to `#criteria`, since
Visual DNA is a matrix too.

## Success criteria
- Within phase 1 budgets; reading text 16px or more; no reading line over 75
  characters.
- Named unit and E2E suites green (changed assertions named); Finder scripts
  pass; Hallmark sweep clean; owner review; commit.
