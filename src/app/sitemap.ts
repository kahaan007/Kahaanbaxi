import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getContentSource } from "@/lib/content";

/** Indexable routes only. Notes and Contact join once they have content. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const source = getContentSource();
  const [pages, projects] = await Promise.all([source.listPages(), source.listProjects()]);
  return [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/work`, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((project) => ({ url: `${siteConfig.url}/work/${project.slug}`, lastModified: project.updatedAt })),
    ...pages
      .filter((page) => page.slug !== "")
      .map((page) => ({ url: `${siteConfig.url}/${page.slug}`, lastModified: page.updatedAt })),
  ];
}
