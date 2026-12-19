import type { ContentSource, Page, Project } from "../types";

/**
 * Content kept in the repo. Empty until phase 7 adds pages and case studies;
 * GitHub stays the source of truth for it.
 */
const pages: Page[] = [];
const projects: Project[] = [];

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
};
