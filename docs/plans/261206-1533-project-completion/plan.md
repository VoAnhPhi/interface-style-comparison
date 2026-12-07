---
title: "Project completion: hosting, analytics, AI online, taxonomy, touch QA"
description: "Close what is left after Spec 3 and US-026: housekeeping, a production host, privacy-first analytics, the AI Q&A online, the three-level taxonomy, and a touch QA pass."
status: pending
priority: P2
effort: 104h
branch: one feature branch per phase (named in each phase file)
tags: [infra, analytics, ai, research, ux, docs]
blockedBy: []
blocks: []
created: 2026-12-06
---

# Project completion

## Overview

Spec 3 is complete (`docs/product/spec-3/TASKS.md`, "Active phase: none"), and
the light landing with the shared header shipped as `US-026` (pushed to
`origin/developer` at `8d670817`). What is left, as proposed to the owner on
2026-12-06:

- Housekeeping: a flaky contrast case, `.hallmark/log.json`, and a proposed
  global rule.
- `S3-AI-003` (deferred): put the AI Q&A online.
- Taxonomy expansion (backlog, unsliced): design-system languages and
  interface patterns, which need an ADR first.
- Analytics (`S3-ANL-001` defined the events, no tracking yet).
- Pointer and touch polish (backlog, unsliced).

Two findings from the codebase scan change the shape of the plan:

1. **Hosting.** The repo has no host configuration, which first read as "not
   deployed". The owner corrected this on 2026-12-07: the site has been on
   Vercel from the start (connected in the Vercel dashboard). Phase 02 is not
   needed; phases 03 and 04 use Vercel (Web Analytics, Functions, a KV store)
   instead of Cloudflare when they are taken up.
2. **The "touch-point cursor" the backlog names is gone.** No custom cursor
   or drag-to-scroll code remains (drag-to-scroll was dropped in `US-025`), so
   that item becomes a measured touch QA pass, not a feature.

## Phases

| # | Phase | Effort | Depends on | Owner decision needed first | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | [Housekeeping](phase-01-housekeeping.md) | 3h | none | `.hallmark/log.json`; the global rule | completed 2026-12-07 |
| 02 | [Production hosting](phase-02-production-hosting.md) | 8h | 01 | Host, domain | not needed: on Vercel since the start |
| 03 | [Analytics](phase-03-analytics.md) | 14h | Vercel | Provider, consent model | deferred (owner: local first) |
| 04 | [AI Q&A online (`S3-AI-003`)](phase-04-ai-online.md) | 20h | Vercel | Monthly cap, per-visitor limit, bot check | deferred (owner: local first) |
| 05 | [Taxonomy expansion](phase-05-taxonomy-expansion.md) | 52h+ | 01 | decided 2026-12-07 (see the phase file) | in progress |
| 06 | [Touch and pointer QA](phase-06-touch-pointer-qa.md) | 7h | 01 | none | completed 2026-12-07 (real-device pass open) |

Owner, 2026-12-07: make the AI work inside the product locally first, then
Cloudflare or analytics. Done as `US-027` (in-product entries and a redesigned
`/ask`, dev server only); phase 04 later takes the same page online.

Recommended order before that decision: 01, 06, 02, 03, 04, 05. Small and unblocked work first;
hosting before anything that needs a server; the taxonomy last because it is
the largest and needs the most owner review. Phases 03, 04 and 05 are
independent of each other once 02 is done, and can swap.

## Rules every phase follows

- One feature branch per phase, cut from a freshly fetched `developer`;
  merging into or pushing `developer` only when the owner names it.
- The research rules hold: no scores, rankings, winners, or "popular" as
  evidence; every claim keeps its source and claim type; records pass review
  (`research-reviewed`, then owner approval) before they are published.
- No secret in the client bundle: nothing provider-side has a `VITE_` prefix.
- Gates: typecheck, lint, unit tests on every phase; the E2E specs a phase
  touches during work, the full suite once before it is handed back.
- New tests are proposed as a list at the end of each phase and written only
  when the owner picks them.
- Each phase ends with its story packet (`docs/stories/US-027` onwards) and the
  `TASKS.md` status line.

## Decisions the owner makes before each phase

Collected here so they can be answered in one sitting; each phase file repeats
its own with a recommendation.

1. Phase 01: commit `.hallmark/log.json` or ignore it; add the rule "if the
   user declines the direction question, ask for one to three reference
   sites" to `~/.claude/rules/00-core/claude.md`.
2. Phase 02: host (recommended: Cloudflare Pages, for the free tier, Pages
   Functions for the AI endpoint, KV for rate limits, and Web Analytics); a
   domain or the host's subdomain.
3. Phase 03: provider (recommended: cookieless Cloudflare Web Analytics for
   page views plus a self-owned event endpoint, or Plausible/Umami), and
   whether an opt-out link is enough (no cookies, no personal data).
4. Phase 04: monthly spend cap (OpenAI project budget), requests per visitor
   per day, whether to add a bot check (Turnstile), and whether `/ask` is
   linked from the header.
5. Phase 05: the ADR's three levels, which entries first, and whether
   languages and patterns get full dossiers or a lighter "reference" page.

## Out of scope

- New base styles beyond the 13.
- A CMS or editing UI for research records.
- Accounts, saved comparisons, or anything that stores personal data.
