# Navigation architecture

Proposed 2026-12-19; routes are built in phase 7. Defined in code in `src/lib/navigation.ts`.

## Sitemap
| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Home | Who Kahaan is, what he does, selected work, way to get in touch. Today: the coming-soon page |
| `/work` | Work | Index of case studies |
| `/work/[project]` | Case study | One project: problem, process, outcome |
| `/about` | About | Practice, teaching, background |
| `/notes` | Notes | Writing (optional at launch) |
| `/contact` | Contact | Email, profiles, launch list |
| `/system` | Design system | Internal reference; not indexed, not linked |

## Primary navigation
Work · About · Notes · Contact, in the 48px header from `PageShell`, with the name linking home.
The current page's link uses `aria-current="page"` and full-strength text.
Below 560px the links hide (as in the original design); phase 7 adds a mobile menu.

## URLs
Lower case, hyphenated, no dates. Case study slugs are project names, not client codes.
Any URL that changes after launch gets a 301 redirect, recorded in `docs/operations/content-migration-map.md`.

## Open questions for the owner
- Which projects can be shown publicly, and under what names.
- Whether Notes launches on day one.
