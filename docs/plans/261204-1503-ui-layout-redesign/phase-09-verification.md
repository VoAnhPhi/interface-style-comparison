# Phase 9: Verification, tests, and documentation

## Overview
- Priority: P1. Effort: 14h (per-page measurement also runs at the end of
  phases 4-7).

## Per-page measurement (end of phases 4-7)
- `e2e/metrics/page-metrics.mjs` (phase 0) against `vite preview`, compared to
  `reports/baseline-446d2270.json`, at 1440 and 375 typical. The full matrix
  (1024, 768, 320, 812x375; long-text, empty) runs once, here.
  <!-- Red Team: finding 5 -->
- Screenshots to `~/Pictures/Claude/interface-style-comparison/redesign/<page>/`
  at 1440 and 375, viewed before reporting.
- Stop any running `vite preview` before E2E: `reuseExistingServer` reuses a
  stale build locally. <!-- Red Team: finding 14 -->

## Content checks
- Sentence check script (`e2e/metrics/sentence-check.mjs`): every text string in
  the research records appears in the rendered DOM of its page, panel text
  included; diffed against a run on `446d2270`. <!-- Red Team: finding 6 -->
- Find-in-page reaches panel text (`hidden="until-found"` or equivalent).
- Specimen computed styles unchanged for all 13 styles (phase 3 diff).

## Tests
- Per phase, the named unit and E2E suites (phases 0, 3-7 list them); here the
  full set: `npm run typecheck`, `npm run lint`, `npm test`, `npx playwright test`
  (Firefox and WebKit smoke included); no chunk over 500 kB.
- Existing assertions change only where a contract changed on purpose, and the
  report names each one. Hallmark's rule: no test edited just to pass.
- Proposed tests (not written unless the owner picks them): budgets per page,
  frame depth, reading size, detail parser (prototype keys, unknown ids,
  length), sentence check in CI, reduced motion.

## Build-output gate
- Grep `dist/` for dev-only names (`api/ai`, `AskPage`, `Ask the research`,
  `OPENAI_API_KEY`, `research-ai-dev-server`); any hit fails.
  <!-- Red Team: finding 15 -->

## Documentation
- Story `docs/stories/US-025-layout-redesign.md`: owner decisions, budgets,
  before/after numbers, Hallmark record, evidence.
- `CURRENT_STATE.md`, `TASKS.md`, `ROADMAP.md`, README, `PROPOSED_TESTS.md`;
  record the US-021 option and the US-019 guards as decided in phase 1.
- Remove the old tokens and per-page token sets once no page uses them.
- Harness story and trace; project memory.

## Open from earlier phases
- One unidentified failure in `layout.spec.ts` / `contrast.spec.ts` (chromium) on 2026-12-05,
  1 run in about 420 test runs; not reproduced in 6 later runs including `--repeat-each=3`.
  Watch for it in the full suite with the failing test's name kept.

## Result (2026-12-05)

- Old tokens: `:root` now maps the page token names (`--bg`, `--text`, `--line`, ...)
  onto Hum; the per-page copies in Compare, Evolution, Methodology, the dossier, the
  gallery, and the search palette are gone, except the two `--accent-soft` overrides kept
  for contrast. `.dossier-stage` keeps the pre-redesign values, so the renderers and
  their reference sections never change. The status hues (`--green`, `--yellow`,
  `--orange`, `--red`) stay. Proof: HEAD and the refactor compared element by element on
  22 routes at 1440 and 375; the only differences are inherited ink on wrapper elements
  and the Hum gallery; specimens 0 differences.
- Sentence check: `e2e/metrics/sentence-check.mjs` (new): 3,141 strings, 0 missing on
  the build and on `446d2270` (`reports/sentence-check.json`).
- Full matrix: `reports/phase-09.json` at 1440, 1024, 768, 375, 320.
- Gates: typecheck, lint clean; npm test 362; `npx playwright test` 248 passed, 10 skipped
  (existing skips); the earlier unidentified failure did not recur.
- Build output: no dev-only names; largest chunk 231 kB.
- Documentation: `docs/stories/US-025-layout-redesign.md`; CURRENT_STATE, TASKS, ROADMAP,
  PROPOSED_TESTS (16-19), the story index; US-019 and US-021 open items closed by the
  phase 1 decisions; Harness story US-025 (verify `npm test`: pass) and trace.
- Not done: the 812x375 viewport in the metrics matrix (the script takes widths only);
  long-text and empty states were covered in earlier phases' scripts, not re-measured.

## Success criteria
- Every page within its budgets at 1440 and 375, or the gap named and accepted.
- All gates green; owner approves merging `feat/layout-redesign` into
  `developer` and pushing.
