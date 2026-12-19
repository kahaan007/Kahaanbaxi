/**
 * GA4 configuration. Nothing here holds a real ID: it comes from
 * NEXT_PUBLIC_GA_MEASUREMENT_ID at build time (docs/operations/environment-variables.md).
 */

const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/;

/** The measurement ID, or null when unset or not a GA4 ID (then analytics stays off). */
export function measurementIdFrom(value: string | undefined): string | null {
  const id = value?.trim().toUpperCase();
  return id && MEASUREMENT_ID.test(id) ? id : null;
}

/**
 * Where this build runs: Netlify's CONTEXT (production, deploy-preview, branch-deploy),
 * passed in by next.config.ts, or "development" for `npm run dev`.
 */
export const deployContext: string = process.env.NEXT_PUBLIC_DEPLOY_CONTEXT || "development";

export const isProductionContext = deployContext === "production";

/** GA4's DebugView, for checking events. Off unless NEXT_PUBLIC_GA_DEBUG is "true". */
export const debugMode = process.env.NEXT_PUBLIC_GA_DEBUG === "true";

/**
 * Whether to load GA4 at all. Needs a valid ID; `npm run dev` also needs debug mode on,
 * so local work is never counted by accident.
 */
export function shouldLoadAnalytics(id: string | null): id is string {
  if (!id) return false;
  if (process.env.NODE_ENV === "development") return debugMode;
  return true;
}

/** EEA, UK and Switzerland: analytics storage stays denied there until a visitor consents. */
export const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB", "CH",
];

/**
 * Google Consent Mode v2 defaults, set before the tag loads. The site runs no ads, so the
 * three ad signals are always denied. Analytics storage is granted by default except in
 * the regions above, where GA4 sends cookieless pings only. A consent banner, if the owner
 * adds one, calls setAnalyticsConsent() to update this.
 */
export const consentDefaults = {
  global: {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  },
  consentRequired: {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    region: CONSENT_REQUIRED_REGIONS,
  },
} as const;

/** Parameters on the GA4 config command, sent with every event. */
export function configParams() {
  return {
    // Lets GA4 reports split production from previews; register as a custom dimension.
    deploy_context: deployContext,
    // GA4's "Internal traffic" data filter can drop everything that isn't production.
    ...(isProductionContext ? {} : { traffic_type: "internal" }),
    ...(debugMode ? { debug_mode: true } : {}),
    // No advertising features: no Google signals, no ad personalisation.
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  };
}
