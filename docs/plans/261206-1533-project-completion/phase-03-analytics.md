# Phase 3: Analytics

## Context links
- Event taxonomy and privacy rules: `docs/product/spec-3/ANALYTICS_EVENTS.md`
  (`S3-ANL-001`, 2026-10-04).
- Routes that fire events: Explorer and dossier (`src/components/workspace/`),
  Compare (`src/components/compare/`), Finder (`src/components/finder/`),
  Evolution, Methodology, landing.

## Overview
- Priority: P3. Effort: 14h. Branch: `feat/analytics`. Story `US-028`,
  task `S3-ANL-002` (new).
- Implement the defined taxonomy behind one typed module, cookieless, with no
  personal data, so the owner can see which directions people explore,
  compare, and choose, without ever turning usage into a judgement of a style.

## Owner decisions (before starting)
1. Provider. Recommended: **Cloudflare Web Analytics** for page views (free,
   cookieless, no banner) plus custom events sent to a small Pages Function
   that writes daily aggregates (counts per event and property value) to D1
   or KV; nothing per visitor is stored. Alternatives: Plausible (paid, has
   custom events and a dashboard), Umami (self-hosted, free).
2. Consent: with no cookies and no personal data, an opt-out link in the
   footer and Do Not Track / Global Privacy Control respected is enough in
   most jurisdictions; the owner confirms for where the site is aimed.

## Requirements
- One `trackEvent(name, properties)` in `src/analytics/` with a compile-time
  event map (`EventMap`), so an unknown event or property fails typecheck.
- Transport chosen by configuration: no-op by default (dev, tests, and any
  build without the endpoint), the real transport only in production.
- `navigator.sendBeacon` (fallback `fetch` with `keepalive`); never blocks
  navigation; failures are silent.
- Respect `navigator.doNotTrack === "1"`, `navigator.globalPrivacyControl`, and
  a footer opt-out stored in `localStorage` (try/catch: the page works when
  storage throws).
- Never send: free text (the search query is reduced to `hasQuery`), IP (the
  endpoint does not store it), user agent, or anything that identifies a
  visitor. Raw events, if any, expire after 90 days.
- Popularity never feeds evaluations, product fit, or Finder weights.

## Steps
1. `src/analytics/events.ts`: the event map from `ANALYTICS_EVENTS.md`, with
   the two Finder events moved from "future" to live (`finder_completed`,
   `finder_to_compare`) and `landing_cta_clicked` (`target`) added for the new
   landing; update the doc in the same change.
2. `src/analytics/track.ts`: `trackEvent`, the opt-out check, transport
   selection from an `import.meta.env.VITE_ANALYTICS_ENDPOINT` URL (a public
   URL, not a secret).
3. Wire each event at the one place its state settles: dossier render
   (`style_viewed` with `source` read from navigation state or `direct`),
   Explorer filters (debounced), Compare (view, style and context changes,
   URL normalisation, dossier link), Evolution (movement opened), Methodology
   (anchor followed), Finder (completed, Compare handoff), landing CTAs.
   React StrictMode runs effects twice in dev: guard so one view sends one
   event.
4. Endpoint (if the self-owned option is chosen): a Pages Function
   `functions/api/event.ts` that validates the body against the same event
   names, drops anything else, and increments `date:event:property=value`
   counters. No IP, no user agent written.
5. Footer: "Analytics: on / off" toggle with one sentence on what is counted.
6. Report: a short `docs/operations/analytics.md` listing the derived reports
   (most explored styles, most compared pairs, most chosen contexts, Compare
   to dossier and Finder to Compare conversion) and how to read them.

## Todo
- [ ] Provider and consent decided
- [ ] Event map and `trackEvent` with no-op default
- [ ] Events wired on all routes, StrictMode-safe
- [ ] Endpoint and aggregates (self-owned option)
- [ ] Footer opt-out; DNT and GPC respected
- [ ] Docs updated; story `US-028`

## Success criteria
- In dev and tests, no network request is made by analytics.
- On a preview deploy, each event in the map is received once per action, with
  only its declared properties.
- With DNT, GPC, or the opt-out set, nothing is sent.

## Risks
- Over-collection creeping in later: the typed map and the endpoint's
  allow-list are the guard; review any new property against the privacy rules.

## Proposed tests (owner picks)
- Unit: the event map rejects an unknown property (type test); `hasQuery` is
  the only search signal; the no-op transport makes no request; DNT, GPC and
  opt-out each stop sending.
- E2E: one dossier view sends exactly one `style_viewed` (request intercepted).
