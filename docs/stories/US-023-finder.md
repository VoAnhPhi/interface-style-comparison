# US-023 Finder

## Status

implemented (2026-12-01)

## Lane

normal (a new route and domain module, one shared routing hook, and navigation
changes that show on every page)

## Product Contract

`S3-FND-002`. `/finder` answers "I have a product requirement but do not know
which UI direction to choose". The reader describes the product in four steps,
and the page explains which directions fit, where they fit, and what each one
costs. It shows no scores, percentages, winner, or best style.
`docs/product/spec-3/FINDER_RULES.md` is the contract.

## Owner Decisions

- 2026-11-28: keep the weights, put `use-selectively` styles in their own
  group, and use no proxies.
- 2026-12-01: show the four steps beside live results; complex responsive
  requirements read `responsive-adaptability`; a small team reads
  `maintainability` or `implementation-complexity`.
- 2026-12-01, after the build: approved the three rules added during
  implementation, listed below.

## Rules Added During Implementation

- the usage-conflict table, which replaces matching against the prose fit
  conditions;
- trade-offs and alternatives that compare all ten criteria, with alternatives
  never taken from the selected-surfaces group;
- the mobile platform, which adds a responsive note and never changes the
  match.

## What Changed

Finder:

- `src/domain/research/finder.ts` matches answers to the records and owns the
  URL contract. Its ordinals, weights, and penalties never leave the module.
- `src/components/finder` and `src/styles/finder.css` build the page. The
  first three directions are full cards and the rest are rows. Triggered risks
  stay visible while a row is closed.
- The priority and constraint vocabularies moved from `src/domain/ai` to
  `vocabulary.ts`, so Finder and the AI contract share them. Compare and
  Finder also share their criterion ranking, selection toggle, and link
  notice.

Every page:

- The navigation has a fifth link, Finder, between Styles and Compare. Its
  spacing changes at 721-860px and up to 440px so it stays on one row.
- The Explorer search shows only its icon at 721-1000px as well as on phones.
- The navigation order lives in `PRIMARY_LINKS` (`routes.ts`). The header and
  the Not Found map both read it.

## Defects Found And Fixed

| Finding | Evidence | Fix |
| --- | --- | --- |
| Quick clicks lost answers | Four clicks kept 1 answer at 0ms apart and 2 at 20ms on Finder. On Compare, two clicks at 0ms kept 1. React Router applies each navigation in a transition, so the second click started from the old query | `useOptimisticSearch` uses React's `useOptimistic` on both pages. Turning router transitions off for the whole app was rejected because lazy routes would show their fallback instead of the previous page |
| A notice dismissed right after an answer could restore the old query | Both dismiss handlers navigated to `location.search` (found by reading the code) | They use the requested query. Checked on Finder; Compare has the same change |
| Explorer search icon off centre | 4.5px to the left wherever the search is only an icon | The grid now has only the columns it shows and centres them |
| With filters on, the search took its own row at 320-326px | Header 139px tall instead of 99px | Tighter button padding up to 380px |
| Not Found map labels covered each other on phones | Labels overlapped by up to 22.7px (320, 360, and 375px measured), in 11.5px text; five labels would not fit at 1440px either | The map is a vertical tree with 13px labels |
| On phones, Compare scrolled sideways by up to 34px in the production build only (seen at 360, 390, and 414px) | Sharing `compare.css` with Finder changed the CSS order in the build, so `levels.css` overrode the phone rules for Visual DNA meters. Caught by the J1 end-to-end test. On the dev server those rules also reached Finder's meters | The rules are scoped to `.cmp-dna-card`, so load order no longer matters |
| Interface text under 12px that US-020 missed | Compare micro labels and Visual DNA keys; Evolution axis years, year notes, and legend state; search filter headings, options, count, and Clear | Raised to `0.75rem` |

## Acceptance Criteria

- The SPEC3 section 60 scenario puts Enterprise / Admin first and Glassmorphism
  in the selected-surfaces group.
- Every recommendation shows reasons, trade-offs, its risks, and an
  alternative with a different trade-off.
- No result carries a number, and missing research is reported, not guessed.
- Answers survive reload, sharing, and Back. Broken links are corrected and
  explained. The Compare handoff opens the named directions in the same
  context.
- Quick clicks keep every answer on Finder and Compare.
- The shared header stays on one row from 721px, and its links stay on one row
  down to 320px.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | Existing suites; `routes.test.ts` covers the new route. No new tests (owner, 2026-11-28) |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | `npx playwright test`; the J1 navigation check expects five links (contract changed on purpose) |
| Platform | Browser checks listed under Evidence |
| Release | Committed on `developer` with `US-022`, 2026-12-01 |

Proposed tests: `PROPOSED_TESTS.md`, 9-13.

## Harness Delta

None.

## Evidence

Engine, on the approved records (scratch scripts, not committed; run before the
interface fixes, and the engine has not changed since):

- 40,960 answer sets, using each product's default usage: all 10 products, all
  64 constraint sets, and zero to three priorities. No style was lost, level
  order always held, at least four directions were in the main list, and
  Finder and Compare URLs round-tripped. Other usage combinations were not
  swept.
- All 466,944 recommendations checked had an alternative that differs from the
  trade-off, leads on at least one criterion, and is not selective.
- With default usage and no priorities, adding one constraint never raised a
  level. It also never put a flagged direction ahead of an unflagged one with
  the same level and fit.

Browser (the first four items ran on the dev server and again on the
production build after its CSS fix; the header sweep ran only on the dev
server, before that fix, which does not touch the header):

- Quick clicks at 0, 20, 60, 120, and 250ms keep every answer on both pages in
  Chromium, Firefox, and WebKit. Back and the header link still work.
- A 27-step Finder script passes in the same three engines with no console
  errors. It covers keyboard use, reload, the Compare handoff, Back, broken
  links, Start over, sticky answers, focus visibility, the phone jump, and a
  short window. Its actions are 250ms apart.
- Empty, example, and hard cases at 1440, 1024, 768, 375, and 320px in
  Chromium, with every disclosure open: no sideways scroll, text under 12px,
  clipped text, or content crossing its card. The lowest text contrast is
  4.73:1, with disabled options left out.
- Text size: ten URLs plus the open command palette, at 375 and 1440px. Only
  Compare's dashboard specimen, which is exempt, is under 12px. The
  research interface of all 13 dossiers, checked separately on the build, has
  none; style renderers are exempt.
- Header: 481 widths from 320 to 1280px on eight URLs (3,848 measurements). The
  closest two link labels are 8.9px apart, at 320px.
- Dev against the final build: 14 URLs at 375, 800, and 1440px, 53,892
  elements. The final comparison had one difference: four text widths on
  `/styles/web20-gloss`. The dev server also differed from itself there in one
  of five repeats, and the build never did, so this is not a build difference.
- Final build: after in-app visits to the other routes, Finder and Compare
  match a direct load at 375 and 1440px.

Gates, 2026-12-01:

- `npm run typecheck` and `npm run lint`: exit 0. `npm test`: 26 files, 350
  tests passed. Only `compare.css` changed after these three, and none of them
  reads its rules.
- `npx playwright test` (builds first): the first run failed J1 at 360 and
  390px, the Compare defect above. On the final code: 218 passed, 10 skipped.
- Build: no JavaScript chunk over 500 kB.
