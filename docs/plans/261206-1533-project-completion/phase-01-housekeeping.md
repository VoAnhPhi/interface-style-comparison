# Phase 1: Housekeeping

## Context links
- Flaky case: `e2e/contrast.spec.ts` (claymorphism normalized sections), seen
  failing once under the full parallel run on 2026-12-06 with headings at
  1.00:1, passing alone.
- Hallmark build log: `.hallmark/log.json` (untracked); tracked today:
  `.hallmark/.gitignore`, `.hallmark/salt`.
- Global rules: `~/.claude/rules/00-core/claude.md` ("For an open visual brief
  ... offer 3-4 concrete style directions before drawing anything").

## Overview
- Priority: P2. Effort: 3h. Branch: `chore/completion-housekeeping`.
- Three small items that should not wait for the larger phases.

## Requirements
- The contrast spec gives the same answer under the full parallel run as alone.
- `.hallmark/log.json` is either tracked or ignored, never left dangling.
- The global rule change happens only with the owner's approval.

## Steps
1. Flaky contrast case.
   1. Reproduce: `npx playwright test e2e/contrast.spec.ts --project=chromium
      --repeat-each=20 --workers=4`, then the full suite twice. Record the
      failure rate.
   2. 1.00:1 means the text pixels equal the background: the text had not
      painted when the screenshot was taken (font swap, a reveal, or a lazy
      section). Read how the spec waits before it samples (`settle`,
      `document.fonts.ready`, open disclosures) and log the computed opacity
      and font status of a failing heading at capture time.
   3. Fix the wait in the spec helper (wait for fonts and for the target's
      final opacity), not by adding retries.
   4. Confirm: the same `--repeat-each=20` run and two full runs, zero failures.
2. `.hallmark/log.json`. Recommended: commit it, as `salt` already is; it is
   the rotation history Hallmark reads so a later build does not repeat the
   last shape. Alternative: add `log.json` to `.hallmark/.gitignore`.
3. Global rule (owner approval in chat first). Proposed line under
   "Hand-back" in `claude.md`: "If the user declines or skips the direction
   question, ask for one to three reference sites in plain text; never pick a
   theme on their behalf." Evidence: two rejected landing drafts on
   2026-12-05/06 before the owner gave references.

## Todo
- [x] Reproduce and log the flaky case: 2 of 20 failed (`--repeat-each=20 --workers=4`)
- [x] Fix: `findLowContrastText` loads lazy images, waits for a still layout, and repeats the pass if the root moved between measuring and capturing; 20 of 20 and the whole spec x3 (39 of 39) green
- [x] `.hallmark/log.json` committed (`21213826`, owner: commit)
- [x] Global rule added to `claude.md` (owner: yes, 2026-12-07)

## Success criteria
- `--repeat-each=20` and two full suites: 0 contrast failures.
- `git status` clean of `.hallmark/log.json`.

## Risks
- The flake may come from the machine under load, not the spec. If logging
  shows the text painted and the sample still wrong, look at the sampler, not
  the wait.

## Proposed tests (owner picks)
- None new: this phase fixes an existing spec.
