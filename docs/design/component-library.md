# Component library

All in `src/components/ui/`, exported from `@/components/ui`. See them rendered at `/system`.

| Component | What it is | Props beyond HTML | Notes |
| --- | --- | --- | --- |
| `PageShell` | Black page with warm and cool glows, optional header, footer | `ownerName`, `showHeader`, `currentPath` | Nav wraps under the name below 560px |
| `Kicker` | Orange line above the display heading | — | `<p>` |
| `Display` | The page's one `<h1>`, gradient text | — | Use once per page |
| `Lede` | Muted intro paragraph, 520px max | — | `<p>` |
| `Title` | Section title | — | `<h2>` |
| `Caption` | Small subtle note | — | `<p>` |
| `Button` | Blue pill, 48px, primary action | — | `type` defaults to `button`; disabled shows progress cursor |
| `ButtonLink` | Same look as `Button`, for navigation | `href` | Internal paths use `next/link` (no reload, music keeps playing) |
| `TextField` | Dark filled input with blue focus ring | `id`, `label` (required) | Label is visually hidden; placeholder repeats it |
| `Panel` | #1d1d1f surface, 28px radius | — | Use sparingly |
| `Prose` | Long-form body text | `html` | Case studies and About |
| `reveal(step)` | Entrance motion helper | `step` (0, 1, 2…) | Returns `className` and `style`; off under reduced motion |

## Page-specific pieces
- `src/components/reflections/RotatingHeadline`: the home h1, rotating reflections.
- `src/components/listening/ListeningPlayer`: floating Spotify player, in the root layout.
- `src/components/work/ProjectList`: case study index, on /work.
- `src/components/work/ProjectDeck`: interactive stacked deck of 12 cards, on Home.
- `src/components/work/WorkScrollShowcase`: sticky first-fold hero that blurs as the card deck overlaps and scrolls through all cards.
- `src/components/launch-list/LaunchListForm`: email signup (Netlify Forms), on /contact.

## Rules
- Components take colours, sizes and motion from tokens only.
- Every interactive element is a real `<button>`, `<a>` or `<input>` with a label.
- New components get a row here, a demo on `/system`, and a test.
