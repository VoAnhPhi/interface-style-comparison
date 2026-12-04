# Research 02 - Interactions for the stretch scope

Date: 04/12/2026. Scope: page transitions, detail panels, reading mode, visual comparison.
Sources were fetched on 04/12/2026 unless marked **unverified**. Repo facts were read from
`package.json`, `src/main.tsx`, `src/App.tsx`, `src/routing/scrollRestoration.ts`,
`src/domain/research/vocabulary.ts`, `playwright.config.ts`, and `node_modules/react-router`.

## Repo facts that constrain the design

- Installed: React **19.2.7**, react-router **7.18.2** (`<BrowserRouter>` in `src/main.tsx`), Vite 6.
- Every route is `lazy()` inside `<Suspense>` (`src/App.tsx`).
- Custom scroll restoration (`src/routing/scrollRestoration.ts`): `history.scrollRestoration = "manual"`,
  restores on `POP` per `location.key`, scrolls to top only when the **pathname** changes on PUSH.
  A search-param-only PUSH keeps the scroll position.
- Reduced motion is already handled per component (`matchMedia(...)` in Compare, Finder, dossier nav;
  `gsap.matchMedia` in Evolution). There is no global motion token or rule yet.
- Compare levels: `EVALUATION_LEVELS` = 5 ordinal steps (`very-strong` ... `weak`) plus two
  **non-ordinal** states, `not-applicable` and `not-evaluated`. `DIMENSION_LEVELS` = 5 steps
  (`very-low` ... `very-high`). The visual must never place the two non-ordinal states on the axis.
- E2E projects: Desktop Chrome, Desktop Firefox, Desktop Safari (`playwright.config.ts`).

## 1. View Transitions API (same-document)

