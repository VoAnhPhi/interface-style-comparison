# Phase 7: Landing, Styles, Not Found, Ask

## Context links
- Audit: these pages are short (Landing 2 screens, Styles 1.3 at 1440 and 7.1
  at 375, Not Found 1.1) and clean; they change because the look changes.
- Files: `src/components/LandingPage.tsx`, `src/components/landing/*`,
  `src/styles/landing.css` (GSAP motion); `src/components/workspace/StyleGallery.tsx`,
  `src/components/research/StyleCard.tsx`, `src/styles/style-card.css`;
  `src/components/NotFoundPage.tsx`, `src/styles/not-found.css`;
  `src/components/ask/AskPage.tsx`, `src/styles/ask.css` (dev only).

## Overview
- Priority: P2. Effort: 10h.

## Targets
- Landing: the new look; the style strip stays the entry to dossiers; keep the
  hash targets and reduced-motion behaviour pinned by `e2e/landing.spec.ts`.
- Styles: gallery cards in the new system; card images remain renderer captures
  (project memory: never mood photos).
- Not Found: the route map tree on the new tokens.
- Ask: the new tokens; answer parts and citations use `DetailPanel` for a
  cited record if phase 1 wants it.

## Carried from phase 4
- Regenerate the style thumbnails (`scripts/capture-style-thumbnails.mjs`): the dossier scenes
  are 1162px wide since phase 4, the committed cards are the old 682px captures (owner,
  2026-12-05).

## Result (2026-12-05; owner approved the same day)

Built (content and structure unchanged, as phase 1 decided):
- Landing: the `--landing-*` set mapped onto Hum; Chillax heads, DM Sans text, grained paper;
  "Explore styles" is pear card stock that presses down (the one spring on the page); the hero
  wash over the Claymorphism still is paper, not blue-white; strip buttons with a muted-ink
  edge; the headline measure widened to 16ch so "Interface styles," stays on one line.
- Styles gallery: Hum tokens scoped to the gallery; display head; chosen classification in ink
  with paper type; cards on the owner's 12px radius.
- Search palette (moved here from phase 3): Hum tokens scoped to the overlay, 30 literal
  colours replaced, category icons on the Hum accents, the sheet shadow and grain.
- Not Found: every literal replaced by a Hum token, the primary action pear card stock,
  tracked capitals removed, radii on the token scale; the route map kept.
- Ask (dev only): already Hum through `.cmp-page` since phase 6; weights to 600.

Thumbnails: regenerated with `scripts/capture-style-thumbnails.mjs` and compared pixel by
pixel with the committed set: 0-2.9% of pixels differ, all sub-pixel text shifts, the same
compositions. The committed cards were already 1162px captures (the script uses a 1920px
viewport, where the old column was 1162px too); the phase 4 note saying 682px was wrong. The
committed images stay.

Checks on the build: Landing, Styles, Not Found at 320, 375, 768, 1024, 1440: no sideways
scroll, no text under 12px. E2E landing, layout, contrast, dossier-navigation: 109 passed,
6 skipped (existing WebKit tab-order skips); unit 362/362; tsc and eslint clean.

## Success criteria
- `e2e/landing.spec.ts` green; Styles grid from 320 to 1440 with no sideways
  scroll; owner review.
