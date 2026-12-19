import type { AnalyticsEventMap, AnalyticsEventName } from "./events";

type Gtag = (...args: unknown[]) => void;

function gtag(): Gtag | null {
  if (typeof window === "undefined") return null;
  const fn = (window as unknown as { gtag?: Gtag }).gtag;
  return typeof fn === "function" ? fn : null;
}

const LOOKS_PERSONAL = /@|mailto:|tel:|\+?\d[\d\s().-]{7,}\d/i;

/** Drops empty values and anything that looks like an email address or phone number. */
function clean(params: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (typeof value === "string" && LOOKS_PERSONAL.test(value)) continue;
    out[key] = typeof value === "string" ? value.slice(0, 100) : value;
  }
  return out;
}

/**
 * Sends one GA4 event. Does nothing when GA4 isn't loaded (no measurement ID, local work),
 * so components can call it freely.
 */
export function trackEvent<K extends AnalyticsEventName>(name: K, params: AnalyticsEventMap[K]): void {
  gtag()?.("event", name, clean(params as Record<string, unknown>));
}

/** For a consent banner, if one is added: grant or withdraw analytics storage. */
export function setAnalyticsConsent(granted: boolean): void {
  gtag()?.("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
}

/**
 * Data attributes that make a link or button send an event when pressed, through the one
 * click listener in AnalyticsListeners. Works in server components too.
 * For links, link_url is filled in from the href.
 */
export function analyticsAttrs<K extends AnalyticsEventName>(
  name: K,
  params: Omit<AnalyticsEventMap[K], "link_url">,
): Record<string, string> {
  return { "data-analytics-event": name, "data-analytics-params": JSON.stringify(params) };
}
