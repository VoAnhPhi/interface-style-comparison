# Phase 2: Production hosting

## Context links
- Build: `npm run build` (`tsc -b && vite build`) into `dist/`.
- Routes: `src/routing/routes.ts` (`/`, `/styles`, `/styles/:slug`, `/finder`,
  `/compare`, `/evolution`, `/methodology`); ADR 0009 owns URLs.
- The build must not contain the AI page or key (`US-024`, build checks in
  `US-025` Evidence).

## Overview
- Priority: P2. Effort: 8h. Branch: `chore/production-hosting`.
- The site has never been deployed. Put the static SPA online with preview
  deploys per branch, so phases 03 and 04 have a server to attach to.

## Owner decisions (before starting)
1. Host. Recommended: **Cloudflare Pages**. Free static hosting with preview
   URLs per branch; Pages Functions can host the AI endpoint (phase 04) and
   KV can hold its rate limits; Cloudflare Web Analytics is cookieless (phase
   03). Alternatives: Vercel (similar, functions and KV via add-ons), Netlify,
   GitHub Pages (static only: phase 04 would need a second host).
2. Domain: the host's subdomain to start, or a custom domain the owner holds.

## Requirements
- Every route loads on a direct visit and on reload (SPA fallback to
  `index.html`), and an unknown path shows the app's Not Found page with a 404
  status where the host allows it.
- Security headers: `Content-Security-Policy` (self, plus the analytics and
  AI endpoints once they exist), `X-Content-Type-Options`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- Long cache for hashed assets, no cache for `index.html`.
- Production deploys only from `developer` (or `main` if the owner prefers);
  every other branch gets a preview URL.

## Steps
1. Add the host config: for Cloudflare Pages, `public/_redirects`
   (`/* /index.html 200`) and `public/_headers` (headers and cache rules).
2. Connect the GitHub repo in the host dashboard (owner does this: it needs
   their account); build command `npm run build`, output `dist`, Node version
   pinned to the project's.
3. CI (optional, recommended): a GitHub Actions workflow on pull requests
   running typecheck, lint, unit tests, and the `@smoke` E2E tag, so preview
   deploys come with a gate.
4. Verify on the preview URL: each route by direct URL and reload, `#directions`
   and Evolution/Methodology anchors, a 404 path, headers via `curl -I`, and
   `/ask` absent.
5. Write `docs/operations/hosting.md`: where it is hosted, who owns the
   account, how to roll back (redeploy a previous build from the dashboard).

## Todo
- [ ] Owner picks host and domain
- [ ] `_redirects` and `_headers` (or the chosen host's equivalent)
- [ ] Repo connected, first preview deploy
- [ ] Route, anchor, 404, header and `/ask`-absent checks on the preview URL
- [ ] CI workflow (if approved)
- [ ] Hosting doc; story `US-027`

## Success criteria
- All seven routes load directly and on reload on the production URL.
- `curl -I` shows the agreed headers; assets carry long cache headers.
- The production bundle has no `api/ai`, `AskPage`, or `OPENAI_API_KEY`.

## Risks
- A strict CSP can block fonts or inline styles used by renderers; start in
  `Content-Security-Policy-Report-Only` and tighten after a clean preview run.

## Proposed tests (owner picks)
- E2E: a direct visit to a deep route (`/styles/glassmorphism`) on the
  preview build renders the dossier (smoke against the deployed URL).
