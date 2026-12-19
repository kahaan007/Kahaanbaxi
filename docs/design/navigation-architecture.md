# Navigation architecture

Proposed 2026-12-19; routes built in phase 7. Defined in code in `src/lib/navigation.ts`.

## Sitemap
| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Home | Rotating reflections, a line on what Kahaan does, links to Work and About, selected work |
| `/work` | Work | Index of case studies |
| `/work/[project]` | Case study | One project: problem, process, outcome |
| `/about` | About | Practice, teaching, background |
| `/notes` | Notes | Writing (optional at launch) |
| `/contact` | Contact | Email, profiles, launch list |
| `/system` | Design system | Internal reference; not indexed, not linked |

## Primary navigation
Work · About · Notes · Contact, in the 48px header from `PageShell`, with the name linking home.
The current page's link uses `aria-current="page"` and full-strength text.
At 720px and below the links fold behind a two-bar menu button (44px tap area) that opens a full-screen black panel with the warm glow, links in the page display size, the current page marked with an accent dot. Escape, a link, or the button closes it; focus stays inside while it is open and returns to the button. The header is `src/components/site/SiteHeader.tsx`. Every page, home included, shows the header.

## URLs
Lower case, hyphenated, no dates. Case study slugs are project names, not client codes.
Any URL that changes after launch gets a 301 redirect, recorded in `docs/operations/content-migration-map.md`.

## Indexing
Notes and Contact are `noindex` and left out of the sitemap until they have content.

## Open questions for the owner
- Which contact address or profiles go on Contact.
- Whether Notes launches on day one.
