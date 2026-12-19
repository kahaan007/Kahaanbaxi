"use client";

import { useEffect } from "react";
import { trackEvent, type AnalyticsEventMap, type AnalyticsEventName } from "@/lib/analytics";

type Props<K extends AnalyticsEventName> = { name: K; params: AnalyticsEventMap[K] };

/** Sends one event when the page that renders it opens, such as project_view. Renders nothing. */
export function TrackOnView<K extends AnalyticsEventName>({ name, params }: Props<K>) {
  const key = JSON.stringify(params);
  useEffect(() => {
    trackEvent(name, JSON.parse(key) as AnalyticsEventMap[K]);
  }, [name, key]);
  return null;
}
