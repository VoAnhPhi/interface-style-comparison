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

## Success criteria
- `e2e/landing.spec.ts` green; Styles grid from 320 to 1440 with no sideways
  scroll; owner review.
