import "server-only";
import type { ContentSource, Page, Project, Reflection } from "../types";

/**
 * WordPress REST adapter. Not active: no WordPress site is live for this
 * domain yet (phase 1 audit). Enable with CONTENT_SOURCE=wordpress once the
 * CMS decision is made. Credentials stay server-side.
 */
type WpRendered = { rendered: string };
type WpPage = {
  slug: string;
  title: WpRendered;
  excerpt?: WpRendered;
  content: WpRendered;
  modified_gmt?: string;
};

const REVALIDATE_SECONDS = 300;

function apiBase(): string {
  const base = process.env.WORDPRESS_API_URL;
  if (!base) throw new Error("WORDPRESS_API_URL is not set");
  return base.replace(/\/$/, "");
}

function authHeader(): Record<string, string> {
  const user = process.env.WORDPRESS_APP_USER;
  const password = process.env.WORDPRESS_APP_PASSWORD;
  if (!user || !password) return {};
  return { Authorization: `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}` };
}

async function wpFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    headers: { Accept: "application/json", ...authHeader() },
    next: { revalidate: REVALIDATE_SECONDS, tags: ["wordpress"] },
  });
  if (!response.ok) {
    throw new Error(`WordPress request failed: ${response.status} ${path}`);
  }
  return (await response.json()) as T;
}

function toPage(wp: WpPage): Page {
  // TODO(phase 8): sanitise HTML before rendering.
  return {
    slug: wp.slug,
    title: wp.title.rendered,
    summary: wp.excerpt?.rendered,
    bodyHtml: wp.content.rendered,
    updatedAt: wp.modified_gmt,
  };
}

export const wordpressSource: ContentSource = {
  name: "wordpress",
  async listPages() {
    const items = await wpFetch<WpPage[]>("/wp/v2/pages?per_page=100&_fields=slug,title,excerpt,content,modified_gmt");
    return items.map(toPage);
  },
  async getPage(slug) {
    const items = await wpFetch<WpPage[]>(`/wp/v2/pages?slug=${encodeURIComponent(slug)}`);
    return items[0] ? toPage(items[0]) : null;
  },
  async listProjects(): Promise<Project[]> {
    // The project post type is decided in phase 8.
    return [];
  },
  async getProject(): Promise<Project | null> {
    return null;
  },
  async listReflections(): Promise<Reflection[]> {
    // Where reflections live in WordPress is decided in phase 8.
    return [];
  },
};
