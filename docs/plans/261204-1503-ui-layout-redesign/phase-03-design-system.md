# Phase 3: Tokens, chrome, specimen freeze, and the detail mechanism

<!-- Red Team: narrowed for findings 2, 3, 4, 11, 13, 14 (2026-12-04).
     Components are now built inside the dossier (phase 4), not on a sample page. -->

## Context links
- `visual-direction.md` (phase 2), `content-architecture.md` (phase 1)
- Today: tokens in `src/styles/base.css`; per-page token sets in `compare.css`,
  `evolution.css`, `methodology.css`; header in `SiteHeader.tsx`, `site.css`,
  `workspace.css`; specimens in `src/styles/specimens.css`.

## Overview
- Priority: P1. Effort: 16h.

## Steps
1. Specimen freeze first: in `src/styles/specimens.css`, replace every `--ds-*`
   baseline that reads a product token (`--text`, `--muted`, `--accent`, `--bg`,
   `--line`, `--surface`, `--radius`) with its current literal value. Diff the
   computed styles of all 13 specimens before and after: no change allowed.
   Renderers keep `styleDossierTokens.css`. <!-- Red Team: finding 4 -->
2. New tokens from Hallmark's scaffold, scoped to migrated pages (for example
   `[data-shell="v2"]` on the page root). Old tokens and per-page sets stay as
   they are until phase 9, so every unmigrated page still renders as today and
   every commit is shippable. <!-- Red Team: finding 2 -->
3. Chrome: header and navigation on the new tokens, for every page at once
   (it is shared). Run `e2e/layout.spec.ts` (one-row nav at 320, search box at
   921-1100) right after.
4. One global reduced-motion rule; panel motion with `@starting-style` and
   `transition-behavior: allow-discrete` (skipped where unsupported).
   <!-- Red Team: finding 13 -->
5. Detail mechanism (used first by the dossier in phase 4):
   - One `<dialog>` element: `show()` when the viewport is wide and tall
     enough, `showModal()` otherwise (narrow or under about 500px tall, so
     812x375 gets the sheet). Changing breakpoint while open re-opens the same
     element. <!-- Red Team: finding 3 -->
   - URL is the only state: open from closed is a PUSH; switching items while
     open is a REPLACE; Close and the dialog's `cancel`/`close` events (Escape,
     Android Back) navigate the URL, never close the element on their own.
   - Close goes back (`navigate(-1)`) only when this document recorded the
     in-app PUSH (in-memory flag or `location.state` marker); otherwise it
     REPLACEs the key away, so Close never leaves the site. Do not rely on
     `location.key === "default"`: `scrollRestoration.ts` rewrites it.
     <!-- Red Team: findings 3, 15 -->
   - Back that closes the panel keeps the current scroll (a state flag the
     restorer honours), so reading on while it was open is not undone.
   - The dossier's canonicaliser keeps and validates the key:
     `serializeExplorerFilters` in `src/domain/research/explorer.ts` (and the
     hash, which today's rewrite drops). Its unit tests change on purpose.
     Compare and Finder expand reasons inline (owner, 2026-12-04), so
     `parseCompareQuery` and `parseFinderQuery` stay as they are.
     Evolution and Methodology host the panel too: check whether they
     rewrite the search before adding the key there.
     <!-- Updated: phase 1 gate - only the dossier canonicaliser changes -->
     <!-- Red Team: finding 1 -->
   - `parseDetailParam` in `src/domain/research`: `kind` matched against a
     fixed tuple, `id` checked with `Object.hasOwn` or a `Set`, a length cap,
     one `:` only; an invalid value is removed with a fixed message that does
     not echo it. <!-- Red Team: finding 1 -->
6. Owner exception approved on 2026-12-04 (validation session 1): one E2E
   spec for the detail round-trip (open, switch, Back, Close on a direct visit,
   Escape, focus return), written here because phases 4-7 depend on it.
   <!-- Red Team: finding 14 -->

## Result (2026-12-04, approved by the owner; detail mechanism moved to phase 4 with the owner's agreement)

| Step | Outcome | Evidence |
| --- | --- | --- |
| 1 Specimen freeze | 18 product-token reads in `specimens.css` replaced by literals | Computed styles of 3,081 nodes in 26 specimens (Compare and 13 dossiers): 0 differences |
| 2 Tokens | `src/styles/tokens.css` on `:root`, not under `[data-shell="v2"]`: the shared header reads them on every page, and no name collides with an old token, so unmigrated pages cannot pick them up. Chillax 500/600 self-hosted. Adds `--grain` | Build vs build, HEAD against the working tree: 0 differences in 18 computed properties on every element outside the header, 10 routes at 1440 and 375; header 64px and 99px as before |
| 3 Chrome | Header, nav, skip link, search box, filter count, route error panel on Hum tokens. Chosen tab is ink with paper type; at 440px and below an ink underline (4-5px either side of a Chillax label left no room for a filled tab). Hallmark stamp at the top of `site.css` | Header sweep, 8 routes x 21 widths 320-1920: one nav row, no label wrap, no overflow, no overlap. `e2e/layout.spec.ts` and `e2e/contrast.spec.ts`: 68 passed in Chromium, Firefox, WebKit |
| 4 Reduced motion | Already one global rule (`base.css`); panel motion moves with step 5 | - |
| 5 Detail mechanism | Moved to phase 4 step 0 | Its first trigger (the Visual DNA rows) is built in phase 4; building it here would need a sample trigger (finding 11) or change the dossier before its gate |
| 6 Detail-panel E2E | Moved with step 5 | Same reason |

Hallmark sweep (`sloplint src --genre playful --render --kept`, 9 recorded routes): links 324/324, handlers 92/92, headings 198/198, figures 54/54; fields 49/51, the two are `#_r_2_-date-range`, a `useId` id still present on the page. Gate 26a (skip-link ring) 3 FAIL before, 0 now. Left on the record: header `padding-block: 10px` and nav link padding at 721-860px stay off the 4px scale because they fix the 64px and 99px header heights that the sticky offsets read; `fonts.css` carries 11 families because the renderers use them; the shared `kbd` and overlay literals in `App.css` move with the search overlay (phase 7).

Body face: Chillax 500 at 18px reads clean in a short passage but wide (about 20% fewer words per line than DM Sans at the same size). Owner decision 2026-12-04: Chillax for heads, labels and chrome, DM Sans (already bundled) for long reading text (`--font-body`). Captures: `~/Pictures/Claude/interface-style-comparison/phase3-chrome/10-*`, `11-*`.

## Success criteria
- Specimen computed styles unchanged for all 13 styles.
- Unmigrated pages render as before (screenshot diff at 1440 and 375).
- Round-trip works on the real path in Chromium, Firefox, WebKit, including
  812x375 and a direct visit.
- `e2e/layout.spec.ts`, `e2e/contrast.spec.ts`, and the unit suites for the
  three canonicalisers green; Hallmark sweep clean for the chrome.
- Owner approves the chrome; commit.
