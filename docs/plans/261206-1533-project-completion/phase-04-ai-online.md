# Phase 4: AI Q&A online (`S3-AI-003`)

## Context links
- Boundary: ADR `docs/decisions/0011-ai-readiness-boundary.md`.
- Local trial: `docs/stories/US-024-local-ai-trial.md` (OpenAI `gpt-6-luna`,
  owner accepted 2026-12-04).
- Server code: `server/ai/ask.ts` (`answerQuestion(input, config)`, approved-only
  grounding, `parseResearchAnswer`), `openai.ts`, `wire.ts`, `pricing.ts`
  (`estimateCostUsd`), `devServer.ts` (Vite plugin, `apply: "serve"`).
- Client gate today: `src/App.tsx` mounts `AskPage` only when
  `import.meta.env.DEV`.

## Overview
- Priority: P3. Effort: 20h. Branch: `feat/ai-online`. Story `US-029`.
  Depends on phase 02 (a host with server functions).
- Serve the same `/ask` page in production through a server function on the
  host, with a hard monthly spend cap, a per-visitor request limit, and a kill
  switch, without changing the answer contract.

## Owner decisions (before starting)
1. Monthly cap. Recommended: a hard limit on the OpenAI project (the
   dashboard budget) plus the same figure enforced server-side, for example
   USD 10 a month to start.
2. Per-visitor limit. Recommended: 10 questions per visitor per day, and a
   global daily ceiling derived from the cap.
3. Bot check. Recommended: Cloudflare Turnstile (free, no cookies for the
   visitor) on the first question of a session.
4. Exposure: whether `/ask` is linked from the header or the landing, or only
   reachable by URL during a soft launch.

## Requirements
- The key lives only in the host's encrypted secrets (`OPENAI_API_KEY`), never
  in a `VITE_` variable, the bundle, or the repo.
- `answerQuestion` is reused unchanged; the function is a thin adapter (request
  parsing, limits, response), so dev and production give the same answers.
- Every answer still passes `parseResearchAnswer`; a failed parse returns the
  existing error shape, never raw model text.
- Limits: per visitor (a salted hash of IP plus a daily rotating salt, so no
  raw IP is stored) and a global spend counter updated from `estimateCostUsd`
  after each call; over either limit, a clear message and no model call.
- Kill switch: one environment flag turns the endpoint off and the page shows
  "Questions are paused" without a deploy.
- The production build includes `AskPage` only when `VITE_AI_ENABLED=true`
  (a public flag, not a secret); otherwise the build checks from `US-025`
  still hold.

## Steps
1. Extract the transport-free core: confirm `answerQuestion` has no Vite or
   Node-only dependency the function runtime lacks (the host's runtime is
   Workers-style: `fetch`, no `fs`); adjust `openai.ts` to use `fetch` only.
2. `functions/api/ai/ask.ts`: parse, Turnstile check, rate limit (KV, keys
   `rl:<day>:<visitorHash>`, TTL 1 day), spend check (`spend:<month>` in KV),
   call `answerQuestion`, add the estimated cost, respond.
3. Client: `src/App.tsx` mounts `AskPage` when `import.meta.env.DEV ||
   import.meta.env.VITE_AI_ENABLED === "true"`; the page posts to the same
   path; it shows the limit, paused, and error states the endpoint returns.
4. Secrets and flags in the host dashboard (owner): `OPENAI_API_KEY`,
   `AI_MODEL`, `AI_MONTHLY_CAP_USD`, `AI_DAILY_PER_VISITOR`, `AI_ENABLED`,
   Turnstile keys.
5. Soft launch on a preview URL: ask 20 real questions, check every answer
   cites approved records only, check the counters, hit the per-visitor
   limit, flip the kill switch.
6. Update ADR 0011's status, `TASKS.md` (`S3-AI-003` completed), and write
   `docs/operations/ai.md` (where the key lives, how to rotate it, how to
   raise or pause the cap).

## Todo
- [ ] Owner decisions: cap, limit, bot check, exposure
- [ ] Core runs on the function runtime (fetch only)
- [ ] Function with Turnstile, rate limit, spend cap, kill switch
- [ ] Build flag mounts `/ask` only when enabled
- [ ] Secrets set by the owner; soft launch checks on preview
- [ ] ADR, tasks, operations doc; story `US-029`

## Success criteria
- Production `/ask` answers with citations to approved records only.
- The 11th question from one visitor in a day is refused without a model call.
- With the monthly counter at the cap, every request is refused without a
  model call.
- The kill switch pauses the feature within a minute, no deploy.
- A build with `VITE_AI_ENABLED` unset still has no `AskPage` and no key.

## Risks
- Cost: a loop or abuse could burn the budget; the provider-side hard limit is
  the backstop if the server counter is wrong.
- Prompt injection through the question: already treated as data in the user
  turn (ADR 0011); the soft launch includes three injection attempts.
- Model deprecation: `AI_MODEL` is configuration; the price table in
  `pricing.ts` needs the new model before switching.

## Proposed tests (owner picks)
- Unit: the function refuses over the per-visitor and monthly limits without
  calling the model (mocked transport); the kill switch returns the paused
  shape; a parse failure never returns raw text.
- E2E (preview): `/ask` renders when enabled and is absent when disabled.
