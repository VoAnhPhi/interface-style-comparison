# US-020 UX Review Fixes

## Status

implemented (2026-11-28, pushed to `origin/developer`)

## Lane

normal (shared CSS and two small hooks across every route; touches sticky
offsets, focus scrolling, and the dossier section navigation)

## Product Contract

A browser review of every route after US-019 (`/ux`, 2026-11-26) measured each
screen at 320, 375, 768, 1024, 1440, and 812x375 and reported seven defects.
This story fixes all seven without changing research data, URL contracts, or
anchor ids, and keeps every existing test green.

- Style card thumbnails show the style itself: a capture of its own dossier
  renderer, never a mood photo or texture.
- No route scrolls sideways at any width from 320px to 1440px.
- A horizontal scroller never draws a scrollbar outside the content frame.
- Every dossier section is discoverable with a mouse, not only with a
  trackpad, a keyboard, or by scrolling the page.
- Interface text outside the style renderers and specimens is at least 12px.
- Sticky chrome never holds 30% or more of a short landscape screen.
- Every route's heading starts at the same distance below the header.
- Keyboard focus never rests under sticky chrome.

## Relevant Product Docs

- `docs/product/spec-3/CURRENT_STATE.md`
- `docs/product/spec-3/TASKS.md` (`S3-UX-001`)
- `docs/product/spec-3/PROPOSED_TESTS.md` (further proposals 5-8)
- `docs/stories/US-019-declutter-gallery-landing-ai-readiness.md`

## Acceptance Criteria

- Thumbnails are 13 renderer captures (`scripts/capture-style-thumbnails.mjs`)
  that end at a renderer section boundary, so no half-cut heading of the next
  section shows at a card's lower edge.
- A 4px sweep from 320 to 1440px finds no width that scrolls sideways. The
  fix was first swept on `/styles` only; on 2026-11-29 the sweep was repeated
  on every route, two dossiers, and the Not Found page (281 widths each).
- The landing strip's native scrollbar is 0px tall at 1920, 1440, and 375.
- With a mouse, the dossier tabs show Previous and Next only while links remain
  past that edge; links fade out before they reach a button; touch screens show
  no buttons; keyboard Tab still reaches the last tab and scrolls it into view.
- No interface text under 12px on any of the eight routes checked (renderer
  scenes and specimens excluded on purpose).
- At 812x375 the pinned chrome is 54px (14%) on Methodology and 45px (12%) on
  Evolution, and deep links still land just below it.
- The first line of each route's own heading starts 52-54px below the header
  at 1440 and 28-30px at 375 on Styles, Compare, Evolution, and Methodology.
- Compare criterion row-header links are 24px tall.

## Findings And Fixes

| Finding (`/ux`, 2026-11-26) | Measurement before | Fix | Commit |
| --- | --- | --- | --- |
| Four thumbnails showed a half-cut heading of the next renderer section | Skeuomorphism scene 776px tall in an 871px 4:3 window | The capture window ends at the last renderer section that fits whole; the rest is letterboxed in the scene's own colour | `ee6022b6` |
| [High] Header scrolled the page sideways on `/styles` and dossiers | 724-800px, up to 77px; `kbd` "Ctrl K" at x=737-793 with `clientWidth` 758 | The shortcut hint is hidden at every width up to 1100px (the old rule skipped 641-920px) | `67feb780` |
| [Medium] The "Browse styles" scrollbar ran edge to edge | Track 0-1910 while the frame starts at 275 (1920px) | Native scrollbar hidden; Previous/Next, snap, swipe, and Tab move the strip | `efd84cc5` |
| [Medium] Dossier tabs hid 5 of 12 sections from mouse users | 7 of 12 visible at 1440 and 768, 3 at 375; wheel scrolled the page, `scrollLeft` stayed 0 | `nav.dossier-tabs` keeps the sticky bar; a new `.dossier-tabs-track` scrolls; mouse-only Previous/Next buttons, out of the Tab order and the accessibility tree | `c8cb3270` |
| [Medium] Meaningful text under 12px | Evolution `h4` 11px, dossier "Strengths / Risks" 10.88px, Not Found body 11.84px, and more | 34 `font-size` declarations raised to `0.75rem` | `d7c9e6f2` |
| [Medium] Sticky chrome held 31% of a landscape phone on Methodology | 64px header + 54px contents bar of 375px | Below 500px of height the site header of Evolution and Methodology is static; `usePublishedHeight(..., { pinnedOnly })` and `pinnedHeight()` publish 0 for an unpinned header | `050740fc` |
| [Low] Route tops differed | Header to first line: dossier 30, Compare 52, Methodology 73, Evolution 98px | Shared token `--site-page-top: clamp(28px, 4vw, 52px)` in `base.css` | `9dbd1cea` |
| [Low] Compare criterion links below the 24px target floor | 6 links 19px tall | `min-height: 24px` | `1e0e7074` |

