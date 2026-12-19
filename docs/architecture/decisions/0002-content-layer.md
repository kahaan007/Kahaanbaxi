# 0002: One content interface, repo files first, WordPress as an adapter

Date: 2026-12-19. Status: Proposed (needs the owner's CMS choice).

## Context
The brief assumes an existing WordPress install, but none is reachable for this
domain (phase 1 audit). A portfolio with no existing content can start without a CMS.

## Decision
Pages read content only through `src/lib/content` (`ContentSource`). Two adapters:
`local` (content in the repo, default) and `wordpress` (REST API, server-side only).
`CONTENT_SOURCE` selects one.

## Options for the CMS
- A. Repo content now, WordPress later. Fastest; GitHub stays the single source of truth.
- B. An existing WordPress.com site. Needs a plan that allows a mapped `cms.` domain and custom fields.
- C. Self-hosted WordPress at `cms.kahaanbaxi.com`. Most control, ongoing hosting and upkeep.

## Consequences
Switching CMS later changes one adapter, not the pages. Webhook-driven revalidation
is added with whichever CMS is chosen.
