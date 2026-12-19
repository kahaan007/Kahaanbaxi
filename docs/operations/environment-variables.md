# Environment variables

Names only. Values live in Netlify (Site settings → Environment variables) and in
`.env.local` for local work. Never commit values.

| Name | Scope | Required | Purpose |
| --- | --- | --- | --- |
| `CONTENT_SOURCE` | server | no (default `local`) | Selects the content adapter: `local` or `wordpress` |
| `WORDPRESS_API_URL` | server | only with `wordpress` | Base REST URL, e.g. `https://cms.example.com/wp-json` |
| `WORDPRESS_APP_USER` | server | only for drafts/previews | WordPress application-password user |
| `WORDPRESS_APP_PASSWORD` | server, secret | only for drafts/previews | WordPress application password |
| `NEXT_PUBLIC_GA_ID` | browser | phase 8 | GA4 measurement ID |

Use separate values for deploy previews and production in Netlify's per-context settings.

## Netlify Forms

The coming-soon signup uses Netlify Forms, which needs no variables. Netlify registers
the `launch-list` form from `public/__forms.html` at deploy time. Submissions appear in
Netlify under Forms, once form detection is enabled for the site.
