/**
 * The content contract the frontend depends on. Every content source
 * (files in the repo today, WordPress later) maps its data to these types,
 * so pages never import a CMS client directly.
 */
export type Page = {
  slug: string;
  title: string;
  summary?: string;
  /** Sanitised HTML. Adapters are responsible for sanitising. */
  bodyHtml: string;
  updatedAt?: string;
};

export type Project = {
  slug: string;
  title: string;
  client?: string;
  year?: number;
  /** Kahaan's role on the project. */
  role?: string;
  /** Tenure or duration in years (shown at the bottom of the card). */
  duration?: string;
  /** Brief context about the product, company, or institution for the card modal. */
  about?: { subtitle?: string; description: string };
  summary: string;
  bodyHtml: string;
  coverImage?: { src: string; alt: string; width: number; height: number };
  updatedAt?: string;
};

/** A short line for the rotating home headline. */
export type Reflection = {
  id: string;
  text: string;
  /** Where the thought comes from. Not shown on the site. */
  source?: string;
  /** Set to false to keep a reflection without showing it. */
  enabled?: boolean;
};

export interface ContentSource {
  readonly name: "local" | "wordpress";
  listPages(): Promise<Page[]>;
  getPage(slug: string): Promise<Page | null>;
  listProjects(): Promise<Project[]>;
  getProject(slug: string): Promise<Project | null>;
  /** Reflections that are switched on, in display order. */
  listReflections(): Promise<Reflection[]>;
}
