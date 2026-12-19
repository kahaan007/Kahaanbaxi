# 0003: Keep DNS at WordPress.com, add www only

Date: 2026-12-19. Status: Proposed (DNS changes need the owner's approval).

## Context
DNS is hosted on WordPress.com. The apex already points to Netlify; `www` has no record.
An earlier attempt reportedly saw WordPress.com revert a custom `www` CNAME.

## Decision
Make the smallest change: add a `www` CNAME to the Netlify site's `*.netlify.app`
name at WordPress.com, keep the apex as primary domain in Netlify, and redirect
www to the apex (`netlify.toml`). Do not move nameservers.

## Fallback
If WordPress.com reverts the record again, move DNS to Netlify DNS or Cloudflare,
with a record-by-record plan in `docs/operations/dns-migration-plan.md` and approval first.
