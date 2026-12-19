"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 10_000;

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, TICK_MS);
  return () => window.clearInterval(id);
}

/** Current time, bucketed to 10 s so the snapshot stays stable between renders. */
function getSnapshot() {
  return Math.floor(Date.now() / TICK_MS) * TICK_MS;
}

/** On the server and during hydration there is no clock: render placeholders. */
function getServerSnapshot() {
  return null;
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
