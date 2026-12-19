# Component library

All in `src/components/ui/`, exported from `@/components/ui`. See them rendered at `/system`.

| Component | What it is | Props beyond HTML | Notes |
| --- | --- | --- | --- |
| `PageShell` | Black page with warm and cool glows, optional header, footer | `ownerName`, `showHeader`, `currentPath` | Header hidden on the coming-soon page; nav hides below 560px |
| `Kicker` | Orange line above the display heading | — | `<p>` |
| `Display` | The page's one `<h1>`, gradient text | — | Use once per page |
| `Lede` | Muted intro paragraph, 520px max | — | `<p>` |
| `Title` | Section title | — | `<h2>` |
| `Caption` | Small subtle note | — | `<p>` |
| `Button` | Blue pill, 48px, primary action | — | `type` defaults to `button`; disabled shows progress cursor |
| `ButtonLink` | Same look as `Button`, for navigation | `href` | `<a>` |
| `TextField` | Dark filled input with blue focus ring | `id`, `label` (required) | Label is visually hidden; placeholder repeats it |
| `Panel` | #1d1d1f surface, 28px radius | — | Countdown container; use sparingly |
| `reveal(step)` | Entrance motion helper | `step` (0, 1, 2…) | Returns `className` and `style`; off under reduced motion |

## Page-specific pieces
- `src/components/coming-soon/`: countdown, launch-list signup (Netlify Forms), clock hook.

## Rules
- Components take colours, sizes and motion from tokens only.
- Every interactive element is a real `<button>`, `<a>` or `<input>` with a label.
- New components get a row here, a demo on `/system`, and a test.