Two defects surfaced by the end-to-end suite during the fixes, both reproduced
as passing on the pre-change source and failing after it:

| Defect | Cause | Fix | Commit |
| --- | --- | --- | --- |
| J7 contrast: the Skeuomorphism specimen caption reached 4.49:1 | The caption sits 10px under a specimen whose shadow reaches about 38px (`0 12px 26px`), so its first line was always in the shadow and close to the limit. Why this change moved it from passing to 4.49:1 was not established | Live specimen figure gap 10px to 20px | `29bf9ba5` |
| J3 Firefox 720px: "Show all reasons" took focus 2px under the 99px header | Firefox does not scroll to an element already partly in view, so `scroll-margin` never applied; `scroll-padding-top` on the root did not change that | `useRevealFocusBelowChrome` scrolls keyboard focus out from under the site header and the matrix head on Compare | `8bdbc6ac` |

## Design Notes

- UI surfaces: landing strip, Explorer gallery, site header, dossier section
  navigation, Evolution, Methodology, Compare, Not Found.
- Shared hooks: `src/components/useStripScroll.ts` (moved from the landing;
  used by the strip and the dossier tabs), `src/components/usePublishedHeight.ts`
  (`pinnedOnly` option, `pinnedHeight()`), and
  `src/components/useRevealFocusBelowChrome.ts`.
- Kept on purpose: the dossier panel keeps its 30px top padding, which is the
  same on all four sides of the panel; renderer scenes and specimens keep their
  own small type because they draw miniature interfaces.

## Owner Decisions

- 2026-11-28: fix all seven findings; for the dossier tabs, Previous and Next
  buttons (the "More" menu alternative was not chosen).
- 2026-11-28: one commit per item on `developer`, then push. Phi asked to push
  after being told the push publishes 26 more Font Awesome Pro Light SVGs; the
  Pro kit under `vendor/` and 25 Pro Light SVGs were already on the remote.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | `npm test`: 26 files, 350 tests passed on `29bf9ba5` |
| Integration | `npm run typecheck` and `npm run lint`: exit 0 |
| E2E | `npx playwright test` (builds first): 218 passed, 10 skipped (WebKit Tab order, Chromium-only layout API), Chromium, Firefox, and WebKit |
| Platform | Browser measurements with a real scrollbar (Chromium), plus a Firefox trace of the focus defect |
| Release | Pushed to `origin/developer` at `29bf9ba5` |

## Harness Delta

None. A trace for this story is recorded in the local `harness.db`.

## Evidence

- Before and after screenshots live outside the repository, under
  `~/Pictures/Claude/interface-style-comparison/ux-review/` (`evidence/` before,
  `after/` after).
- Rejected as false positives after a second measurement: about 300 overlaps
  inside closed `<details>`, every `clippedText` hit (visually hidden text),
  the specimen table header (hidden on purpose in card mode), and rect-only
  overlaps on the dossier rail and the Evolution timeline.
- Not covered: Firefox and WebKit screenshots (only the E2E suite ran there),
  200% zoom, and screenshots of 11 of the 13 dossiers (the tabs were checked
  on five styles; the E2E suite covers all 13).

Owner follow-up (2026-11-28):

- New tests 5-8 in `docs/product/spec-3/PROPOSED_TESTS.md`: deferred.
- The Font Awesome Pro licence: accepted as it stands; no action planned.
