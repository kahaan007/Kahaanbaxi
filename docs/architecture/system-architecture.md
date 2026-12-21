# System architecture

Status: phase 6 in review. Last updated 2026-12-19.

## Current state (verified 2026-12-19)

- Domain registered at Automattic (WordPress.com); DNS hosted on WordPress.com nameservers.
- Apex `kahaanbaxi.com` points to Netlify. `www` has no DNS record yet.
- The live site is a single static coming-soon page. No CMS, analytics or forms backend.
- This branch connects the coming-soon signup form to Netlify Forms (decided 2026-12-19).
- No WordPress site is reachable for this domain.

See [initial-audit.md](initial-audit.md) for the phase 1 findings.

## Target shape

```
Browser
  │  HTTPS (kahaanbaxi.com; www → apex 301)
  ▼
Netlify  ──  Next.js (App Router, server components, ISR)
                 │
                 ▼
            src/lib/content  (ContentSource interface)
               ├─ local adapter      ← files in this repo (default)
               └─ wordpress adapter  ← WordPress REST API (inactive until chosen)

Signup form ──POST /__forms.html──▶ Netlify Forms ("launch-list")

GitHub: source of truth. PR → CI (lint, typecheck, build, Playwright + axe)
        → Netlify deploy preview → owner approves → merge → production.
```

## Decisions

| # | Decision | Status |
| --- | --- | --- |
| [0001](decisions/0001-nextjs-on-netlify.md) | Next.js App Router + TypeScript on the existing Netlify site | Accepted |
| [0002](decisions/0002-content-layer.md) | One content interface; repo files first, WordPress as an adapter | Proposed, needs owner's CMS choice |
| [0003](decisions/0003-dns-stays-at-wordpress-com.md) | Keep DNS at WordPress.com; add `www` only | Proposed, needs approval to change DNS |

## Open decisions (owner)

1. **CMS:** stay with repo content, use an existing WordPress.com site, or self-host WordPress at `cms.kahaanbaxi.com`.
2. **Netlify Forms detection (owner confirmed on 2026-12-19):** the signup form posts to Netlify Forms (form `launch-list`, declared in `public/__forms.html`). Form detection must be on for the site (Netlify → Forms) or submissions are dropped.
3. **Launch date:** the countdown targets 2027-03-01 IST (`src/lib/site.ts`). Confirm or change.
4. **www record:** add a `www` CNAME to the Netlify site at WordPress.com DNS (needs the Netlify site name and approval). Plan: [dns-migration-plan.md](../operations/dns-migration-plan.md).
5. **Branch protection on `main`:** require CI to pass before merge (repository setting, owner's approval).

## Phases

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Discovery and audit | Done |
| 2 | Architecture, Next.js foundation, CI | Done (live 2026-12-19) |
| 3-5 | Claude Code agents, skill registry, Duet workflow | Done |
| 6 | Design system (from the coming-soon design) and information architecture | In review |
| 7-8 | Pages, case studies, integrations (CMS, GA4, contact) | Planned |
| 9 | QA | Planned |
| 10 | Production readiness and launch (target 2027-03-01) | Planned |
| 11 | Ongoing operations | Planned |
