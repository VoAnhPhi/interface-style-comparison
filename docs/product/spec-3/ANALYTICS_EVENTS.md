# Spec 3 Product Analytics Events

## Status

Defined on 2026-10-04 (`S3-ANL-001`). No tracking code, SDK, cookie, or
network call is added. Implementation needs a separate approved story once
the core journeys are mature (SPEC3 section 75: "Không cần phase đầu").

## Purpose

Understand how people use the research tool: which directions they explore,
which pairs they compare, which contexts they choose, and whether the
cross-feature flow (Explorer -> Dossier -> Compare -> Evolution -> Methodology)
works. Analytics must never be used to rank styles as "popular" or "best".

## Event taxonomy

| Event | Fired when | Properties |
| --- | --- | --- |
| `style_viewed` | A `/styles/:slug` dossier renders | `styleId`, `source` (`catalog`, `search`, `related`, `compare`, `evolution`, `landing`, `direct`) |
| `explorer_filtered` | Explorer filter state settles (debounced) | `classification`, `era`, `density`, `visualWeight`, `maturity`, `hasQuery` (boolean only, never the text) |
| `compare_viewed` | `/compare` renders with two or three styles | `styleIds` (sorted), `context` |
| `compare_style_changed` | A style is added or removed in Compare | `action` (`add`, `remove`), `styleId`, `selectionSize` |
| `compare_context_changed` | The Compare context changes | `from`, `to` |
| `compare_url_normalized` | Compare removed invalid, duplicate, or over-limit input | `removedCount`, `contextRejected` (boolean) |
| `compare_to_dossier` | A dossier link is opened from Compare | `styleId`, `context` |
| `evolution_movement_viewed` | An `/evolution#<id>` target is opened or scrolled into view | `movementId` |
| `methodology_anchor_opened` | A `/methodology#<anchor>` link is followed | `anchorId`, `fromRoute` |
| `finder_completed` (future) | Finder returns recommendations | `productType`, `priorityCount`, `constraintCount` |
| `finder_to_compare` (future) | The Finder Compare handoff is used | `styleIds`, `context` |

Derived reports (SPEC3 section 75): most explored styles, most compared
pairs, most selected contexts, Compare -> dossier conversion, Finder ->
Compare conversion.

## Privacy constraints

- No personal data: no names, emails, free-text search queries, IP storage,
  or device fingerprints.
- No third-party advertising or cross-site trackers.
- Aggregate reporting only; raw events expire after 90 days.
- Respect Do Not Track and an explicit opt-out; ask for consent where the
  deployment jurisdiction requires it.
- Events describe product use, never a judgement of a style. Popularity is
  not evidence and must not feed evaluations, product fit, or Finder weights.

## Implementation notes for the future story

- One typed `trackEvent(name, properties)` module with a compile-time event
  map, so property names cannot drift.
- A no-op transport by default; a real transport only behind configuration.
- Proposed tests: the event map rejects unknown properties; `hasQuery` is the
  only search signal; the no-op transport makes no network request.
