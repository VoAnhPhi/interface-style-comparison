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

## Success criteria
- Specimen computed styles unchanged for all 13 styles.
- Unmigrated pages render as before (screenshot diff at 1440 and 375).
- Round-trip works on the real path in Chromium, Firefox, WebKit, including
  812x375 and a direct visit.
- `e2e/layout.spec.ts`, `e2e/contrast.spec.ts`, and the unit suites for the
  three canonicalisers green; Hallmark sweep clean for the chrome.
- Owner approves the chrome; commit.
