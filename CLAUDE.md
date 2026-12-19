# CLAUDE.md

Guidance for Claude Code sessions working in this repo.

## Project

kahaanbaxi.com, the personal site of Kahaan Baxi (experience designer).
Next.js App Router + TypeScript, hosted on Netlify, GitHub is the source of truth.
Read `docs/architecture/system-architecture.md` before structural changes.

## Commands

- `npm run dev`: local server
- `npm run lint`, `npm run typecheck`, `npm run build`: must pass before a PR
- `npm run test:e2e`: Playwright against the production build (build first)

## Rules

- Work on a branch and open a pull request. Never push to `main` or force-push.
- Merging to `main` deploys production: it needs the owner's explicit approval.
- No DNS, Netlify settings, WordPress content or credential changes without approval.
- Secrets live in Netlify environment variables. Never commit them; never expose
  CMS credentials through `NEXT_PUBLIC_*`. Document new variables in
  `docs/operations/environment-variables.md` (names only).
- Pages get content through `src/lib/content` only, never from a CMS client directly.
- Record architectural choices as a new file in `docs/architecture/decisions/`.
- Do not report a test as passed unless it ran.

## Agents and skills

- Subagents in `.claude/agents/`: architect, design-director, frontend, qa, security-seo.
  How they work together: `docs/operations/agent-coordination-workflow.md`.
- Repo skills in `.claude/skills/`; registry and install policy in `docs/skills/`.
  Never install an external skill without the review in `skill-installation-policy.md`.
- Briefs and reports use `docs/operations/templates/`. Release steps: `release-checklist` skill.
- Coordination with Claude Duet: `docs/operations/claude-duet-operating-model.md`.

## Design direction

The coming-soon design ("Arrive in the dark") is the house style: the owner chose it over
three alternatives on 2026-12-19. Use the tokens in `src/app/globals.css` and the components
in `src/components/ui/` (see `docs/design/design-system.md`). Do not restyle it or introduce a
new direction without the owner's approval. The coming-soon page's look is guarded by
`tests/e2e/design-system.spec.ts`. Respect `prefers-reduced-motion`.
