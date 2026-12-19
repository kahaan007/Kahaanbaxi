"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackEvent, type AnalyticsEventMap, type AnalyticsEventName } from "@/lib/analytics";

/** Social sites, so their links count as link_type "social" rather than "external". */
const SOCIAL_HOSTS = [
  "linkedin.com", "instagram.com", "x.com", "twitter.com", "facebook.com", "behance.net",
  "dribbble.com", "github.com", "medium.com", "youtube.com", "threads.net", "bsky.app",
];

const SCROLL_THRESHOLDS = [25, 50, 75, 90] as const;
/** A section counts once it has been on screen this long in one page view. */
const MIN_SECTION_SECONDS = 2;

function hostMatches(host: string, domains: string[]) {
  return domains.some((d) => host === d || host.endsWith(`.${d}`));
}

function textOf(el: Element) {
  return (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim();
}

/** Origin and path only, so query strings never reach GA4. */
function safeUrl(url: URL) {
  return url.origin === window.location.origin ? url.pathname : `${url.origin}${url.pathname}`;
}

function onClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  // 1. Elements marked with analyticsAttrs(): navigation, CTAs, projects, components.
  const marked = target.closest<HTMLElement>("[data-analytics-event]");
  if (marked) {
    const name = marked.dataset.analyticsEvent as AnalyticsEventName;
    let params: Record<string, unknown> = {};
    try {
      params = JSON.parse(marked.dataset.analyticsParams || "{}");
    } catch {
      return;
    }
    if (marked instanceof HTMLAnchorElement && marked.href) params.link_url = safeUrl(new URL(marked.href));
    trackEvent(name, params as AnalyticsEventMap[typeof name]);
    return;
  }

  // 2. Any other link: email, phone and other websites, wherever they appear.
  const link = target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;
  let url: URL;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }
  const text = textOf(link);
  if (url.protocol === "mailto:") return trackEvent("email_click", { link_text: text });
  if (url.protocol === "tel:") return trackEvent("phone_click", { link_text: text });
  if (!/^https?:$/.test(url.protocol) || url.host === window.location.host) return;
  const host = url.hostname.replace(/^www\./, "");
  trackEvent("outbound_click", {
    link_url: safeUrl(url),
    link_domain: host,
    link_text: text,
    link_type: hostMatches(host, SOCIAL_HOSTS) ? "social" : "external",
  });
}

/** Scroll depth for the current page view: each threshold once, and only after a real scroll. */
function watchScroll() {
  const sent = new Set<number>();
  let frame = 0;
  const measure = () => {
    frame = 0;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable < window.innerHeight * 0.1) return; // Page fits on screen: nothing to measure.
    const percent = (window.scrollY / scrollable) * 100;
    for (const t of SCROLL_THRESHOLDS) {
      if (percent >= t && !sent.has(t)) {
        sent.add(t);
        trackEvent("scroll_depth", { percent_scrolled: t });
      }
    }
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    if (frame) cancelAnimationFrame(frame);
  };
}

/**
 * Time on screen for elements marked data-analytics-section="name". Each section sends one
 * section_engagement per page view, when the visitor moves to another page or leaves the tab.
 */
function watchSections() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-analytics-section]"));
  if (sections.length === 0 || typeof IntersectionObserver === "undefined") return () => {};

  const shownSince = new Map<HTMLElement, number>();
  const total = new Map<HTMLElement, number>();
  const sent = new Set<HTMLElement>();

  const pause = (el: HTMLElement) => {
    const since = shownSince.get(el);
    if (since === undefined) return;
    total.set(el, (total.get(el) ?? 0) + (performance.now() - since));
    shownSince.delete(el);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting && document.visibilityState === "visible") {
          if (!shownSince.has(el)) shownSince.set(el, performance.now());
        } else {
          pause(el);
        }
      }
    },
    { threshold: 0.4 },
  );
  sections.forEach((el) => observer.observe(el));

  const flush = () => {
    for (const el of sections) {
      pause(el);
      const seconds = Math.round((total.get(el) ?? 0) / 1000);
      if (seconds >= MIN_SECTION_SECONDS && !sent.has(el)) {
        sent.add(el);
        trackEvent("section_engagement", { section_name: el.dataset.analyticsSection ?? "", engaged_seconds: seconds });
      }
    }
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") flush();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    flush();
    observer.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/** The site's one set of analytics listeners. Mounted once, beside the GA4 tag. */
export function AnalyticsListeners() {
  const pathname = usePathname();

  useEffect(() => {
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Scroll depth and section time start again for every page.
  useEffect(() => {
    const stopScroll = watchScroll();
    const stopSections = watchSections();
    return () => {
      stopScroll();
      stopSections();
    };
  }, [pathname]);

  return null;
}
