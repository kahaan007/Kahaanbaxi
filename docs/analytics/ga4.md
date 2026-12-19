# Google Analytics 4 on kahaanbaxi.com

How the site measures visits and what to set up in the GA4 dashboard.
Decision record: `docs/architecture/decisions/0004-google-analytics.md`.

## Architecture

| Piece | File | Job |
| --- | --- | --- |
| Config | `src/lib/analytics/config.ts` | Reads and checks the measurement ID, deploy context, Consent Mode defaults, config parameters |
| Event types | `src/lib/analytics/events.ts` | Every custom event and its parameters, typed |
| Tracker | `src/lib/analytics/track.ts` | `trackEvent()`, `analyticsAttrs()`, `setAnalyticsConsent()` |
| Tag | `src/components/analytics/GoogleAnalytics.tsx` | Consent defaults + `gtag('config')` inline before hydration; `gtag.js` after the page is interactive |
| Listeners | `src/components/analytics/AnalyticsListeners.tsx` | One click listener (marked elements, email, phone, other sites), scroll depth, section time |
| Page events | `src/components/analytics/TrackOnView.tsx` | Sends one event when a page opens (`project_view`) |

The root layout renders the tag once, and only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` holds a
valid `G-` ID. Without it nothing loads: no script, no `dataLayer`, no cookies.

To track something new: add the event to `events.ts`, then either spread
`analyticsAttrs("event_name", {...})` onto the link or button (works in server components),
or call `trackEvent("event_name", {...})` from client code. Never pass an email address,
phone number or form value; `trackEvent` also drops strings that look like one.

## Environment variables

| Name | Where | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Netlify, Production context (and Deploy Previews only to test) | `G-XXXXXXXXXX` from GA4 > Admin > Data streams |
| `NEXT_PUBLIC_GA_DEBUG` | Optional, Deploy Previews or `.env.local` | `true` to see events in DebugView |

`NEXT_PUBLIC_DEPLOY_CONTEXT` is set automatically from Netlify's `CONTEXT`. Builds other
than production send `traffic_type=internal`, and `npm run dev` loads GA4 only when
`NEXT_PUBLIC_GA_DEBUG=true`.

Netlify: Project configuration > Environment variables > Add a variable. Key
`NEXT_PUBLIC_GA_MEASUREMENT_ID`, value the G- ID, "Different value for each deploy context":
fill Production (and Deploy Previews to test). Then redeploy: the ID is read at build time.

## Page views

- First load: `gtag('config')` sends it.
- Client-side route changes: GA4 enhanced measurement, "Page changes based on browser
  history events" (on by default). The site sends no manual `page_view`, so nothing doubles.
- `gtag.js` is requested once per visit; route changes reuse it.

## Events

GA4 collects these by itself: `page_view`, `session_start`, `first_visit`,
`user_engagement` (engagement time, engaged sessions), `file_download`. Visitors, new vs
returning, sources, devices, browsers and countries come with every hit.

| Event | When | Parameters |
| --- | --- | --- |
| `navigation_click` | Header link or name | `link_text`, `nav_location` (header, header_brand), `link_url` |
| `cta_click` | Home "See the work", "About me" | `button_name`, `cta_location`, `link_url` |
| `project_click` | Case study chosen from a list or "Next" | `project_slug`, `project_title`, `link_url` |
| `project_view` | A case study page opens | `project_slug`, `project_title` |
| `outbound_click` | Link to another website (social sites flagged) | `link_url` (no query string), `link_domain`, `link_text`, `link_type` (external, social) |
| `email_click` | `mailto:` link | `link_text` (address never sent) |
| `phone_click` | `tel:` link | `link_text` (number never sent) |
| `generate_lead` | Launch-list signup succeeds (Contact page) | `form_name` = launch_list (email never sent) |
| `scroll_depth` | 25, 50, 75, 90% of a page, each once per page view, after a real scroll | `percent_scrolled` |
| `section_engagement` | A marked section was on screen 2s or more; sent once when the visitor moves on or leaves | `section_name`, `engaged_seconds` |
| `interactive_engagement` | Music player start/play/pause/resume/stop, reflections pause/play | `component`, `action` |

Marked sections: `home_introduction`, `home_selected_work`, `case_study`, `launch_list`.

Not applicable yet: video plays and completions (no video on the site; `video_start` and
`video_complete` are reserved in `events.ts`), search (no search). The site publishes no
email address, phone number or social links yet, so those events start once links exist.
The Spotify player runs inside Spotify's own frame, so only our controls are tracked.

## Consent and privacy

- Consent Mode v2 defaults are set before the tag loads: `ad_storage`, `ad_user_data` and
  `ad_personalization` always denied (no ads); `analytics_storage` granted, except denied in
  the EEA, UK and Switzerland, where GA4 sends cookieless pings only.
- `allow_google_signals` and `allow_ad_personalization_signals` are off; ads data redaction on.
- There is no consent banner. **Owner decision:** keep this (fine for a mainly Indian
  audience, conservative for Europe) or add a banner that calls
  `setAnalyticsConsent(true|false)`. India's data protection rules are being phased in, so
  worth revisiting before launch.

## Dashboard setup (owner, in Google Analytics)

None of this has been configured in the Google account by code; it needs doing in GA4.

1. **Admin > Data streams > (web stream) > Enhanced measurement:** keep Page views (with
   "Page changes based on browser history events" on) and File downloads on. Turn **off**
   Scrolls, Outbound clicks and Form interactions, which the site sends itself in more detail.
   Site search and Video engagement can stay off.
2. **Admin > Events / Key events:** mark `generate_lead` as a key event. Optional once the
   links exist: `email_click`, `phone_click`.
3. **Admin > Custom definitions > Create custom dimension** (scope Event): `button_name`,
   `cta_location`, `nav_location`, `link_text`, `link_domain`, `link_type`, `project_slug`,
   `project_title`, `percent_scrolled`, `section_name`, `component`, `action`, `form_name`,
   `deploy_context`. **Custom metric** (Event, unit seconds): `engaged_seconds`.
4. **Admin > Data settings > Data filters:** set "Internal Traffic" to Active to drop deploy
   previews (they send `traffic_type=internal`). "Developer Traffic" drops DebugView hits.
5. **Admin > Data settings > Data retention:** 14 months, if you want year-on-year reports.
6. Reports: Reports > Engagement > Pages and screens (most visited, engagement by page);
   Engagement > Events (CTA, outbound, scroll); Acquisition > Traffic acquisition; Tech
   (devices, browsers); Demographics > Country. CTA click-through: `cta_click` count over
   home page views. Popular projects: `project_view` by `project_title` in Explore.

## Verifying

- **Realtime:** open the live site in a private window; Reports > Realtime shows you within
  a minute, with `page_view` for each page you visit, including client-side moves.
- **DebugView:** set `NEXT_PUBLIC_GA_DEBUG=true` for Deploy Previews, open a preview, then
  Admin > DebugView. Each event shows its parameters. Or use the Google Tag Assistant
  extension on the live site.
- **Browser:** DevTools > Network, filter `collect`. Each hit has `en=` (event name) and `dl=`
  (page). One `page_view` per page.
- **Tests:** `tests/e2e/analytics.spec.ts`. CI runs it twice: without an ID (nothing loads)
  and with a placeholder ID against a stand-in `gtag.js` (consent order, one tag, no extra
  page views, every custom event, no email in any event).
