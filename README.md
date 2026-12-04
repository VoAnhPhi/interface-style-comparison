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
- `/finder` for a product need without a direction yet: describe the product,
  its usage, priorities, and limits, and read which directions fit, where, and
  what each one costs. No scores and no winner; the first directions open in
  Compare.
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

All 13 research records cite external sources from AI-assisted research passes
(2026-10-04 and 2026-11-28). The project owner approved the records on
2026-12-01; each source and claim keeps the review of its research pass.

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

The local AI trial at `/ask` runs on the dev server only. Copy `.env.example`
to `.env.local` (ignored by git) and set `OPENAI_API_KEY`; each question is
billed to that key. See `docs/stories/US-024-local-ai-trial.md`.

## Project Structure

```text
src/
  App.tsx                     route table; non-landing routes are lazy chunks
  main.tsx                    entry, global styles
  components/
    LandingPage.tsx, landing/ landing page and motion
    workspace/                Explorer and dossier route
    dossiers/                 research dossier and the 13 style renderers
    finder/                   /finder
    compare/                  /compare
    specimens/                same-context dashboard specimen
    evolution/                /evolution
    methodology/              /methodology
  domain/research/
    vocabulary.ts, style.ts, evaluation.ts, evidence.ts, relationships.ts
    comparison.ts, compareInterpretation.ts, evolution.ts, methodology.ts
    finder.ts                 Finder matching and its URL contract
    labels.ts                 display labels for every vocabulary
    data/                     the 13 research records and the evolution dataset
  data/designStyles.ts        legacy renderer fields behind the adapter
  routing/                    typed routes and document titles
  styles/                     base, site, landing, finder, compare, evolution, methodology, specimens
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

Spec 3 is complete, Finder included. The long-form report was closed on
2026-12-04 because its source document is lost. Finder follows
`docs/product/spec-3/FINDER_RULES.md`, and a local AI trial runs at `/ask` on
the dev server. See `docs/product/spec-3/CURRENT_STATE.md`.
