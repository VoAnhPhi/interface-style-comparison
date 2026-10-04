# US-017 Workspace Integration And Engineering Hygiene

## Status

implemented

## Lane

normal

## Product Contract

The research workspace (`/styles`, `/styles/:slug`) runs on the Spec 3 routes
and normalized data, and the whole app ships as one lean, accessible,
lint-clean tree. This story also holds the shared gate results of the
2026-10-04 completion pass for `US-011` to `US-016` and `US-018`.

## Relevant Product Docs

- `docs/product/spec-3/TASKS.md` (`S3-INT-001`, `S3-PERF-001`, `S3-ENG-001`)
- `docs/design/research-workspace-next-effects.md`
- `docs/product/spec-3/PROPOSED_TESTS.md`

## Acceptance Criteria

- Workspace: the decision rail reads normalized product fit and links to
  context comparisons; the dossier links to Compare, Evolution, and
  Methodology; search keeps every keystroke; the command palette traps focus
  and returns it; the empty catalog offers recovery.
- Dossier navigation: a sticky list of every section marks the one in view,
  scrolls in place without writing a fragment, and moves focus to the section
  heading; the clicked section stays marked where the page ends first.
- Accessibility: one `h1` per route, one `main`, skip links that land below
  sticky chrome, visible focus, no fake tab roles, and AA text contrast in
  every style theme.
- Layout: no horizontal page overflow from 320px to 1920px on any route; the
  shared navigation fits one row at 320px.
- Back and forward keep the reading position: in-page navigation never writes
  a fragment, and route changes reset scroll only on push or replace.
- Performance: lazy routes, `react`, `gsap`, and `research-data` chunks, no
  chunk above 500 kB, WebP style assets.
- Resilience: a route error boundary reloads once on a chunk-load failure; a
  specimen that fails to load offers a retry; unknown slugs render Not Found.
- Tooling: `npm run typecheck`, `npm run lint`, `npm test`, and
  `npm run build` pass.

## Validation

| Layer | Expected proof |
| --- | --- |
| Static | `npm run typecheck`, `npm run lint` |
| Unit | `npm test` |
| Build | `npm run build` with chunk sizes |
| E2E | Browser sweep of every route at seven viewports on the production build, plus targeted flow checks |

## Evidence

Final tree of the 2026-10-04 completion pass, branch `developer`:

- `npm run typecheck`: exit 0. `npm run lint`: exit 0, no problems.
- `npm test`: 10 files, 64 tests passed.
- `npm run build`: passed with no warnings. JS chunks: `research-data`
  427.20 kB (gzip 112.88 kB), `react` 231.31 kB, `ResearchWorkspace`
  209.48 kB, `gsap` 115.92 kB (loaded with the landing only), entry 53.79 kB.
  No chunk is above 500 kB.

Browser sweep of the production build (`vite preview`): 20 routes (landing,
catalog, 13 dossiers, Compare empty and with three styles, Evolution,
Methodology, Not Found) at 320, 360, 390, 1024, 1280, 1440, and 1920 wide:

| Check | Result |
| --- | --- |
| Page wider than the viewport | 0 of 140 |
| Elements escaping the page outside a scroller | 0 |
| Exactly one `h1` and one `main` | 140 of 140 |
| Normalized cards wider than their box | 0 |
| Console or page errors | 0 |
| Route titles | every route sets "<page> - Interface Style Research" |

Two landing runs (390 and 1280) caught the three research-index counters
mid-animation when measured 500 ms after a fast scroll; with slower scrolling,
or 3 s later, all three read opacity 1.

Flow checks on the same build:

- Dossier navigation 15/15: one `h1`, 14 section links, no tab roles, a click
  lands the section below the sticky chrome and marks it, no fragment, the
  scroll-spy follows wheel scrolling, skip links reach the dossier title.
- In-page focus 12/12: Enter on a section link focuses its heading (ring for
  keyboard, none for pointer); Compare section links write no fragment and
  Back restores the reading position (3567 before, 3567 after); a fragment
  deep link still lands on its section.
- Scroll-spy edges 4/4 at 1280 and 390, and measured sticky offsets 15/15 on
  Evolution and Compare.
- Quick facts: 0 values crossing their column at five widths (the previous
  build showed 23, which confirms the check catches them).
- Catalog thumbnails: 0 labels cut by the frame from 360 to 1440.
- Workspace header from 921 to 1100 wide: the navigation never runs under the
  search box; the shared navigation keeps one row at 320.

Known behavior kept on purpose:

- Back to a fragment URL (Evolution, Methodology, landing anchors) lands on
  that section, which is how Chromium treats fragment URLs.
- The Material surface image is cropped by its frame by design, and the token
  swatch strip scrolls sideways by design.
