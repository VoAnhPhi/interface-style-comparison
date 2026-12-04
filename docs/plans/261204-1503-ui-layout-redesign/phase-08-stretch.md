# Phase 8: Stretch

<!-- Red Team: core items moved to phase 3 and the dot plot to a phase 1
     decision for findings 13 (2026-12-04) -->

## Context links
- `research/researcher-02-interactions.md`; owner chose expanded scope.
- Everything here can be dropped without touching phases 0-7.

## Overview
- Priority: P3. Effort: 12h. Ships only items the owner approves at this gate.

## Items
| Item | Status | Note |
| --- | --- | --- |
| Reading mode | Decide after phase 4 (owner, phase 1) | A toggle (`aria-pressed`) applying WCAG SC 1.4.8 values (at most 80 characters per line, 1.5 line spacing, no justified text); preference in `localStorage` with try/catch, never in the URL. Measured in both modes, and no flagged risk may be hidden |
| Definition previews | Optional | Hover or focus shows the first sentence of a level's definition (Wikipedia Page Previews pattern). Must meet WCAG 1.4.13 (dismissible, hoverable, persistent) and not fire on every row of a strip; touch keeps a plain link |
| One shared table-of-contents component | Optional | Only if two or more pages still use a section navigation after phase 5 |
| Route View Transitions | Deferred | React 19.2.7 and declarative `<BrowserRouter>` 7.18.2: the `viewTransition` prop does nothing and `useViewTransitionState` throws. Needs React 19.3+ and `<ViewTransition>` |
| Scroll-driven content animation | Not planned | `animation-timeline` Baseline only since October 2026 |
| Radar charts | Not planned | Area reads as a score; axis order distorts ordinal levels |

## Success criteria
- Each shipped item passes reduced motion, keyboard, the page metrics, and the
  Hallmark sweep; owner approves; commit.
