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

The owner's taste: brutalist, cinematic, typographically rigorous, anti-template.
Avoid gratuitous gradients, glassmorphism, generic card grids, heavy rounding and
decorative motion. Respect `prefers-reduced-motion`. The current coming-soon page
is a placeholder and is not the design system; phase 6 defines that.
