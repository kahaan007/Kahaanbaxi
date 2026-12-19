# Claude Duet operating model

How work on kahaanbaxi.com is coordinated. Claude Duet coordinates; Claude Code builds;
GitHub keeps the record. Written 2026-12-19 from what is actually set up, not from plans.

## Who does what

| Role | Does | Does not |
| --- | --- | --- |
| Owner (Kahaan) | Sets priorities; approves merges to `main`, DNS, Netlify and account changes, spending | Need to watch builds or CI |
| Claude Duet, "personal-website" channel | Keeps the list of tasks, turns asks into briefs, starts a thread per task, reports results, asks for approvals | Edit code itself, or claim a change is live without checking it |
| Claude Code session (one per task thread) | Clones the repo, works on a branch, uses the agents in `.claude/agents/`, opens a pull request, watches CI and fixes failures | Merge or touch production without the owner's yes |
| GitHub | Source of truth for code, docs, decisions, agents and repo skills | — |

## Lifecycle of a task
1. **Ask.** The owner, or Duet with a suggestion, raises a task in the channel.
2. **Brief.** Duet writes the brief with [templates/task-brief.md](templates/task-brief.md).
3. **Build.** A thread session reads `CLAUDE.md`, picks agents (see [agent-coordination-workflow.md](agent-coordination-workflow.md)) and opens a pull request.
4. **Verify.** CI runs; the session watches the pull request, fixes failures and opens the deploy preview in a browser.
5. **Report.** The session posts a completion report ([templates/completion-report.md](templates/completion-report.md)) in the thread; Duet passes on what needs the owner.
6. **Approve.** The owner says yes to the merge. The session merges, checks the live site and reports.

## What needs the owner's yes
Merging to `main` (production deploy), DNS or nameserver changes, Netlify or GitHub settings,
WordPress publishing or deletion, credentials, anything paid, anything irreversible.
Local work, branches, pull requests, previews and docs need no approval.

## What Duet can and cannot see today
- **Can:** this repo (read and push to branches), pull request checks, public DNS, the live site and deploy previews in a browser.
- **Cannot:** the Netlify dashboard (forms, deploy settings, rollbacks), the WordPress.com DNS panel, Google Analytics. Those steps go to the owner with exact instructions.

## Recurring work (proposed, not yet scheduled)
| Routine | When | What it reports |
| --- | --- | --- |
| Site health check | Weekly, Monday | Home page and key routes load, robots and sitemap, broken links, Lighthouse scores |
| Dependency check | Weekly | `npm audit` high and critical findings, outdated Next.js |
| UX and SEO review | Monthly | Findings from the design-director and security-seo checklists; skill registry audit |

A routine is set up from the channel only when the owner asks for it.
