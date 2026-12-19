import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getContentSource } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getContentSource().listPages();
  return [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    ...pages
      .filter((page) => page.slug !== "")
      .map((page) => ({ url: `${siteConfig.url}/${page.slug}`, lastModified: page.updatedAt })),
  ];
}
