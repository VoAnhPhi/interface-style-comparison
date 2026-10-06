# US-019 Declutter Pages, Gallery Landing, And AI Readiness

## Status

in_progress

## Lane

high-risk (touches every route, URL/anchor/scroll contracts, and existing tests)

## Product Contract

- Every route shows less text at once: summary first, details behind
  keyboard-reachable disclosure or visual encodings. Research data is not
  deleted; full text stays reachable.
- The landing (`/`) is rebuilt from scratch in the Gallery direction: a
  full-bleed hero with a short headline and one CTA, a horizontal strip of all
  13 styles with large images and one-line labels linking to `/styles/:slug`,
  and a compact stat row (13 styles, 6 criteria, 10 contexts).
- AI integration is prepared as architecture only: no AI UI, no real API
  call, no secret in the client bundle.

## Owner Decisions (2026-10-07)

- Landing direction: Gallery (chosen over interactive specimen, Swiss grid,
  and dark AI-first).
- Text reduction scope: all pages now (landing, dossier, Compare, Explorer,
  Evolution, Methodology).
- AI scope: architecture preparation only.
- Orchestration: workflows approved, under 10 agents per phase, report after
  each phase.
- Commits: one local commit per implementation step on `developer`; no push.

## Baseline (dev build, 1440x900, words inside `main` / page height)

| Route | Words | Height |
| --- | --- | --- |
| `/` | 582 | 6723px |
| `/styles/modern-saas` | 5417 | 20739px |
| `/compare?styles=modern-saas,glassmorphism&context=dashboard` | 1576 | 6025px |
| `/evolution` | 7276 | 24316px |
| `/methodology` | 3958 | 22229px |

## Relevant Product Docs

- `SPEC.md`, `SPEC2.md`, `SPEC3.md`
- `docs/product/spec-3/CURRENT_STATE.md` ("What Must Be Preserved")
- `docs/product/spec-3/FINDER_RULES.md` (overlaps a future style advisor)
- `docs/QUALITY_GATES.md`

## Acceptance Criteria

- Each route meets the word budget agreed in the design phase.
- URL contracts, anchor ids, and scroll restoration keep working; a deep
  link into collapsed content opens it and lands on it.
- WCAG 2.2 AA, one `h1` and one `main` per route, no sideways scroll at 320px,
  reduced motion respected.
- AI module: provider-agnostic interface, deterministic grounding export of
  research records with source ids, prompt contract, ADR; nothing calls a
  network.

## Checkpoint And Resume

Update this table at the end of every phase. After a usage-limit reset, a
session reads this section first and resumes from the first phase that is not
`done`.

| Phase | State | Workflow run | Output |
| --- | --- | --- | --- |
| 1. Design (per-page proposals + cross-page critique) | done | `wf_31b24fa3-9ed` | `docs/stories/US-019-design-output.json` |
| 2. Owner review of the plan | deferred: owner set a goal to continue without pausing; agent defaults below await review | - | Design Output section |
| 3. Implement | not started | - | - |
| 4. Review and browser QA | not started | - | - |

Resume rules:

- Same session: relaunch the workflow with its saved script and
  `resumeFromRunId`; finished agents return cached results.
- New session: workflow caches do not carry over. Re-run only the phases not
  marked `done`; the design output, once recorded below, is the input for
  implementation.
- Implementation steps own disjoint files and are committed one by one on
  `developer` only with owner approval, so an interrupted step can be
  identified with `git status` and redone without touching finished ones.

## Design Output

Full proposals and the cross-page critique: `docs/stories/US-019-design-output.json`
(`proposals[]` per page, `critique` with shared components, conflicts,
contract violations, missing items, implementation order, and tests that
change on purpose). Implementers follow `critique` where it overrides a
proposal.

Word-count method: innerText words of `main` at 1440x900 with every
disclosure closed. Targets: landing 110, dossier 1100, Compare 420 (baseline
re-measured with `context=dashboard-admin`), Evolution about 1450,
Methodology 1100, Explorer gallery about 120.

Implementation steps (each step owns its files; see `critique.implementationOrder`):

1. Shared primitives: LevelBadges, Disclosure + DisclosureGroup +
   ExpandAllButton, useRememberedOpen, revealInPageTarget, styleImagery +
   StyleCard, SiteHeader props, researchStatus.
2. Landing rebuild (Gallery), GSAP removed from the landing.
3. Compare declutter.
4. Evolution declutter.
5. Methodology declutter.
6. AI domain contract (`src/domain/ai`), no UI, no network.
7. Dossier summary-first.
8. Workspace shell and Explorer gallery (after 7).
9. Docs, then completion gates on the final tree.

### Agent defaults for the open owner questions (2026-10-07, pending review)

The owner asked to continue without pausing, so the critique's recommended
option was taken for each question. Any of them can be reversed.

1. `/styles` without a slug becomes a filterable gallery with no dossier.
2. The landing uses the shared `SiteHeader`, static, no overlay; nav label
   "Research sections"; "Styles" goes to `/styles`.
3. Old landing anchors `/#criteria`, `/#compare`, `/#history`, `/#about`
   open the landing at the top; `#directions` and `#top` stay.
4. Disclosure memory (`useRememberedOpen`) is required on every page.
5. One research status pill, "Research draft" or "Approved", with both raw
   statuses in its accessible description.
6. Hero image: Claymorphism. Images whose manifest licence is "Unknown" are
   not given new prominence; the strip uses a known-licence image for that
   style when one exists, otherwise keeps the current one and flags it.
7. Explorer cards use the same editorial labels as the landing.
8. Dossier nav drops Strengths and Anatomy (14 to 12 links); flagged
   evaluation reasons ("Requires care", "Weak") stay visible.
9. Evolution keeps the impact sentence visible (about 1450 words) and shows
   the section bar on desktop.
10. Compare criteria reasons collapse with a per-row "Why" and one
    "Show all reasons" button.
11. AI: domain contract only; `src/services/ai`, `VITE_AI_ENDPOINT` and
    `.env.example` wait for the proxy phase; ADR 0011 keeps the provider
    open and stays local because `docs/decisions/` is gitignored.
12. The word-count method and targets above.

## Token Log

Measured from the session and subagent transcripts (cache write, cache read,
output). Output counts in transcripts can lag for agents still running.

| Point | Cache write | Cache read | Output |
| --- | --- | --- | --- |
| Phase 1 in progress (2026-10-07) | 590,782 | 6,826,106 | 23,902 |
| Phase 1 done, incl. an interrupted first run (2026-10-07) | 1,617,281 | 29,494,408 | 226,111 |

## Harness Delta

None yet.

## Evidence

Pending.
