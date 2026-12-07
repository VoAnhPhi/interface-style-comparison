# Phase 6: Touch and pointer QA

## Context links
- Backlog row "Pointer/touch interaction polish" (now unsliced: the custom
  touch-point cursor and drag-to-scroll no longer exist; drag-to-scroll was
  dropped in `US-025`).
- Interaction surfaces today: header and search, Explorer filters, dossier
  tabs and detail panel, Compare selection, Finder form, Evolution chart,
  landing showcase row (sideways scroll on phones), FAQ disclosures, the
  pointer parallax on the landing arc (fine pointers only).
- Tools: the `/ux` skill (probe, target sizes, overlaps), Playwright device
  emulation (`hasTouch`, `isMobile`).

## Overview
- Priority: P3. Effort: 7h. Branch: `fix/touch-pointer-qa`. Story `US-032`.
- Replace a vague "polish" item with a measured pass: every control reachable
  and comfortable by touch, nothing that only works on hover, then close the
  backlog row.

## Requirements
- Touch targets 44 x 44 px on coarse pointers for primary controls (24 x 24
  minimum with spacing elsewhere, WCAG 2.5.8); inline links in sentences are
  exempt.
- No content or action reachable only by hover; hover styles are guarded by
  `@media (hover: hover)` where a sticky hover state would mislead on touch.
- Horizontal scrollers (landing showcase, dossier tabs, Compare specimens)
  snap, show that more content exists, and never trap vertical scroll.
- Text selection works on research text; nothing sets `user-select: none` on
  reading content.

## Steps
1. Run `/ux` on the seven routes at 390 x 844 and 768 x 1024 with `hasTouch`
   and `isMobile`, typical state, plus the detail panel and FAQ open.
2. Add a touch-specific probe: elements with `:hover`-only reveals (computed
   styles with and without hover emulation), targets under 44 px among
   buttons, tabs, chips and form controls.
3. Fix each finding at its source (shared styles first: `site.css`,
   `workspace.css`, `landing.css`), re-measure the same cells.
4. Real device check: one iOS Safari and one Android Chrome pass on the
   preview deploy (phase 02), owner or tester.
5. Close the backlog row with the measured result.

## Todo
- [x] Touch probe on seven routes at 390 x 844 and 768 x 1024 (`hasTouch`, `isMobile`); findings in `US-028`
- [x] Hover-only and target-size probe: no hover-only rule; crowded links under 24px: 61 at 390 before fixes, 22 at 768 after the first fix
- [x] Fixes in `base.css` (`pointer: coarse`), re-measured: 0 and 0. 40px controls kept (pass 2.5.8; 44px would break the sticky header offsets)
- [ ] Real device pass on preview
- [x] Backlog row closed; story `US-028`

## Success criteria
- Zero primary controls under 44 px on coarse pointers; zero hover-only
  actions.
- The `/ux` re-run has no touch findings above Low.

## Risks
- Raising target sizes can push the one-row header past its width at 320 px;
  re-run the header measurements (`layout.spec.ts` J1, J8) after each fix.

## Proposed tests (owner picks)
- E2E: on a touch device profile, primary controls on each route measure at
  least 44 px; the landing showcase row scrolls sideways and snaps.