- Support ([caniuse, "View Transitions API (single-document)"](https://caniuse.com/view-transitions)):
  Chrome 111, Edge 111, **Firefox 144** ("143 ... Disabled by default"), **Safari 18.0**, iOS Safari 18.0.
  Global usage "93.12%" (StatCounter data "November, 2026").
- MDN's [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)
  page showed no Baseline banner in the fetched copy. With Firefox 144 and Safari 18 the API should be
  Baseline newly available; the exact Baseline date is **unverified**.
- MDN notes that hand-built transitions risk "loss of reading position, focus confusion, and strange
  live region announcement behavior" - the native API avoids keeping both DOMs live.
- **react-router 7.18.2 in declarative mode (verified in source):**
  - `document.startViewTransition` is only called inside the data router's `RouterProvider`
    (`chunk-62JRHF6Z.mjs` ~line 6741). `<BrowserRouter>` just wraps `setState` in
    `React.startTransition`. The `viewTransition` prop on `<Link>` is therefore a **no-op** here.
  - `useViewTransitionState` calls `useDataRouterContext` and **throws** outside `RouterProvider`.
- The current [React Router view-transitions guide](https://reactrouter.com/how-to/view-transitions)
  (docs for 8.5.3) deprecates the `viewTransition` prop and `useViewTransitionState` in favour of
  React's `<ViewTransition>`, which "requires React and React DOM 19.3 or later". It says React
  "skips view transitions for synchronous updates from `popstate`", so Back/Forward "may not animate",
  and "do not set `useTransitions={false}`". Do not combine the two systems ("can interrupt animations").
- Paths for this app:
  1. Upgrade React to >=19.3, wrap the route outlet in `<ViewTransition>`. Lowest code, but needs a
     React bump; whether it covers declarative `<Routes>` without a layout route is **unverified**.
  2. Move to `createBrowserRouter` + `RouterProvider` and use the `viewTransition` prop. Larger
     refactor, and the API is already deprecated upstream.
  3. Call `document.startViewTransition` manually around `navigate()`. Conflicts with
     `startTransition` + Suspense: the snapshot is taken before the lazy chunk resolves, so the "new"
     state can be the `Loading research view...` fallback.
- Pitfalls:
  - **Lazy routes**: preload the target chunk on hover/focus, or the transition animates into a spinner.
  - **Scroll**: the old snapshot is captured at the old scroll offset; the custom restore runs in a
    layout effect after render. Test that a restored Back position does not jump mid-animation.
  - **Focus**: the API does not move focus. Keep the current focus/announce behaviour per route.
  - **Layout shift**: a root cross-fade hides it visually but CLS still counts if fonts or images
    resize after the snapshot.
  - Interaction is blocked while the pseudo-element tree is shown; keep durations under ~250 ms.
- Reduced motion (from the React Router guide):
  `@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }`

## 2. Scroll-driven animations, `@starting-style`, `allow-discrete`

- [`animation-timeline`](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline):
  "Baseline 2026 / Newly available / Since October 2026". Fallback: `@supports not (animation-timeline: scroll())`.
  Declare `animation-timeline` **after** the `animation` shorthand (it is reset-only there).
  Very new: Playwright 1.62 bundled engines may differ from shipping browsers (**unverified**).
- [`@starting-style`](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style):
  "Baseline 2024 / Newly available / Since August 2024". The `@starting-style` block must come
  **after** the open-state rule (same specificity).
- `transition-behavior: allow-discrete` - Baseline 2024 per general knowledge, **unverified** in this pass.
- [`overlay`](https://developer.mozilla.org/en-US/docs/Web/CSS/overlay): "Limited availability ...
  not Baseline", marked Experimental. Which engine lacks it was not in the fetched copy
  (believed Firefox, **unverified**). Without it the exit can be "removed from the overlay too quickly".
- Fallback behaviour: unsupported browsers show the open/closed end state with no animation. That is
  an acceptable progressive enhancement; no JS library is needed.
- MDN's `<dialog>` example uses `dialog:open`; prefer `dialog[open]`, because `:open` support is
  **unverified** across the three E2E engines.
- Use for this app: panel entry/exit via `@starting-style` + `display`/`overlay ... allow-discrete`.
  Use scroll-driven animation only for decoration (a reading progress bar) that is meaningless without it.

## 3. Detail panel: non-modal panel vs `<dialog>` vs `popover`

- [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog):
  "Baseline Widely available ... since March 2022". `showModal()` makes the page inert and exposes
  `aria-modal="true"`; `show()` is non-modal (`aria-modal="false"`). "A non-modal dialog does not
  dismiss via the Esc key by default" unless it is `popover="auto"` or has `closedby="any"|"closerequest"`.
  `closedby` support status was not shown (**unverified**). Do not put `tabindex` on `<dialog>`; give
  `autofocus` to the close button or heading.
- [APG modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): Tab is trapped, Esc
  closes, "When a dialog closes, focus returns to the element that invoked the dialog unless ...".
  Use `aria-labelledby` to the visible title; omit `aria-describedby` for structured content (lists,
  tables). Set `aria-modal="true"` only when outside content is truly blocked. APG has no separate
  non-modal pattern.
- [`popover`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/popover):
  "Baseline Widely available* ... since April 2024". `auto` = light dismiss + Esc, closes other `auto`
  popovers; `manual` = explicit only; `hint` = hover/focus tips. Top layer, ignores ancestor `overflow`.
  Focus restore on hide is in the HTML spec but not in the MDN page (**unverified**). `commandfor` not covered.
- Recommended shape for "one criterion's reasons and sources while the page stays visible":
  - Desktop: a **non-modal side panel** (a `<section>`/`<aside>` region with a heading, or `<dialog>`
    opened with `show()`), the page stays interactive. Move focus to the panel heading on open,
    return focus to the trigger on close (manual code: `show()` does not do it for you), Esc closes.
  - Mobile: the same content as a **modal bottom sheet** (`showModal()`), because a narrow screen
    cannot keep the page usable beside it. Native inert background and focus trap come for free.
  - Deep link: `?criterion=<id>` in the URL with `setSearchParams` (PUSH on open). Back closes the
    panel, which matches user expectation. The existing scroll restoration keeps position on a
    search-only PUSH and restores the key on POP, so no scroll jump is expected (**verify in E2E**).
  - Closing via the close button should `navigate(-1)` only when the panel was opened in-app;
    on a direct visit, `replace` the param away so Close never leaves the site.
  - Popover is the wrong primitive for long, structured content; keep it for short glossary hints.

## 4. Reading / focus mode

- No standard "reader mode" API exists for authors; browser reader views (Firefox, Safari) are
  heuristics the page cannot control (general knowledge, not fetched).
- [WCAG 2.2 SC 1.4.8 Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
  is Level **AAA** and asks for "a mechanism" so that: colours can be selected; "Width is no more than
  80 characters"; "Text is not justified"; line spacing "at least space-and-a-half"; resize to 200%
  without horizontal scroll. Techniques G175, G188, G172, G206 describe on-page controls. This is the
  closest thing to a standard basis for a reading mode.
- Accessible pattern: a toggle `<button aria-pressed>` that sets a class on `<html>`; CSS hides
  secondary chrome (rails, specimen thumbnails), widens line-height, caps measure at ~70ch, bumps
  type one step. Keep landmarks and the skip link; do not hide headings. Persist the choice in
  `localStorage` inside try/catch (the repo already does this for session storage).

## 5. Visual comparison of 2-3 styles

- Radar charts ([data-to-viz caveat](https://www.data-to-viz.com/caveat/spider.html)): shape
  "highly depends on the ordering of categories", area grows quadratically and exaggerates gaps,
  circular reading is hard, more than a couple of series overplot. Alternatives: lollipop/dot charts
  with both series, faceted bars or small multiples. Radar area also reads as a total score, which
  the no-scores rule forbids.
- Fits for 10 criteria x 5 ordinal steps x 2-3 styles:
  - **Aligned dot plot** (Cleveland style): one row per criterion, 5 labelled columns, one marker per
    style (shape + colour + label, not colour alone). Shows gaps without implying totals.
  - **Heat-strip table**: a real `<table>`, one cell per style per criterion, the level word in the
    cell, tint as secondary cue. Accessible by construction; best mobile fallback.
  - **Small multiples**: one compact strip per style, same axis order; good for Visual DNA (8 dims).
  - Slope charts suit exactly 2 items; awkward with 3. Avoid summed bars or stacked areas.
- `not-applicable` / `not-evaluated`: render outside the axis as a labelled chip, never at position 0.
- Accessible SVG without a library ([WAI complex images](https://www.w3.org/WAI/tutorials/images/complex/)):
  "a two-part text alternative is required" - short description plus a long one, ideally visible to
  everyone. Wrap the SVG and its data table in `<figure>`/`<figcaption>`. `aria-describedby` loses
  structure ("only works for long descriptions that are text-only"), so prefer the visible table.
  For the SVG itself: `role="img"` + `<title>` (or `aria-labelledby`), `aria-hidden` on decorative
  marks (SVG-specific detail **unverified** in WAI page, from general practice).
- Bundle: hand-written SVG from existing data adds a few kB to the Compare chunk; no chart library
  is needed to stay under the 500 kB chunk warning.

## Recommendations for this app

- **Use** a non-modal side panel on desktop and a `showModal()` bottom sheet on mobile, deep-linked as `?criterion=` with PUSH, because Back then closes it and the existing scroll restoration already keeps position on search-only changes.
- **Use** an aligned dot plot plus a visible `<table>` fallback in one `<figure>` for Compare, because it shows ordinal gaps per criterion without implying a total and keeps a full text alternative.
- **Avoid** radar charts, because axis order and area distort ordinal levels and the area reads as a score.
- **Use** `@starting-style` with `display`/`overlay ... allow-discrete` for panel motion, because it is Baseline 2024 and unsupported engines simply skip the animation.
- **Defer** route View Transitions until React >= 19.3 and `<ViewTransition>` are adopted, because the `viewTransition` prop is a no-op under `<BrowserRouter>` 7.18.2 and `useViewTransitionState` throws there.
- **Use** a reading-mode toggle (`aria-pressed`) built on SC 1.4.8 values (<= 80ch, 1.5 line spacing, no justify), because no standard reader API exists for authors and this gives a citable basis.
- **Avoid** scroll-driven animations for content, because `animation-timeline` only became Baseline in October 2026; limit it to decorative progress cues behind `@supports`.
- **Use** one global `prefers-reduced-motion: reduce` rule covering `::view-transition-*` and panel transitions, because motion handling is currently scattered across per-component `matchMedia` calls.
