# Design system

The house style of kahaanbaxi.com is the coming-soon design, "Arrive in the dark".
On 2026-12-19 the owner reviewed three alternative directions and chose to keep this one.
This system extracts it as tokens and components. It does not restyle it.

- Tokens: `src/app/globals.css` (CSS custom properties).
- Components: `src/components/ui/` (see [component-library.md](component-library.md)).
- Live reference: `/system` on any deploy (not indexed, not in the sitemap).
- Original export: [reference/coming-soon.dc.html](reference/coming-soon.dc.html).
- Regression guard: `tests/e2e/design-system.spec.ts` checks the coming-soon page still renders the reference values.

## Principles
1. Black ground, light from below. The page is dark; warmth comes from one orange glow at the bottom, cool from a faint blue one at the top.
2. One loud thing per screen: a single display heading.
3. One action colour. Blue (`--color-action`) is only for the primary action.
4. Orange (`--color-accent`) is a voice, not a decoration: the kicker and error text.
5. Motion is an entrance, not a show: fade up once, then stay still. All of it stops under reduced motion.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` | #000000 | Page ground |
| `--color-surface` | #1d1d1f | Fields, panels |
| `--color-text` | #f5f5f7 | Headings, body, display gradient top |
| `--color-text-muted` | #a1a1a6 | Lede, links, labels |
| `--color-text-subtle` | #86868b | Captions, placeholder, footer |
| `--color-text-fade` | #8e8e93 | Display gradient bottom |
| `--color-accent` | #ff8a50 | Kicker, error messages |
| `--color-action` | #0071e3 | Primary button (hover #0077ed, active #006edb) |
| `--color-focus` | #2997ff | Focus outline (2px, 3px offset) |
| `--color-focus-field` | rgba(0,113,227,0.55) | Field focus ring (4px) |
| `--glow-warm` / `--glow-cool` | radial gradients | Ambient light, via `PageShell` only |

Contrast on black: text 19.3:1, muted 8.2:1, subtle 5.8:1, accent 9.0:1. White on action 4.7:1; subtle (placeholder) on surface 4.65:1.

## Type
Inter 400, 500 and 600 (loaded with `next/font`), system sans fallback.

| Token | Size | Weight | Tracking | Leading | Use |
| --- | --- | --- | --- | --- | --- |
| `--text-display` | clamp(44px, 8.6vw, 120px) | 600 | −0.04em | 1.04 | The one page heading, light-to-grey gradient |
| `--text-numeral` | clamp(36px, 5vw, 56px) | 600 | −0.03em | 1.05 | Large figures, tabular |
| `--text-kicker` | clamp(17px, 1.6vw, 21px) | 600 | −0.01em | normal | Line above the display, accent colour |
| `--text-lede` | clamp(17px, 1.7vw, 21px) | 400 | 0.01em | 1.38 | Intro paragraph, max 520px |
| `--text-title` | 21px | 600 | −0.01em | normal | Section titles, confirmation |
| `--text-body` | 17px | 400 | — | normal | Body, fields, buttons (500) |
| `--text-label` | 14px | 400 | — | normal | Labels, nav |
| `--text-caption` | 13px | 400 | — | normal | Notes under forms |
| `--text-micro` | 12px | 400 | — | normal | Footer |

## Space, shape and size
- Space steps: 4, 12, 20, 24, 28, 36, 48, 56, 64, 96px (`--space-1` … `--space-24`).
- Page gutter: `--space-gutter`, clamp(20px, 4vw, 48px).
- Measures: lede 520px, forms 460px.
- Radius: 12px fields, 28px panels, 980px (pill) buttons. Nothing else is rounded.
- Controls are 48px tall.

## Motion
| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | cubic-bezier(0.28, 0.11, 0.32, 1) | Entrances |
| `--duration-enter` | 1s | Fade up 14px (`reveal()`) |
| `--stagger` | 0.1s | Delay between stacked entrances |
| `--duration-fast` | 0.3s | Hover, focus |
| `--duration-ambient` | 14s | Warm glow breathing, alternate |

## Extending the system
- New pages use `PageShell` with `showHeader`, one `Display`, and the tokens above.
- Add a token before adding a new value; add a component before repeating markup twice.
- Anything that changes the look of the coming-soon page needs the owner's approval and an update to the regression test.
