# Visual direction (phase 2)

Status: approved by the owner on 2026-12-04: the Hum theme, the radii
(cards 12px, controls 10px, inputs 8px), Chillax for body text (checked in
phase 3), and the Files row. Run: `/hallmark redesign src`,
typed by the owner on 2026-12-04.

## What Hallmark ran

1. Pre-flight: Vite 6, React 19, React Router 7; Inter as `--font-sans`; 21
   tokens on `:root` (`src/styles/base.css`), per-page token sets, 165 renderer
   tokens (`styleDossierTokens.css`); GSAP on the landing only; no `design.md`;
   clean git tree on `feat/layout-redesign`.
2. Before record: `sloplint src --genre editorial --render --before` over 9
   routes on the dev server: 324 links, 51 fields, 92 handlers, 9 pages
   (`.hallmark/before.json`, screenshots in `.hallmark/before/`, ignored by git).
   Findings: 2,827 FAIL, 1,196 REFLEX, 123 WARN; most are gate 48 (literal
   colours past a token block, about 1,950) and come from the renderers, which
   keep their own colours on purpose.
3. The read:
   - For: a research library of 13 UI styles for people who love interface
     design and read to learn; the one action is opening a style.
   - Works and stays: renderer captures as style thumbnails; the Claymorphism
     still on the landing; Finder's four steps; the research content.
   - Reads as generated: stock blue `#255fe8` with Inter; pill radius on 34
     non-controls (F7); 66 tracked-capital labels (67); eyebrows over headings
     (54); five font weights in use (F19); frames inside frames around specimens.
   - Broken: 777 to 1,821 words on one screen (58); the skip link's focus ring
     at 1.00:1 (26a); select and input edges at 1.30:1 to 1.73:1 (40); the
     Styles and dossier first block runs past a 1920x1080 screen (44d).
4. The ask was skipped: `content-architecture.md` already answers what stays
   (every sentence, the renderers, the wiring), what is wrong (crammed pages),
   and what is new (nothing; pictures are the product's own).
5. Deal (seed `research-library-thirteen-interface-311b·22f4f0ab·2026-12-04·r0`):
   1 Hum, 2 Almanac, 3 Ink. The owner chose; Hallmark normally picks itself.
6. Draw `4a6a1b` (landing, job `try`): Narrative Workflow, Stage hero,
   edge-aligned nav, index-columns footer.

## Decision

- **Chosen: Hum** (dealt 1/3). Cut-paper material: cream paper with a fine
  grain, blue-black ink, Chillax, card-stock controls that press down; pear for
  the action, blue for links and focus, coral for one loud moment, mint for
  growth.
- Rejected: **Almanac** (owner: "hơi kém mắt nhìn quá", the slate ground strains
  the eye); **Ink** (close to the Minimal / Clean style the site researches).

## Owner constraint and adjustments to the theme

| Theme default | Adjusted to | Why |
| --- | --- | --- |
| Cards 24px, card stock 16px, inputs 14px | Approved: cards 12px, controls 10px, inputs 8px (today: cards 14px, Evolution 18px) | Owner: corners must not be so round that they look bad |
| Pill radius on many surfaces | Pills only on chips, toggles, and status badges (controls) | Owner's constraint; Hallmark F7 |
| "Never a square corner" | Kept: every corner is rounded, only smaller | The theme's do-not still holds |
| Chillax from the Fontshare CDN | Chillax woff2 files self-hosted under `src/assets/fonts/chillax/` | No runtime request to a third party (red team); Chillax is not on Fontsource |
| Grain and torn edges on every sheet | Grain on the product chrome only; torn edges on at most the page bands; never on renderers or specimens | Principle 7: the 13 styles are the subject and keep their own look |
| Level badges as tinted pills (green, orange, red), from before Hum | Owner, 2026-12-05: a level is a word with its glyph in ink, no frame; only flagged levels (requires care, weak, low fit, not recommended, low fit recommendation) in coral ink (`--color-accent-3-ink`); `use-selectively` is no longer coloured as a risk. Everywhere: dossier, panel, Compare, Finder | Owner disliked the colours and the button-like states; Hum keeps coral for the one loud moment |
| Hallmark's landing rules on every page | Landing and Styles are pages; dossier, Evolution, Methodology are long reading pages under `copy: verbatim`; Finder and Compare are app screens (theme lends palette, faces, radius only) | Hallmark `flow.md` App screens; owner decision to keep every sentence |

Body text: decided at the phase 3 check (owner, 2026-12-04): Chillax stays for
heads, labels, and the chrome; long reading text is DM Sans (already bundled),
`--font-body`, because Chillax at 18px set about 20% fewer words a line and read
as tiring over several paragraphs.

Risk the owner accepted: Hum's cut-paper softness sits near Claymorphism, one of
the 13 styles. Mitigation: no inflated or clay shadows, no pastel 3D forms, flat
paper sheets with a hairline edge; the renderer of Claymorphism stays visibly
different from the chrome.

## Picks

- **Redesign** · full · 8 routes (`/`, `/styles`, `/styles/:slug`, `/finder`,
  `/compare`, `/evolution`, `/methodology`, Not Found) plus dev-only `/ask`
- **Before** · 2,827 FAIL (most from renderers, kept) · 1,196 REFLEX · stock
  blue and Inter, tracked-capital labels, eyebrows, pages of 11-45 screens; the
  renderer thumbnails and Finder's steps are clear and stay
- **Keeps** · every sentence (`copy: verbatim`) · 324 links, 51 fields, 92
  handlers, every route, id, query key, and anchor · the 13 renderers and the
  same-context specimens with their own colours
- **Theme** · Hum, dealt 1/3, with the owner's smaller radii
- **Shape** · landing: Narrative Workflow (draw `4a6a1b`); the reading pages
  follow `content-architecture.md`; Finder and Compare are app screens
- **Chrome** · nav: edge-aligned, the wordmark and the five sections · footer:
  index columns
- **Hero** · landing: Stage, leading with the product's own material (the
  Claymorphism still and the strip of renderer captures); the draw's "download"
  action becomes the existing "Explore styles", its "platforms" section is
  dropped (the site has none)
