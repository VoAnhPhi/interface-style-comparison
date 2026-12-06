# US-026 Light SaaS Landing And Shared Header

## Status

implemented (2026-12-06); merged into `developer` and pushed (`40b96e3a..2e93ad95`)

## Lane

normal (the landing's layout, look and motion, the header on every route, and
the page paper; no research content, URL, or data contract changed)

## Product Contract

The owner, 2026-12-05 and 2026-12-06: a new landing that is modern, simple and
not showy, with a light home banner that still makes an impression, pictures
of interfaces below it, headlines that carry the point, and a full footer,
animated with GSAP. Two drafts were rejected before this one:

- "One dashboard, 13 styles" (a pinned morph of the same dashboard): the intent
  did not read and it did not look good.
- A dark Lumen page with a picker, then device photographs: "phèn", "lạc quẻ",
  and a grid of all 13 styles is not wanted on the landing.

The direction that shipped follows three reference landings the owner gave:
telli.com, geticonjar.com and audienceful.com.

## Owner Decisions

- 2026-12-06: no grid of all 13 styles on the landing; five renderer captures
  in an arc instead.
- 2026-12-06: the feature section is four large zigzag rows (picked over a tab
  showcase, a sticky scroll story and a drag carousel).
- 2026-12-06: the product-type picker section is removed.
- 2026-12-06: every page takes the landing's light paper ("màu sáng như ở
  landing"), and every route takes the landing's header.
- 2026-12-06: the header's call to action and the landing's buttons are blue
  (`--color-cta`); the primary buttons inside the research pages keep Hum's
  pear. Two primary colours are deliberate, not drift.

## How It Works

```text
LandingPage -> LandingHero (head, actions, five-style arc) -> LandingFeatures (four tool rows, #directions)
            -> LandingFaq -> LandingCta -> footer
```

- `src/components/landing/landingData.ts`: every figure and label comes from
  the research records (`getResearchCounts`, `getShowcase`,
  `getFeatureData`, `getStrongFits`); nothing on the page is typed in by hand.
- Showcase images: `public/landing/styles/*.webp`, portrait captures (600 x
  800) of each renderer's first scene at a 480px viewport.
- Motion: GSAP timelines through `useGSAP`; reveals start from
  IntersectionObserver (`useReveal.ts`, `LandingFeatures`). There is no
  ScrollTrigger and no `gsap.matchMedia` on `/`: a global ScrollTrigger refresh
  on a media-query change scrolled the reader to the top
  (`e2e/landing.spec.ts`, rotation and reduced-motion case). Links and buttons
  only move, never fade, so a focused one is never transparent.
- Tokens: the landing's own set on `[data-theme="landing"]`
  (`src/styles/landing.css`). `src/styles/tokens.css` now gives every route
  the same warm off-white paper with no grain, plus `--color-cta` for the
  header's call to action.
- Header: `SiteHeader` shows an "Explore styles" call to action unless a route
  passes its own control (the Explorer keeps its search). From 721px it is a
  three-column grid, so the links sit in the same place on every route; the
  call to action hides at 780px and below (it fits from 760px, measured).

## Acceptance Criteria

- Hero head, sentence and primary action visible at 1280 x 800.
- No grid of all 13 styles on the landing.
- Every figure and label on the landing comes from the records.
- `#directions` still lands on a section without a layout shift.
- The header is the same on every route, one row from 721px.

## Validation

| Layer | Proof |
| --- | --- |
| Unit | 362 passed |
| Integration | `npm run typecheck`, `npm run lint` clean |
| E2E | `landing`, `layout`, `contrast`, `dossier-navigation`: 109 passed, 6 skipped (existing skips); full suite on `68ff03d2` (this story plus the scenario-column fix): 248 passed, 10 skipped, the same skips as `US-025` |
| Platform | Hallmark sloplint 0 FAIL (waivers and dismissals recorded in the `landing.css` stamp); header measured on six routes at 721, 780, 781, 900 and 1440px: 64px, one row, nothing past the edge |
| Release | Fast-forwarded into `developer` and pushed on 2026-12-06 at the owner's request |

## Tests Changed On Purpose

- `e2e/landing.spec.ts`: the hover test targets `.landing-hero .landing-button--primary`,
  because the hero now has two actions.

## Harness Delta

None.
