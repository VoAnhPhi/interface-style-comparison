# US-016 Landing GSAP Motion And Route Wiring

## Status

changed (2026-12-06): the landing was rebuilt and no longer uses ScrollTrigger; see
`US-026-light-saas-landing.md`.

## Lane

normal

## Product Contract

The landing keeps its accepted composition and gains purposeful motion built
with GSAP: an entrance timeline, scroll reveals, a scrubbed history line, and
pointer parallax on desktop. Reduced motion renders the final state with no
animation. Every call to action reaches a real route, and the compare teaser
shows qualitative levels instead of numeric scores.

## Relevant Product Docs

- `docs/design/research-workspace-next-effects.md`
- `docs/product/spec-3/TASKS.md` (`S3-LND-001`)
- Skills used: `gsap-core`, `gsap-performance`, `gsap-timeline`,
  `gsap-scrolltrigger`

## Acceptance Criteria

- Motion animates transforms and opacity only, runs inside `gsap.matchMedia`
  with a reduced-motion branch, uses `quickTo` for pointer values and
  `ScrollTrigger.batch` for reveals, and is reverted on unmount.
- No flash of hidden content: start states apply before the first paint, only
  when motion is enabled.
- Navigation: Directions, Compare, Evolution, Methodology, and Explore Styles;
  direction cards open their own dossier.
- The compare teaser reads Modern SaaS and Glassmorphism levels from the
  records; the history teaser reads the evolution dataset.

## Validation

| Layer | Expected proof |
| --- | --- |
| E2E | Six viewports with motion on and off; no element left hidden after scrolling; ScrollTrigger count returns to zero after leaving the page; frame times and layout shift during a full scroll. |

## Evidence

See `US-017` for the shared gate results of the 2026-10-04 completion pass.

QA follow-up on 2026-10-04 (12 findings fixed):

- Rotating a phone, widening the window past 800px, or toggling reduced
  motion keeps the scroll position (390x844 to 844x390: 6633 kept, was 0).
- Keyboard focus never lands on a transparent element: 0 of 47 Tab stops
  below full opacity on the first frame (was 10 at 1440 and 21 at 390).
- The served Modern SaaS image is cropped so its numeric fit score no longer
  shows; the PNG original stays uncropped (`manifest.json` notes the crop).
- Fresh loads of `/#directions`, `/#criteria`, `/#compare`, `/#history`, and
  `/#about` land on their section after fonts load, without layout shift.
- Card rows align, index numbers meet contrast, phone gutters are 16px, and
  the four nav links keep one row down to 320px.
