# Phase 2: Hallmark redesign set-up and direction

<!-- Red Team: rewritten for finding 9 (2026-12-04), after reading
     ~/.claude/skills/hallmark/SKILL.md and references/redesign.md -->

## Context links
- `content-architecture.md` (phase 1): the brief Hallmark builds against
- Hallmark: `~/.claude/skills/hallmark/SKILL.md`, `references/redesign.md`
- Project gates: `docs/QUALITY_GATES.md`, `.agents/skills/agency-ui-designer`,
  `.agents/skills/agency-ux-architect`

## How Hallmark actually runs (and how this plan fits it)
- `/hallmark redesign <target>` is a build, not a mockup step. The target is the
  code (the route folders and stylesheets), never a Markdown file.
- It needs a clean git tree (phase 0 and 1 commits give one) so the redesign is
  one diff per page that can be read and reverted.
- It records `before` screenshots and a record of every link, id, handler, and
  test hook with `sloplint --render --before`, then checks nothing was dropped
  (`--kept`) after each page.
- It keeps the wiring and the words: no route removed, no component tree
  replaced without a file-level plan the owner approved (its Picks block "Files"
  row), and no test edited just to make the redesign pass. Owner decision "keep
  every sentence" maps to its stamp `copy: verbatim`.
- It deals three themes and normally picks one itself. The owner wants to
  choose (global rule: offer directions for an open visual brief), so the
  three dealt themes and their pictures go to the owner as a custom request.
- Its Floor already bans a card inside a card and caps about 80 words per
  screen; phase 1 budgets and principle 3 agree with it.

## Steps
1. Owner types `/hallmark redesign` naming the targets (`src/components`,
   `src/styles`, `src/App.css` chrome rules) and points it at
   `content-architecture.md` for what must stay and what is wrong.
2. Hallmark pre-flight, `before` capture, and read; record what ran.
3. Owner chooses one of the three dealt themes.
4. Picks block with the Files row: the owner approves the file-level plan for
   phases 3-7 (which components are rebuilt, which files change).
5. Record the decision and the rejected themes in `visual-direction.md`; commit.

## Success criteria
- One approved theme; an approved Files row; the `before` record in `.hallmark/`.

## Risks
- A theme that echoes Modern SaaS or Minimal / Clean makes those styles harder
  to read as subjects: check each dealt theme against the 13 thumbnails.
- Hallmark's sweep must run after every page phase (3-7), not only here.
