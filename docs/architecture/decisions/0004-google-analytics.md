# 0004: Google Analytics 4 with gtag.js, no Tag Manager

Date: 2026-12-19. Status: Accepted in code; live once the owner adds a measurement ID and approves the merge.

## Context
The owner asked for GA4 with page views across client-side navigation, custom events,
Consent Mode v2 and no duplicate page views. The site has no analytics, no Tag Manager and
no consent banner. It runs no ads.

## Decision
- Load Google's own `gtag.js` directly with `next/script`, from the root layout. No new
  dependency. Details and the event list: `docs/analytics/ga4.md`.
- **No Google Tag Manager.** One tag, events defined in code next to the components, no
  marketing pixels and one person editing: GTM would add a second script, a second place
  where tracking lives and a way to change the site's behaviour without a pull request.
  Revisit if ad pixels or non-developers editing tags arrive. Never run GTM and this direct
  tag side by side, or every page view counts twice.
- Page views: the config command counts the first load; GA4 enhanced measurement
  ("Page changes based on browser history events") counts client-side route changes. The
  site sends no manual `page_view`. This is the approach Next.js documents for GA4.
- Consent Mode v2 defaults before the tag: ad signals always denied; analytics granted,
  except in the EEA, UK and Switzerland, where it stays denied (cookieless pings only) until
  a consent banner exists to grant it. Whether to add a banner is the owner's decision.

## Consequences
- If enhanced measurement's history option is switched off, route changes stop being counted.
  Switch it back on rather than adding manual `page_view` events.
- Non-production builds are tagged `traffic_type=internal`, which GA4's internal-traffic
  filter can exclude.
