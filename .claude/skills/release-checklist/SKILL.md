---
name: release-checklist
description: Steps to take a pull request to production on kahaanbaxi.com safely, and to roll back. Use before asking the owner to approve a merge to main, and right after a merge.
---

# Release checklist

Merging to `main` deploys production on Netlify. The owner approves every merge.

## Before asking for approval
- [ ] CI is green on the pull request's latest commit.
- [ ] The deploy preview's home page and every changed route render in a browser (open them; a green build is not enough).
- [ ] New environment variables are set in Netlify for production and documented by name.
- [ ] Changed URLs have redirects.
- [ ] The pull request says what visitors will see change.

## After the merge
- [ ] Open https://kahaanbaxi.com and each changed route. Confirm title, content and no Netlify 404.
- [ ] Check `robots.txt` and `sitemap.xml`.
- [ ] Report to the owner: what is live, what was checked, anything not checked.

## Rollback
- Fastest: in Netlify, Deploys, open the last good production deploy and choose "Publish deploy" (owner).
- In code: open a pull request that reverts the merge commit; it needs the owner's approval like any merge.
