# US-030 Apple HIG / Liquid Glass As A Design-Language Record

## Status

implemented and approved by the owner (2026-12-08), on
`feat/taxonomy-apple-hig`

## Lane

normal (one new research record and its renderer, inside the existing record
shape; ADR 0012 batch 1, second entry)

## Product Contract

Phase 05 of `docs/plans/261206-1533-project-completion/`, ADR 0012 (local):

- Apple HIG / Liquid Glass is a full research record classified
  `design-language`, like IBM Carbon (US-029).
- It was `research-reviewed` until the owner approved it on 2026-12-08; it is
  now `published` and grounds the AI (ADR 0011). Sources and claims keep the
  research-pass review, as in the other records.
- The Evolution movement "Apple Liquid Glass" links to it instead of being
  duplicated.

## How It Works

- Record: `src/domain/research/data/styles/apple-hig.ts`, registered after IBM
  Carbon, with a legacy `DesignStyle` entry. 13 external sources retrieved
  2026-12-07: Apple's Liquid Glass announcement, seven HIG pages (Materials,
  Color, Typography, Accessibility, Layout, Tab bars, Designing for iOS),
  "Adopting Liquid Glass", two WWDC25 sessions (219, 356), and two NN/g
  articles (the October 2025 iOS 26 usability review and the 2024
  glassmorphism article). The HIG pages render on the client, so their text was
  read from Apple's documentation data for the same URLs; each source says so.
- Relationships: `influenced-by` Web 2.0 Gloss (WWDC25 session 219: Liquid
  Glass "builds on learnings from" the Aqua interface of Mac OS X, which the
  Web 2.0 Gloss record already traces), `shares-principles-with` Glassmorphism
  and Material / Fluent-like.
- Evolution: the "Apple Liquid Glass" movement's `styleIds` is now
  `["apple-hig"]`; its note no longer says no catalog style represents it.
- Renderer: `AppleHigDossier.tsx` and `src/styles/renderers/apple-hig.css`,
  rebuilt twice after owner feedback. The second rebuild follows the owner's
  Liquid Glass references and Apple's Liquid Glass technology overview: the
  material is shown over rich backgrounds, not over white content.
  - An iPhone with Control Center-style clear glass: a connectivity platter, a
    media tile, toggle circles, two tall sliders (native range inputs), and a
    Focus capsule over a detailed wallpaper.
  - One glass menu over a pale scene and a vivid one, light and dark.
  - A progress widget over a flowing SVG wallpaper.
  - A settings bar for the Clear or Tinted look, Reduce Transparency (opaque
    surfaces) and Increase Contrast (solid edges and darker fills).
  - Glass is a translucent fill over a blurred, saturated backdrop with a
    gradient rim and inner highlights. In Chromium an SVG displacement filter
    (`#hig-refraction`) bends the backdrop near the edge; Firefox and Safari
    get blur and rim only.
  - Glyphs, wallpapers, and the widget mark are drawn for the project; no SF
    Symbols, Apple imagery, or third-party logos.
  - Light model (owner request through `/hallmark`): one key light at the
    upper left. Every rim is brightest at its top-left edge with a weaker
    reflection at the bottom-right, sheens sit at the upper left, lit discs
    and switch thumbs shade toward the lower right, recesses (track,
    segmented well, switch) are shaded at their upper-left inner edge, and
    every cast shadow falls down-right. The stage wallpaper is lighter at
    the upper left to match.
  - Glass that carries white text uses the dimming layer HIG describes for
    clear glass over bright content, so labels keep 4.5:1; icon-only circles
    stay fully clear. A soft scrim sits under the status bar.
  - Every colour is a token on `[data-theme="apple-hig"]`;
    `[data-mode="tinted"]` swaps the glass fills. Spacing sits on the 4px
    scale.
  The legacy entry's color tokens and usage notes match this scene.
- Specimen: treatment 15 in `specimens.css` (system font, capsule controls, a
  glass header). Thumbnail captured from the renderer.
- Tests changed on purpose: the catalog has 15 records; `apple-hig` was listed
  as awaiting the owner in `dataset.test.ts` and `researchContract.test.ts`
  until the 2026-12-08 approval, and both lists are now empty again;
  the gallery test expects three "Design language" badges; the Compare e2e
  test "direction chips stay within seven rows" pinned two chips per row for
  13 records and now reads its bound from the catalog (`ceil(n / 2)`), since
  15 chips at 360 and 390px need 8 rows.

## Validation

| Layer | Proof |
| --- | --- |
| Unit | 362 passed |
| Integration | `npm run typecheck`, `npm run lint` |
| E2E | `npx playwright test`: 256 passed, 10 skipped (after the second rebuild) |
| Platform | Renderer at 1440, 1024 and 390 (Chromium); at 1440 also Tinted, Reduce Transparency, and Increase Contrast: page width equals the viewport, no box overflows except the shared token list, no console errors. White labels sampled from pixels with the text hidden at 1280: 5th-percentile contrast 4.78 or more in Clear, 6.20 or more in Tinted. Hallmark `sloplint` on the two renderer files: clean; its render tier on `/styles/apple-hig`: 0 FAIL, two reflexes waived and the rest dismissed on the record in the stamp. Screenshots in `~/Pictures/Claude/interface-style-comparison/apple-hig/` |
| Release | Not merged |

## Not Verified

- Compare's chip grid on a phone grows by a row for every two records; with
  all six ADR 0012 entries it reaches 10 rows. The owner chose on 2026-12-08
  to keep the chips as they are, not grouped by kind.
- Firefox and Safari were not screenshotted: they skip the refraction filter
  by design and show blur and rim only.
- The renderer on a real Apple device (where `-apple-system` resolves to SF
  Pro); on Windows it falls back to Inter.

## Harness Delta

None.
