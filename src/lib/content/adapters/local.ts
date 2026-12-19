import type { ContentSource } from "../types";
import { pages } from "@/content/pages";
import { projects } from "@/content/projects";
import { reflections } from "@/content/reflections";

/**
 * Content kept in the repo, under src/content. GitHub stays the source of
 * truth for it until a CMS adapter takes over.
 */
export const localSource: ContentSource = {
  name: "local",
  async listPages() {
    return pages;
  },
  async getPage(slug) {
    return pages.find((page) => page.slug === slug) ?? null;
  },
  async listProjects() {
    return projects;
  },
  async getProject(slug) {
    return projects.find((project) => project.slug === slug) ?? null;
  },
  async listReflections() {
    return reflections.filter((reflection) => reflection.enabled !== false);
  },
};
