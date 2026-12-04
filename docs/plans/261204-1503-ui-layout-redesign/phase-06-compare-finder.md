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

## Success criteria
- Within phase 1 budgets; reading text 16px or more; no reading line over 75
  characters.
- Named unit and E2E suites green (changed assertions named); Finder scripts
  pass; Hallmark sweep clean; owner review; commit.
