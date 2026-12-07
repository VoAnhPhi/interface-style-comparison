# US-027 AI In The Product (Local)

## Status

implemented (2026-12-07); merged into `developer` and pushed

## Lane

normal (dev server only: nothing reaches the production build)

## Product Contract

The owner, 2026-12-07: make the AI work inside the product locally before
hosting or analytics. Of four directions (in-product entries, a Finder
advisor, a production-like local server, a local model), the owner chose the
in-product entries: an "Ask AI" entry in the header, questions prefilled from
the dossier, Compare and the Finder, and `/ask` redone in the landing's look
with citations that open the cited record.

## How It Works

```text
dossier / Compare / Finder -> AskAboutLink -> /ask?q=<question> (filled, not sent)
/ask -> POST /api/ai/ask (dev server) -> answerQuestion -> citations { kind, label, url?, href? }
```

- `server/ai/wire.ts`: `CitationLabel` gains `kind` (`source`, `claim`,
  `evaluation`, `fit`, `relationship`) and `href`. `server/ai/ask.ts` builds the
  href from the dossier's own detail ids: an evaluation opens
  `?detail=evaluation:<criterion>`, a product fit `?detail=fit:<productType>`,
  a relationship `?detail=relation:<id>`, a claim the style's dossier; a source
  keeps its outside `url`.
- `src/components/ask/askRoute.ts`: `ASK_ROUTE`, `ASK_QUESTION_PARAM` (`q`),
  `getAskRoute(question)`. The page fills the field and puts the caret at its
  end; it never sends on its own, because every question is billed.
- `src/components/ask/AskAboutLink.tsx`: the in-page link. The dossier,
  Compare (two or more styles) and the Finder (with recommendations) render it
  under `import.meta.env.DEV` at the call site, so the build folds the branch
  and its strings away.
- `SiteHeader`: an "Ask AI" pill before the route's action, dev only, hidden
  at 1000px and below (measured: the header stays one 64px row from 781px).
- `src/styles/ask-entry.css`: the entry styles, loaded from `main.tsx` by a
  dynamic import under `import.meta.env.DEV`.
- `/ask` (`AskPage.tsx`, `ask.css`): centred serif head over a colour wash,
  one question card, suggested questions, answer cards whose citations show
  their kind and open the record, "Draws on" chips linking to dossiers, a
  pending card, and cost and tokens folded into a disclosure.

## Acceptance Criteria

- Every citation that names a record opens it; sources open their own page.
- A question from another page arrives filled in and is not sent.
- The production build has no `Ask AI`, `AskPage`, `api/ai`,
  `OPENAI_API_KEY`, `ask-about`, `site-header-ask`, or `ask-entry`.
- No page scrolls sideways at 390px; the header stays one row.

## Validation

| Layer | Proof |
| --- | --- |
| Unit | 362 passed |
| Integration | `npm run typecheck`, `npm run lint` clean |
| E2E | Full suite on the build: 248 passed, 10 skipped (existing skips) |
| Platform | Dev server, with a canned answer (no question billed): `?q=` fills the field and focuses it; three citations render as two dossier links and one source link; the evaluation citation opens the Glassmorphism dossier on "Accessibility"; `/ask` at 390px is 390 wide; header 64px at 781 to 1440px on `/finder` and `/styles`. Build grep: none of the strings above |
| Release | Committed on `feat/ai-in-product` (`7da29fa8`, `bc9518a4`), fast-forwarded into `developer` and pushed on 2026-12-07 at the owner's request |

## Not Verified

- A real question through OpenAI with the new citation hrefs: the canned
  answer used real record ids, but the server's label and href building ran
  only through typecheck. The owner's first real question confirms it.

## Harness Delta

None.
