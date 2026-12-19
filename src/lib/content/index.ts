import type { ContentSource } from "./types";
import { localSource } from "./adapters/local";

export type { ContentSource, Page, Project, Reflection } from "./types";

/**
 * Picks the content source from CONTENT_SOURCE. Defaults to files in the repo.
 * The WordPress adapter is loaded only when asked for, so it never ships
 * unless it is in use.
 */
export function getContentSource(): ContentSource {
  const source = process.env.CONTENT_SOURCE ?? "local";
  if (source === "local") return localSource;
  throw new Error(
    `CONTENT_SOURCE=${source} is not enabled yet. Wire the adapter in src/lib/content/index.ts (phase 8).`,
  );
}