- **Signature** · the same-context dashboard shown in different styles: the
  product's one idea, already built as specimens
- **Files** · see below
- **Sweep** · after every page phase: `sloplint --render --kept` against the
  before record, then the project's own checks

## Files row (approved 2026-12-04)

Create:
- `src/styles/tokens.css`: Hum tokens with the owner's radii. Planned under
  `[data-shell="v2"]`; placed on `:root` in phase 3 because the shared header
  reads them on every page and no name collides with an old token
- `src/assets/fonts/chillax/` (woff2) and its `@font-face` in `src/styles/fonts.css`
- `src/components/research/LevelStrip.tsx`, `DetailPanel.tsx`, and
  `src/domain/research/detailParam.ts` (built inside the dossier first, phase 4)
- `e2e/detail-panel.spec.ts` (the one test the owner allowed)

Edit (style and markup inside the components that own them):
- Styles: `base.css`, `site.css`, `fonts.css`, `workspace.css`, `dossier.css`,
  the workspace chrome rules in `App.css` (renderer rules untouched),
  `compare.css`, `finder.css`, `evolution.css`, `methodology.css`,
  `landing.css`, `not-found.css`, `style-card.css`, `levels.css`,
  `disclosure.css`, `ask.css`; `specimens.css` only to freeze its baseline to
  literal values
- Components: `SiteHeader`, `ResearchWorkspace`, `StyleGallery`, `StyleCard`,
  `ResearchDossier`, `dossierSections`, `DossierSectionNav`, the dossier
  `sections/*`, `LevelBadges`, `Disclosure`, `compare/*`, `finder/*`,
  `evolution/*`, `methodology/*`, `LandingPage` and `landing/*`, `NotFoundPage`,
  `AskPage`
- Domain: `src/domain/research/explorer.ts` (keeps and validates the detail
  key) and its unit test

Component trees replaced (owner decisions of phase 1):
- The dossier's left style-list rail becomes a style switcher in the dossier header
- The decision-guide rail folds into the product-fit strip
- Disclosure-row lists in Visual DNA, Evaluation, Product fit, and Sources
  become level strips plus the detail panel
- Drag-to-scroll (`useTouchPointer`, `.is-drag-scrolling`) is removed

Delete: no file and no route.

Tests: changed only where a contract changes on purpose, named in each phase's
report; never edited just to pass.
