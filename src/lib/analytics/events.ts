/**
 * Every custom GA4 event the site sends, with its parameters. Names are snake_case,
 * verb or noun first, matching GA4's own naming (docs/analytics/ga4.md lists them all).
 *
 * Not here on purpose, because GA4 sends them itself: page_view (first load and every
 * client-side route change, via enhanced measurement), user_engagement, session_start,
 * first_visit and file_download.
 *
 * Never put an email address, phone number, form value or other personal detail in a
 * parameter. trackEvent drops values that look like one, as a safety net.
 */
export type AnalyticsEventMap = {
  /** A link in the site header. */
  navigation_click: { link_text: string; link_url?: string; nav_location: "header" | "header_brand" | "header_social" };
  /** A call-to-action link or button. */
  cta_click: { button_name: string; cta_location: string; link_url?: string };
  /** A case study chosen from a list (home or /work). */
  project_click: { project_slug: string; project_title: string; link_url?: string };
  /** A case study page was opened. */
  project_view: { project_slug: string; project_title: string };
  /** A link to another website. */
  outbound_click: { link_url: string; link_domain: string; link_text?: string; link_type: "external" | "social" };
  /** A mailto: link. The address itself is never sent. */
  email_click: { link_text?: string };
  /** A tel: link. The number itself is never sent. */
  phone_click: { link_text?: string };
  /** Successful launch-list signup. Mark as a key event in GA4. */
  generate_lead: { form_name: "launch_list" };
  /** Furthest scroll on a page, once per threshold per page view. */
  scroll_depth: { percent_scrolled: 25 | 50 | 75 | 90 };
  /** Time a marked section was on screen during one page view (sent when the visitor leaves). */
  section_engagement: { section_name: string; engaged_seconds: number };
  /** A control on an interactive component, such as the music player or the rotating headline. */
  interactive_engagement: { component: "music_player" | "reflections"; action: string };
  /** Reserved for when the site has video; not sent yet. */
  video_start: { video_title: string };
  /** Reserved for when the site has video; not sent yet. */
  video_complete: { video_title: string };
};

export type AnalyticsEventName = keyof AnalyticsEventMap;
