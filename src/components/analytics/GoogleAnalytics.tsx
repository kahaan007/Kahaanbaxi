import Script from "next/script";
import { AnalyticsListeners } from "./AnalyticsListeners";
import { configParams, consentDefaults } from "@/lib/analytics/config";

/**
 * Google Analytics 4 with Google's own gtag.js. Rendered once, from the root layout, only
 * when a measurement ID is set (see shouldLoadAnalytics).
 *
 * - Consent Mode v2 defaults are set before the tag loads.
 * - The tag (gtag.js) loads after the page is interactive, so it never blocks rendering.
 * - page_view: the config command counts the first load, and GA4's enhanced measurement
 *   counts each client-side route change from browser history. Nothing here sends page_view,
 *   so no page is counted twice. See docs/analytics/ga4.md.
 */
export function GoogleAnalytics({ id }: { id: string }) {
  const init = [
    "window.dataLayer = window.dataLayer || [];",
    "function gtag(){dataLayer.push(arguments);}",
    "window.gtag = gtag;",
    `gtag('consent', 'default', ${JSON.stringify(consentDefaults.global)});`,
    `gtag('consent', 'default', ${JSON.stringify(consentDefaults.consentRequired)});`,
    "gtag('set', 'ads_data_redaction', true);",
    "gtag('js', new Date());",
    `gtag('config', ${JSON.stringify(id)}, ${JSON.stringify(configParams())});`,
  ].join("\n");

  return (
    <>
      {/* Tiny and inline, so it runs before the page hydrates: consent defaults and the
          event queue exist before any component sends an event. App Router supports
          beforeInteractive from the root layout; the lint rule dates from the pages router. */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
      <Script id="ga4-init" strategy="beforeInteractive">
        {init}
      </Script>
      <Script
        id="ga4-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
        strategy="afterInteractive"
      />
      <AnalyticsListeners />
    </>
  );
}
