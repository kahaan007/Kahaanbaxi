# Agent coordination workflow

Five Claude Code subagents live in `.claude/agents/`. A task session calls them by name.

| Agent | Covers | Typical trigger |
| --- | --- | --- |
| `architect` | Architecture, dependencies, config, CI, release management | Anything structural or cross-area |
| `design-director` | UX, UI, information architecture, design system | Anything visitors will see change |
| `frontend` | Pages, components, styles, metadata, analytics, content wiring | Implementation |
| `qa` | Playwright, accessibility, responsive checks | Before any change is called done |
| `security-seo` | Secrets, forms, headers, dependencies, metadata, URLs | Before merging sensitive or SEO-relevant changes |

A WordPress CMS agent is added only once the CMS decision is made (decision 0002).

## Order of work
1. **Plan:** architect for structural work; design-director for visual work. Major redesigns get both.
2. **Build:** frontend implements the approved plan or spec.
3. **Verify:** qa tests independently; security-seo reviews if the change touches its checklist.
4. **Release:** architect prepares the pull request with `release-checklist`; the owner approves the merge.

## Rules
- One agent edits a file at a time. The architect splits cross-area work by file before it starts.
- An agent that finds work outside its scope hands it to the owning agent; it does not do it.
- Disagreements between agents go into the pull request description as an open question for the owner.

## Skills per agent
| Agent | Repo skills |
| --- | --- |
| architect | nextjs-conventions, release-checklist |
| design-director | (account skills via Duet: UX audit, design critique) |
| frontend | nextjs-conventions, playwright-testing |
| qa | playwright-testing, release-checklist |
| security-seo | (account skills via Duet: SEO audit) |
