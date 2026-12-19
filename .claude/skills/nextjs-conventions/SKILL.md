---
name: nextjs-conventions
description: Code conventions for the kahaanbaxi.com Next.js app. Use when adding or changing routes, components, styles, metadata or content-layer code in this repo.
---

# Next.js conventions for kahaanbaxi.com

## Structure
- Routes in `src/app/<route>/page.tsx`. Shared UI in `src/components/<area>/`. Helpers in `src/lib/`.
- Site-wide facts (name, URL, launch date) live in `src/lib/site.ts`. Do not hard-code them.
- Content comes from `getContentSource()` in `src/lib/content`. Add new content types to `types.ts` first, then to every adapter.

## Components
- Server components by default. A client component gets `"use client"` and stays small: lift data fetching to the server parent.
- Time and other values that differ between server and browser render a placeholder on the server (see `useNow.ts`) to avoid hydration mismatches.
- One CSS module per component, named like the component. Use tokens from `src/app/globals.css`.

## Metadata
- Each route exports `metadata` or `generateMetadata` with a title and description. The root layout sets the title template and Open Graph defaults.

## Checks before a pull request
```sh
npm run lint && npm run typecheck && npm run build && npm run test:e2e
```

## Netlify
- The runtime is declared in `netlify.toml` (`@netlify/plugin-nextjs`). Never remove it: without it production serves 404s.
- After any change to `netlify.toml` or `next.config.ts`, open the deploy preview's home page and confirm it renders.
