# Content architecture (phase 1)

Status: approved by the owner on 2026-12-04 (decisions at the end). Measured on the dev server at
commit `aa5b1758` (phase 0 done), 1440x900 unless noted. Inputs:
`reports/baseline-446d2270.json`, `reports/phase-00.json`,
`reports/anchor-inventory.json`, and the record inventory below.

## The reading model

Two layers on every page:

- **Glance layer** (on the page): what a reader should remember. Drawn levels
  and comparisons, the style's own definition, and every flagged risk.
- **Read layer** (one click, one surface): the full reasons, strengths, risks,
  conditions, claim types, evidence, and sources, exactly as the records hold
  them, plus a "read all" view per group so no one needs one click per item.

No sentence is written, shortened, or deleted. A sentence either stays on the
page or moves to the read layer. Read-layer text stays in the DOM, so
find-in-page and print still reach it.

## Glance rule (owner decision needed)

Choosing sentences one by one for 13 styles would mean several hundred owner
approvals. Instead the glance layer is defined by a rule over the existing
fields, and the owner approves the rule.

Flagged means: evaluation `requires-care` or `weak`, performance risk `high` or
`very-high`, product fit `not-recommended` or `low`.

| Rule | On the page | Moves to the read layer |
| --- | --- | --- |
| **A (recommended)** | Definition and summary; every level as a word on a strip; for flagged items, their existing `risks` list | All `reason` text, strengths, conditions, evidence, sources, claims |
| **B** | As A, plus the `reason` of every flagged item (today's behaviour, US-021) | The rest |

Glance-layer words per dossier (record text only; labels counted as 3 words
per item; renderer, specimen, and reference tabs excluded):

| Style | Flagged evaluations | Flagged fits | Rule A | Rule B |
| --- | --- | --- | --- | --- |
| Modern SaaS | 1 | 1 | 169 | 212 |
| Minimal / Clean | 1 | 1 | 161 | 261 |
| Enterprise / Admin | 2 | 4 | 199 | 392 |
| Editorial / Portfolio | 6 | 3 | 277 | 601 |
| Glassmorphism | 8 | 1 | 359 | 808 |
| Neo-brutalism | 3 | 4 | 200 | 369 |
| Material / Fluent-like | 1 | 2 | 171 | 291 |
| Neumorphism | 7 | 6 | 370 | 888 |
| Flat Design | 2 | 2 | 188 | 294 |
| Skeuomorphism | 7 | 4 | 329 | 721 |
| Claymorphism | 6 | 5 | 337 | 746 |
| Dark Futuristic | 3 | 3 | 246 | 501 |
| Web 2.0 Gloss | 7 | 5 | 402 | 916 |

The whole record per dossier is about 2,700 to 4,300 words (evaluations
973-1,237, product fit 494-795, Visual DNA 167-240, sources 285-557, claims
616-1,090).

US-021's open options map onto this choice: rule A applies "collapse flagged
reasons" to every criterion (risk lists stay visible) and "collapse the source
list" (sources move to the read layer); rule B is "accept a larger budget".

## Pages

Section positions and words today (closed / all disclosures open), dossier
measured on Modern SaaS and Neumorphism:

| Page | Section (screen at 1440) | Closed | Open |
| --- | --- | --- | --- |
| Dossier | Visual reference with reference tabs (0.5) | 408-427 | 912-1,051 |
| | Overview (4.3-4.7) | 39-44 | 148-205 |
| | Visual DNA (4.6-5.1) | 25-26 | 278-282 |
| | Same-context specimens (5.6-6.1) | 122-123 | 310-311 |
| | Evaluation (7.0-7.5) | 63-391 | 1,464-1,517 |
| | Product fit (7.7-8.9) | 50 | 885-1,106 |
| | Related directions (8.4-9.6) | 33-34 | 223-236 |
| | Sources (8.9-10.0) | 132-207 | 2,004-2,313 |
| Evolution | Timeline (0.9) / Transitions (8.1) / Map (10.5) / Taxonomy (11.7) / Sources (12.9) | 691 / 281 / 122 / 159 / 272 | 3,046 / 1,790 / 2,550 / 258 / 1,366 |
| Methodology | 16 sections from 0.5 to 12.1; largest Evaluation criteria (162 / 563) | 27-162 each | 12-563 each |
| Compare | Setup (0.4), At a glance (0.9), Specimens (1.4), Criteria (2.6), Visual DNA (3.7), Guidance (4.6) | 65 / 93 / 253 / 109 / 114 / 154 | 102 / 93 / 287 / 109 / 771 / 390 |
| Finder | Answers and results | 544 | 2,897 |

### Dossier

- **Question:** what is this style, what does it look like, where does it fit,
  and what does it risk?
- **First screen:** name, definition and summary, status, and the live scene
  (done in phase 0).
- **Glance layer:** Visual DNA as one strip of 8 levels; evaluation as one strip
  of 10 criteria with flagged risk lists visible; product fit as one strip of 10
  product types with `not-recommended` and `low` risks visible; related
  directions as names with their relationship; the same-context specimen as one
  framed object.
- **Read layer:** per item, the full record in the detail panel; "read all" per
  strip (all 10 evaluation reasons in order, and so on); all sources with their
  limitations and claims.
- **Moves, not deletions:** the decision-guide rail repeats product fit, so it
  folds into the product-fit strip; the style list rail becomes a switcher in
  the dossier header (owner decision below). The reference tabs inside the
  renderer (Strengths and risks, Tokens, Anatomy, Examples) stay with the
  renderer, which keeps its own look (principle 7).

### Evolution

- **Question:** how did interface styles change from 2000 to 2026, and why?
- **First screen:** the periods chart of the 14 movements and the three
  overview links (what changed, why, what influenced it).
- **Glance layer:** one row per movement (name, period, status) on a timeline;
  transitions as named arrows between movements; the relationship map; the
  taxonomy guide as a compact table.
- **Read layer:** each movement's story, each transition's story, and the
  sources, in the detail panel; "read all" for movements and for transitions.
- **Route:** one page; all 91 ids keep working (phase 5).

### Methodology

- **Question:** why can this research be trusted, and what do its labels mean?
- **First screen:** the core principle, the eight-step workflow as a diagram,
  and the section index. Dataset status becomes one sentence plus the non-zero
  counts ("13 records, all published and approved"); the full breakdown moves to
  the read layer.
- **Glance layer:** each vocabulary as a compact term list with its name and
  level order.
- **Read layer:** each term's definition and what it considers, at most one
  disclosure level, with expand all and print expansion; anchors open their
  term.
- **Route:** one page; all 121 ids keep working (phase 5).

### Compare

- **Question:** how do these two or three directions differ in this context?
- **First screen:** setup and the at-a-glance cards.
- **Glance layer:** small multiples: the same level strip per style, rows
  aligned, never in tabs; Visual DNA the same way; the context's guidance.
  Specimens one frame each.
- **Read layer:** per criterion reasons, inline (owner decision below).

### Finder

- **Question:** which directions fit my product, and what does each one cost?
- **First screen:** the four steps and the first result.
- **Glance layer:** each direction's level, the product-fit reason that
  explains it (one existing sentence), trade-off and alternative, and flagged
  risks.
- **Read layer:** evidence and conditions, inline (owner decision below), so
  "one Back leaves Finder" holds.

### Landing, Styles, Not Found, Ask

Content unchanged; they change only with the new look (phase 7).

## Detail surface and URL

- One `<dialog>` (phase 3): side panel on wide and tall screens, full-height
  sheet otherwise; one URL key.
- Key: `?detail=<kind>:<id>`. Kinds: `dna`, `evaluation`, `fit`, `relation`,
  `source`, `movement`, `transition`, `term`, plus `<kind>:all` for the read-all
  view. `id` must be a real id of that kind (`Object.hasOwn` or a `Set`),
  at most 64 characters, one `:`; an invalid value is removed with a fixed
  notice that never echoes it.
- Pages that use it: Dossier, Evolution, Methodology. Compare and Finder use
  inline expansion if the owner agrees, so their canonical URLs and Finder's
  "one Back leaves Finder" stay untouched.

## Budgets (draft, verified in phases 4-7)

Measured with `e2e/metrics/page-metrics.mjs` on the build; today's value from
`reports/phase-00.json` in brackets.

| Page | Screens 1440 | Screens 375 | Research words on page | Clicks to read all reasons |
| --- | --- | --- | --- | --- |
| Dossier, rule A | 6 or fewer, renderer included [10.5-12.8] | 19 or fewer [20-26] (owner, 2026-12-05: was 12; the scene and the specimen alone pass 12 at 375 and keep their own layout) | the rule A column above, plus labels | 1 [10] |
| Dossier, rule B | 7 or fewer for the heaviest styles | 14 or fewer | the rule B column above | 1 [10] |
| Evolution | 7.5 or fewer [15] (owner, 2026-12-05: was 6) | 20 or fewer [35.3] (owner, 2026-12-05: was 14) | 700 or fewer [1,613] | 1 per group |
| Methodology | 7 or fewer [12.4] (owner, 2026-12-05: was 6) | 18 or fewer [19.8] (owner, 2026-12-05: was 12) | 700 or fewer [998] | |
| Compare, 3 styles | 5 or fewer [5.6] (owner, 2026-12-05: was 4) | 15 or fewer [13.7] (owner, 2026-12-05: was 9) | US-019's 450, specimen text excluded [589] | 1 |
| Finder, example | 3.5 or fewer [3.5] (owner, 2026-12-05: was 3) | 9 or fewer [9] (owner, 2026-12-05: was 7) | 450 or fewer [562] | |

Plus, everywhere: reading text 16px or more, 65-75 characters per line, frame
depth 1 outside renderers and specimens, no text under 12px, flagged risks
visible.

The dossier figure includes the renderer scene and its reference tabs (about
3.6 screens today); the research record alone targets about 2.5 screens.

## Anchors

- 121 ids on Methodology and 91 on Evolution; 107 distinct in-app links point
  at them; 0 are broken today (`reports/anchor-inventory.json`).
- 29 call sites in 18 files build these links.
- Phase 5 keeps both pages one route each and re-checks all 107 links, plus
  every id in the inventory.

## Owner decisions for this gate

Answered on 2026-12-04:

| # | Decision | Answer |
| --- | --- | --- |
| 1 | Glance rule | **A**: definition, summary, every level, and flagged items' `risks` lists on the page; every `reason` in the read layer. Settles US-021: flagged reasons collapse for every criterion and the source list moves to the read layer |
| 2 | Compare and Finder reasons | **Inline expansion**: no URL key on those pages, canonical URLs and "one Back leaves Finder" unchanged |
| 3 | Dot plot | **No**: Compare uses the same level strips side by side |
| 4 | Decision-guide rail | **Fold** into the product-fit strip |
| 5 | Style list rail | **Becomes a header switcher** |
| 6 | Drag-to-scroll | **Drop** |
| 7 | Reading mode | **Decide after phase 4** |
| 8 | Budgets | **Approved** as drafted |

Questions as asked:

1. Glance rule A or B (also settles US-021).
2. Compare and Finder reasons: inline expansion, or the shared detail panel
   with a URL key.
3. Dot plot for Compare (and the dossier summary): yes or no, so phase 6 builds
   one comparison visual.
4. Decision-guide rail folds into the product-fit strip: yes or no.
5. Style list rail becomes a header switcher: yes or no.
6. Drag-to-scroll on the style list: keep and fix (a 300px drag scrolls 15px,
   before and after phase 0) or drop.
7. Reading mode (phase 8): keep as a stretch item or drop.
8. The budgets above.
