# Skill installation policy

Skills are instructions that agents follow. A bad skill can leak secrets, run unreviewed
code or quietly lower quality, so every skill is reviewed like code.

## Rules
1. No external skill is installed without the review below, recorded in a pull request.
2. A skill can never override `CLAUDE.md`, the approval rules or production safety.
3. Prefer one small, clearly scoped skill over a large bundle of overlapping instructions.
4. Skills written for another AI tool are adapted to Claude Code's format (`.claude/skills/<name>/SKILL.md` with `name` and `description` front matter), not dropped in unchanged.

## Review before installing
| Check | What to look for |
| --- | --- |
| Source | Who publishes it; a pinned commit or version, never a moving branch |
| Instructions | Anything that conflicts with project rules or asks to skip checks or approvals |
| Scripts | Every executable file read line by line; what it runs |
| Network | Any URL it calls or downloads from |
| Filesystem | What it reads or writes outside its own folder |
| Credentials | Any access to `.env`, tokens or keys (reject if not essential) |
| Licence | Compatible with this repo |
| Dependencies | Packages it needs; each goes through the architect |
| Compatibility | Works with the installed Claude Code version |

## Lifecycle
- **Install:** pull request adds the skill folder and a registry row with the review result.
- **Enable or disable:** registry row's Enabled column; a disabled skill is moved to `.claude/skills-disabled/`.
- **Update:** new pinned version, review the diff, bump the registry version.
- **Remove or roll back:** revert the pull request that added or updated it.
- **Audit:** the monthly review (see `docs/operations/claude-duet-operating-model.md`) checks the registry against `.claude/skills/`.
