# Phase 0: Quick wins and measurement baseline

<!-- Red Team: added for findings 5, 10, 2 (2026-12-04) -->

## Context links
- Audit: `reports/ux-audit-2026-12-04.md` (pointer halo High; live demo at screen
  7.8; body text 13-15px on Finder and Compare)
- Project memory: CSS order differs between the dev server and the build.

## Overview
- Priority: P1. Effort: 6h. Ships on today's look, before any design decision,
  so the owner sees the worst defects gone on day one.

## Steps
1. Branch: create `feat/layout-redesign` from `developer`. Every later phase
   commits on it after its owner gate; the branch is merged only when the
   owner names `developer` (global git rule).
2. Remove the pointer halo: the `feedback` element and its use in
   `src/components/workspace/ResearchWorkspace.tsx` (`useTouchPointer`, around
   lines 617-775 and the render site) and `.pointer-feedback`, `.touch-cursor*`
   in `src/App.css:20-55`. Keep drag-to-scroll handlers unless phase 1 drops them.
3. Move the live demo (`DossierReference`) directly under the dossier header;
   keep its anchor id.
4. Raise reading text to 16px on Finder and Compare (reading paragraphs and
   list items only; the 12px floor elsewhere stays).
5. Measurement script in the repo: `e2e/metrics/page-metrics.mjs` (tracked;
   `scripts/` is ignored). It runs the `/ux` probe with the scan cap raised and
   the density metrics used in the audit: screens, visible words in `main` (the
   same definition as US-019 and US-021), first-screen words, headings,
   disclosures, badge rows, frame depth, words by font size, share of words in
   lines over 80 characters, plus two new ones: clicks needed to read every
   evaluation reason, and words shown per detail open. Renderer and specimen
   text excluded by one shared selector.
6. Baseline: run it on commit `446d2270` against `vite preview` (the build, not
   the dev server), at 1440 and 375 typical, for all 13 dossiers and every other
   page. Save `reports/baseline-446d2270.json`. Every later before/after uses
   this file and this script.
7. Commit after the owner checks steps 2-4 in the browser. Commit the
   dev AI endpoint hardening (`server/ai/devServer.ts`, done 2026-12-04, red
   team finding 15) as its own commit in this phase. <!-- Updated: Validation Session 1 - security fix ships with phase 0 -->

## Success criteria
- Halo gone on `/styles` and every dossier; drag-to-scroll still works if kept.
- Live demo on the first or second screen of all 13 dossiers at 1440 and 375.
- Finder and Compare reading text at 16px; no overflow at 320.
- `e2e/dossier-navigation.spec.ts`, `e2e/renderers.spec.ts`,
  `e2e/layout.spec.ts`, `e2e/compare.spec.ts`, and `ResearchWorkspace.test.tsx`
  green (changed assertions named).
- Baseline file written; the script reproduces the audit's dossier numbers
  within rounding on the dev server.
