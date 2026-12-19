# 0001: Next.js App Router + TypeScript on the existing Netlify site

Date: 2026-12-19. Status: Accepted.

## Context
The repo held only a static design export. The site already deploys on Netlify,
and the WebsiteOps brief names Next.js, React and TypeScript.

## Decision
Build the frontend with Next.js 16 (App Router) and TypeScript in this repo.
Deploy on the existing Netlify site, which detects Next.js and applies its runtime.
Pin exact versions of `next`, `react` and `react-dom`.

## Consequences
- Server components and incremental static regeneration are available for CMS content.
- Netlify's build command becomes `npm run build` (set in `netlify.toml`).
- The original export is kept under `docs/design/reference/` for design fidelity.
