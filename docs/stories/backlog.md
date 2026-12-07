# Story Backlog

This backlog contains historical candidates. Active multi-epic planning for
Spec 3 lives in `docs/product/spec-3/TASKS.md`; create story packets only
when a task or bounded slice is selected.

Do not create every possible story packet up front. Create story packets when
the work is selected or when a product decision needs a durable place to land.

## Candidate Epics

| Epic | Description | Status |
| --- | --- | --- |
| Expand style taxonomy from SPEC2 | The five SPEC2 core styles shipped. Still open: design-system languages (Apple HIG / Liquid Glass, IBM Carbon) and interface patterns (Bento Grid, Corporate Memphis, Aurora gradient, Swiss grid) need an ADR before they join the catalog. | unsliced |
| Style-aware ResearchDossier | Implement `style.id -> dossierVariant` so the dossier changes density, framing, typography emphasis, and preview anatomy by style. Phase 1 shipped with `US-003` (all 13 renderers); the stage keeps each style's own tokens since `US-025`. | done |
| Research copy extraction | Move high-value text from `spec.md` and `SPEC2.md` into structured data for summaries, risks, tokens, and fit notes. | unsliced |
| Scroll and motion research | GSAP is adopted for the landing (`US-016`, rebuilt in `US-026` without ScrollTrigger); ScrollSmoother is not used, and research pages keep native scrolling. | done |
| Pointer/touch interaction polish | Measured touch pass in `US-028`: crowded links under 24px fixed on coarse pointers, no hover-only content, text selection intact. A real-device pass is still open. | done |
| Spec 3 research platform | Normalized data, Explorer, Dossier, Compare, Evolution, and Methodology shipped (`US-004` to `US-018`). See `docs/product/spec-3/TASKS.md`. | done |
