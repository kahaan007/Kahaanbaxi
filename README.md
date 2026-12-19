# kahaanbaxi.com

Personal site of Kahaan Baxi. Next.js (App Router) + TypeScript, deployed on Netlify from this repo.

Today the site is a coming-soon page. The full site is built in phases; see
[docs/architecture/system-architecture.md](docs/architecture/system-architecture.md).

## Run it

Needs Node 22 (see `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:3000
```

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium   # once
npm run test:e2e                  # runs against the production build
```

CI runs all of these on every pull request (`.github/workflows/ci.yml`).

## Layout

| Path | What it holds |
| --- | --- |
| `src/app/` | Routes, layout, metadata, robots and sitemap |
| `src/components/` | UI components |
| `src/lib/content/` | Content contract and adapters (repo files now, WordPress later) |
| `tests/e2e/` | Playwright tests, including an axe accessibility check |
| `docs/` | Architecture, decisions, operations, design reference |
| `netlify.toml` | Build settings, www redirect, security headers |

## Deploys

Pull requests get a Netlify deploy preview (when the Netlify site is linked to this repo).
Merging to `main` deploys production, so merges to `main` need the owner's approval.
