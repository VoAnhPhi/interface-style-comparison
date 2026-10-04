# UI Style Comparison Research

A React Vite research project for comparing UI/UX design styles with fast
scanning, focused research dossiers, contextual comparison, interface history,
and a published research methodology.

The project is a visual reference workspace: search or filter styles, inspect
one style deeply, compare two or three directions for a product context, follow
how directions evolved, and check how every conclusion was reached.

## Features

- Landing page with GSAP motion (entrance timeline, scroll reveals, a scrubbed
  history line, pointer parallax) that falls back to a static page under
  reduced motion.
- `/styles` Explorer with search and facet filters (classification, era,
  density, visual weight, maturity) kept in the URL.
- `/styles/:slug` dossiers with nine normalized research sections (Overview,
  Visual DNA, Reference implementation, Patterns, Same-context specimens,
  Evaluation, Product fit, Related directions, Sources), a live dashboard
  specimen, the style-specific visual renderer, and links to Compare,
  Evolution, and Methodology.
- `/compare?styles=a,b&context=...` for two or three directions: at-a-glance
  positioning, the same dashboard rendered in each style, a criteria matrix,
  Visual DNA, and conditional decision guidance. There is never a winner or a
  score.
- `/evolution` with dated movements, transitions, a relationship map, a
  taxonomy guide, and sources.
- `/methodology` with the research workflow, the three-layer rule, every
  controlled vocabulary, comparison rules, limitations, and versioning.

## Included Styles

- Modern SaaS
- Minimal / Clean
- Flat Design
- Enterprise / Admin
- Editorial / Portfolio
- Glassmorphism
- Neo-brutalism
- Material / Fluent-like
- Neumorphism
- Skeuomorphism / Realistic UI
- Claymorphism / Soft 3D
- Dark Futuristic / Neon Tech
- Web 2.0 Gloss / Frutiger Aero

All 13 research records completed a research pass with verified external
sources on 2026-10-04. They are marked `under-review` until a human reviewer
approves them.

## Tech Stack

- React 19, React Router 7
- Vite 6, TypeScript (strict)
- GSAP 3 with `@gsap/react` for landing motion
- Vitest for domain tests, ESLint (flat config) for linting
- Plain CSS: global tokens in `src/styles/base.css`, one stylesheet per route

## Getting Started

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

## Project Structure

```text
src/
  App.tsx                     route table; non-landing routes are lazy chunks
  main.tsx                    entry, global styles
  components/
    LandingPage.tsx, landing/ landing page and motion
    workspace/                Explorer and dossier route
    dossiers/                 research dossier and the 13 style renderers
    compare/                  /compare
    specimens/                same-context dashboard specimen
    evolution/                /evolution
    methodology/              /methodology
  domain/research/
    vocabulary.ts, style.ts, evaluation.ts, evidence.ts, relationships.ts
    comparison.ts, compareInterpretation.ts, evolution.ts, methodology.ts
    labels.ts                 display labels for every vocabulary
    data/                     the 13 research records and the evolution dataset
  data/designStyles.ts        legacy renderer fields behind the adapter
  routing/                    typed routes and document titles
  styles/                     base, site, landing, compare, evolution, methodology, specimens
```

## Research Data Model

Each normalized style record (`src/domain/research/style.ts`) holds identity
and aliases, classifications, era, maturity, production readiness, review
metadata, definition, principles, distinguishing signals, Visual DNA, six core
evaluations, product fit for ten product types, sources, claims with claim
types and evidence strength, and relationships to other styles. Validation
rejects unknown references, missing contexts, score-like fields, and evidence
that does not point to a source of the record.

## Local Artifacts

This repository may contain local harness, agent, build, or indexing artifacts.
They are ignored by Git: `node_modules/`, `dist/`, `.codebase-memory/`,
`harness.db*`, most of `docs/` (product docs, design notes, and stories are
tracked), `scripts/` (except `scripts/enable-project-skills.ps1`), and
`vendor/*.zip`.

## Status

Spec 3 is implemented apart from its deferred epics. Next: a human review of
the research records (`S3-RES-002`). The Finder UI waits for that review and
for the rules in `docs/product/spec-3/FINDER_RULES.md`; the long-form report
waits for its source document. See `docs/product/spec-3/CURRENT_STATE.md`.
