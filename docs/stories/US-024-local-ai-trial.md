# US-024 Local AI Trial

## Status

implemented (2026-12-04)

## Lane

normal (a dev-server endpoint and a dev-only page; the production build is
unchanged)

## Product Contract

`S3-AI-002`, scoped to a local trial. A reader asks a research question in
words at `/ask`, and gets an answer built only from the approved research
records, with each part citing the records it rests on. No scores, rankings,
or winners. The page and its endpoint exist only on the dev server.

## Owner Decisions

- 2026-12-04: OpenAI, model `gpt-6-luna`, chosen mainly on price. `gpt-5-nano`
  costs less per token but OpenAI marks it deprecated.
- 2026-12-04: the owner tried the page with a real key and accepted it.
- Not decided: putting the feature online. That needs hosting, a spend cap,
  and a request limit (`S3-AI-003`).

## How It Works

```text
/ask -> POST /api/ai/ask (dev server) -> OpenAI Responses API -> parseResearchAnswer -> /ask
```

- `server/ai/devServer.ts` is a Vite plugin with `apply: "serve"`. It reads
  `OPENAI_API_KEY` (and optional `AI_MODEL`, `AI_REASONING_EFFORT`) from
  `.env.local` on every request. The names have no `VITE_` prefix, so Vite
  never puts them in the page.
- `server/ai/ask.ts` builds the approved-only grounding once, sends it as the
  stable developer message so OpenAI's automatic prompt cache can reuse it,
  and checks every answer with the existing `parseResearchAnswer` before the
  page sees it.
- `server/ai/openai.ts` calls `POST /v1/responses` with a strict JSON schema
  (`RESEARCH_ANSWER_OUTPUT_SCHEMA`), `store: false`, and 25,000 output tokens
  for reasoning and the answer. It retries once on overload or a per-minute
  limit, never on billing or request errors.
- `server/ai/pricing.ts` estimates each request's cost from OpenAI's published
  prices (checked 2026-12-04). The page shows tokens, the estimate, and the
  session total. These numbers are trial diagnostics, never research content.
- `App.tsx` registers `/ask` only when `import.meta.env.DEV` is true, so the
  build drops the page and its chunk.

## Setup

Copy `.env.example` to `.env.local`, add the key, run `npm run dev`, and open
`/ask`. `.env.local` is ignored by git.

## Acceptance Criteria

- Without a key, the endpoint answers 503 with `missing-key`; any method but
  POST gets 405.
- The production build contains no `/ask` page, endpoint path, key name, or
  plugin name.
- An answer that cites an unknown id or reads as a ranking is not shown; its
  validation issues are.

## Validation

| Layer | Expected proof |
| --- | --- |
| Unit | Existing suites. No new tests; proposals 14-15 in `PROPOSED_TESTS.md` |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | `npx playwright test` (the build has no `/ask`) |
| Platform | Dev-server checks and the owner's real questions, listed under Evidence |
| Release | Committed and pushed on `developer`, 2026-12-04 |

## Harness Delta

None.

## Evidence

- Without a key: `POST /api/ai/ask` answered 503 `missing-key`, `GET` 405.
- A build into a scratch folder had no file mentioning `api/ai/ask`,
  `Ask the research`, `OPENAI_API_KEY`, or the plugin name, and no chunk over
  500 kB.
- With mocked answers at 1440 and 375px: no sideways scroll, no text under
  12px, nothing crossing its card, and a clean console. Both the answer card
  and the contract-error card were checked.
- With a real key, the owner asked questions and reported that it works and
  is acceptable. The agent did not see those answers or their cost; the dev
  server log had no errors.

Gates on the final tree, 2026-12-04:

- `npm run typecheck` and `npm run lint`: exit 0 (`server/` is now type-checked).
- `npm test`: 26 files, 350 tests passed.
- `npx playwright test` (builds first): 218 passed, 10 skipped. The build in
  `dist/` has no file mentioning `api/ai/ask`, `Ask the research`, or
  `OPENAI_API_KEY`, and no chunk over 500 kB.
