# Research 01: Reading and disclosure patterns for dense research pages

Date: 2026-12-04. Question: which patterns give the key insight at a glance and the full text on demand, without long pages or walls of accordions?

Legend: **[V]** fetched and read this session. **[S]** seen only in search-result excerpts. **[U]** prior knowledge, not verified this session.

## 1. Disclosure patterns

**Accordions** ([NN/g, Wang, 2023](https://www.nngroup.com/articles/accordions-on-desktop/)) [V]
- Help when readers "will not need to access content under several accordions", sections are independent, or the window is small.
- Hurt when "your audience requires the majority or all the content on the page", the hierarchy is deep, content is hard to summarize in a heading, or readers need uninterrupted flow. "Excessive clicking interrupts people's interaction with the page."
- Rules: several open at once, Expand All / Collapse All, caret or plus icon, whole heading clickable, expand for print. "Avoid hiding any crucial information within the collapsed panels."
- Here: readers read to learn and want most of the content, so 64 disclosures per dossier is the case NN/g warns against.

**Tabs** ([NN/g, Sunwall, 2024](https://www.nngroup.com/articles/tabs-used-right/)) [V]
- Help when "lengthy content has clear groupings", with few tabs and short labels. In-page tabs "should have the same layout but with different data."
- Hurt when users compare across tabs; "the content within nondefault tabs is supplemental rather than critical". So tabs must never hide criteria or risks.

**Progressive disclosure** ([NN/g, Nielsen, 2006](https://www.nngroup.com/articles/progressive-disclosure/)) [V]
- "designs that go beyond 2 disclosure levels typically have low usability". Today's section > row > nested detail is 3 levels.
- "You must get the right split between initial and secondary features."
- Staged disclosure (separate steps or pages) works when parts "have little interaction".

**Side sheet / master-detail** ([Material side sheets](https://material.io/components/sheets-side)) [S]
- Standard (non-modal) sheets stay beside the main content on desktop; modal sheets are used on mobile. "Side sheets that are modal on mobile... can become standard side sheets on tablet and desktop."
- Helps: the list of 10 criteria stays visible while one item's full text is read. Hurts: must turn modal or full screen when narrow.

**Dedicated sub-pages**: each section gets a URL, a short page and its own outline; cost is navigation when readers must cross-reference.

**In-page "show more"**: [Our World in Data](https://ourworldindata.org/grapher/life-expectancy) shows three takeaways, then a collapsed "Show more" [V]. Good for one long paragraph, not for nesting.

**Long scrolling pages** ([NN/g, Fessenden, 2018](https://www.nngroup.com/articles/scrolling-and-attention/)) [V]
- "about 57% of their page-viewing time above the fold"; first two screenfuls 74%; "The remaining 26% was spent in small increments further down the length of the page." Over 42% of time falls in the top 20% of a page.
- A 25-screen dossier leaves most content in low-attention zones.

**Accessibility**
- Disclosure ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)) [V]: `role=button`, `aria-expanded` true/false, optional `aria-controls`, Enter and Space toggle. Collapsed content "visually hidden and programmatically unreachable" (NN/g) [V].
- Modal dialog ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)) [V]: `aria-modal="true"` only when outside content is blocked and obscured; focus moves inside on open; Tab wraps; Escape closes; "focus returns to the element that invoked the dialog"; "Windows under a modal dialog are inert."
- Non-modal panel [U]: an `<aside>` (complementary landmark) or labelled region, no focus trap, no `aria-modal`; focus to its heading on open, back to the trigger on close; close button and Escape.
- Tabs [U]: `tablist`/`tab`/`tabpanel`, arrow keys; state is lost on reload unless kept in the URL.
- Deep links and Back [U]: put the open item in the URL (`?item=` or a sub-route) so Back closes it and links open it. A `#fragment` into a closed accordion lands on hidden text unless code opens it. `hidden="until-found"` lets find-in-page reveal collapsed text in Chromium (support not verified).
- Sub-pages are the strongest for deep links, history and screen-reader heading navigation.

## 2. Many qualitative ratings without rows of labels

- **Heat-strip table**: rows = dimensions or criteria, one cell per row shaded by level with the word inside (color is never the only cue). All 8 or 10 levels in one glance; row click opens the reason.
- **Dot / strip plot on an ordinal track**: ordered positions (low, medium, high), one dot, word labels only, no axis numbers, so no implied score.
- **Bullet-like segmented meter** [U]: compact, but readers may read it as a percentage; keep segments discrete and labelled.
- **Small multiples**: the same strip per style, same row order and size; suits Compare and Finder.
- **Summary sentence + expandable evidence**: one sentence states level and reason, then strengths, risks, conditions, sources on demand. Matches OWID's takeaways-then-sources layering [V] and the inverted pyramid [V].
- **Radar charts: avoid** [S; the [Observable article](https://observablehq.com/blog/avoid-radar-charts) returned HTTP 429 and was not read]:
  - Shape changes with axis order for the same data.
  - Lines join unrelated neighboring axes, implying relations that do not exist.
  - Filled area looks meaningful and invites a "bigger is better" reading, a hidden score.
  - Circular gridlines and distant labels are hard to read ([Scott Logic](https://blog.scottlogic.com/2011/09/23/a-critique-of-radar-charts)).
  - Radial distance implies numeric spacing between ordinal levels.

## 3. Reading ergonomics

- **Line length**: "50-75 characters" ([Baymard, 2022](https://baymard.com/blog/line-length-readability)) [S]; "45 to 90 characters" ([Butterick](https://practicaltypography.com/line-length.html)) [S]; WCAG 1.4.8 (AAA) "no more than 80 characters" [U].
- **Body size**: 15-25 px on the web ([Butterick](https://practicaltypography.com/summary-of-key-rules.html)) [S]; Baymard sets size 20 in a 560 px column, about 72 characters [S].
- **Line height**: "120 to 145 percent of the point size" (Butterick) [S]. WCAG 1.4.12 (AA): layouts must survive line height 1.5x and paragraph spacing 2x font size ([Understanding 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing)) [S], so fixed-height cards must not clip.
- **Max width**: prose near 65-72ch; tables, strips and demos may use a wider grid.
- **TOC** ([NN/g, Wang and Brown, 2023](https://www.nngroup.com/articles/table-of-contents/)) [V]: rail TOC sticky, "consider highlighting the current section"; in-body TOC "we recommend a nonsticky implementation" plus back-to-top; collapsed sticky mobile TOC: "many users failed to notice"; each entry a shareable fragment.
- **Inverted pyramid** ([NN/g, Schade, 2018](https://www.nngroup.com/articles/inverted-pyramid/)) [V]: "Readers can stop reading at any point on the page and still come away with the main point." "The first sentence of every paragraph should be the most important." Achievable by reordering existing sentences, without rewriting.

## 4. Products to learn from

1. **Our World in Data chart page** ([example](https://ourworldindata.org/grapher/life-expectancy)) [V]: chart, key facts list, three takeaways plus "Show more", then collapsed FAQ ("How did Our World in Data process this data?"), five collapsed source entries, collapsed "How to cite". Copy: insight first, provenance in a labelled closed layer; downloads never hidden.
2. **Wikipedia Page Previews** ([MediaWiki](https://www.mediawiki.org/wiki/Page_Previews)) [V]: hover shows a link target's first paragraph. Android variant "led to a 20% increase in links clicked per page"; 2017-18 A/B tests: pageviews fell, distinct pages read rose; disable rate "around 0.01%". Copy: level badges preview their definition in place.
3. **NN/g articles** ([example](https://www.nngroup.com/articles/table-of-contents/)) [U for layout]: bold summary paragraph on top, descriptive headings, in-body TOC. Copy: a summary paragraph per section.
4. **MDN reference** ([example](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details)) [U]: narrow prose, right-rail "In this article" TOC with current-section highlight, wide tables and live examples, same section order on every page. Copy: fixed dossier section order plus rail scrollspy.
5. **Stripe API reference** ([docs.stripe.com/api](https://docs.stripe.com/api)) [U]: two-column scroll-linked master-detail; nested fields behind "Show child attributes"; URL updates per section. Copy: one nested level only, URL per item.

## 5. Mobile (320-390 px)

- A 16-18 px body gives roughly 35-45 characters per line at 320 px [U, estimate]; do not shrink type.
- Overview page plus short sub-routes instead of one 25-screen page.
- Desktop side panel becomes a full-screen route or modal sheet (Material [S]) following APG modal rules [V], with URL state.
- In-body non-sticky TOC plus back-to-top [V]; no collapsed sticky TOC.
- Heat-strips stay single column (label left, level right), no horizontal scroll; Compare shows two styles at a time [U].
- Section-level accordions are an acceptable mobile fallback (listed in the NN/g TOC article [V]), one level only.

## Recommendations for this app

- **Lead block, inverted pyramid** (dossier, evolution, methodology): definition plus three existing key sentences on top, the rest one layer down; reorder, do not rewrite.
- **Heat-strip for Visual DNA** (dossier): one 8-row strip with word labels, each linking to its definition; reasons in the detail layer. Replaces 8 badge-plus-chevron rows. No radar chart.
- **Risk-first criteria list** (dossier): weak or requires-care criteria show summary and risk text expanded by default; others show one summary sentence; full evidence in the detail layer.
- **Non-modal master-detail panel with URL state** (dossier, finder): list stays visible; full text opens in an `<aside>`; `?item=` so Back closes it and links open it.
- **Full-screen sub-route for detail on mobile** (dossier, finder, compare): same content as the panel below ~768 px, focus to heading on open and back to trigger on close.
- **Level previews like Wikipedia Page Previews** (all pages): hover or focus on a level shows its definition's first sentence; click opens the definition.
- **Overview plus era sub-pages** (evolution): one-screen timeline linking to one page per era instead of 108 headings on one page.
- **Topic sub-pages with an index** (methodology): split 106 disclosures by topic; at most one disclosure level per page, with Expand All and print expansion.
- **Small multiples, aligned rows, no tabs** (compare): same strip per style side by side in fixed row order; never put compared styles in separate tabs.
- **Reading column and TOC** (dossier, evolution, methodology): prose near 65-72ch, body 17-18 px, line height about 1.5, survives WCAG 1.4.12 spacing; sticky rail TOC with current-section highlight on desktop, in-body TOC plus back-to-top on mobile.
