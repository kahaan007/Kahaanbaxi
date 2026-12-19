# Skill registry

Every skill used on this project, where it lives and its review status. Last reviewed 2026-12-19.

**Repo skills** live in `.claude/skills/` and travel with the code, so Claude Code always has them.
**Account skills** are installed on the owner's Claude account and available to Claude Duet; they are not copied here.
Keep one copy of each skill: never duplicate an account skill into the repo.

## Repo skills

| Skill | Version | Source | Licence | Assigned agents | Enabled | Validation | Security review | Added | Last updated |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| nextjs-conventions | 1.0.0 | Written for this repo | Same as repo | architect, frontend | Yes | Read by agents; no scripts | Passed: no scripts, no network | 2026-12-19 | 2026-12-19 |
| playwright-testing | 1.0.0 | Written for this repo | Same as repo | qa, frontend | Yes | Commands match `package.json` | Passed: no scripts, no network | 2026-12-19 | 2026-12-19 |
| release-checklist | 1.0.0 | Written for this repo | Same as repo | architect, qa | Yes | Steps match `netlify.toml` and CI | Passed: no scripts, no network | 2026-12-19 | 2026-12-19 |

## Account skills used by Claude Duet

| Skill | Used for | Assigned to |
| --- | --- | --- |
| UX audit and design critique | UX audits and redesign reviews | design-director work via Duet |
| Accessibility audit / review | WCAG checks before release | qa work via Duet |
| SEO audit | Technical SEO pass before launch | security-seo work via Duet |
| Figma design to code | Turning approved Figma frames into components | frontend work via Duet |

## Changing the registry
Add, update, disable or remove a skill only by pull request, following
[skill-installation-policy.md](skill-installation-policy.md). Record the review in the same pull request.
