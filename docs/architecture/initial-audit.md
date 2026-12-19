# Initial audit (phase 1), 2026-12-19

Read-only checks of the repo, the live site and public DNS. Nothing was changed.

## Repository

- `kahaan007/Kahaanbaxi`: two commits on 2026-12-19 adding a design-tool export of a
  coming-soon page (`index.html`, `support.js`, `README.md`). No build setup, tests, CI or docs.
- The export referenced a `vendor/` folder that was not committed. It now lives in
  `docs/design/reference/` as a design reference.

## Live site

- `https://kahaanbaxi.com`: the coming-soon page, served by Netlify over HTTPS.
- `https://www.kahaanbaxi.com`: does not resolve.
- No robots.txt, sitemap, meta description, Open Graph tags or analytics.
- The signup form shows a success message but sends data nowhere.

## DNS (public lookups)

| Name | Type | Value |
| --- | --- | --- |
| kahaanbaxi.com | NS | ns1/ns2/ns3.wordpress.com |
| kahaanbaxi.com | A | 75.2.60.5 (Netlify) |
| kahaanbaxi.com | AAAA, MX, TXT, CAA | none |
| www.kahaanbaxi.com | any | NXDOMAIN |
| cms.kahaanbaxi.com | any | NXDOMAIN |

No email records exist, so DNS changes carry no email risk today.

## WordPress

No WordPress site answers on the domain (`/wp-json/` returns Netlify's 404) and `cms`
has no record. Whether a WordPress.com site with content exists is unconfirmed.
