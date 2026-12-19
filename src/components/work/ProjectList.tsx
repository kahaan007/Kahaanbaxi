import Link from "next/link";
import { analyticsAttrs } from "@/lib/analytics";
import type { Project } from "@/lib/content";
import styles from "./ProjectList.module.css";

type Props = {
  projects: Project[];
  className?: string;
  style?: React.CSSProperties;
};

/** The case study index: client and year, title, one-line summary. Used on /work and the home page. */
export function ProjectList({ projects, className, style }: Props) {
  return (
    <ul className={[styles.list, className].filter(Boolean).join(" ")} style={style}>
      {projects.map((project) => (
        <li key={project.slug}>
          <Link
            href={`/work/${project.slug}`}
            className={styles.item}
            {...analyticsAttrs("project_click", { project_slug: project.slug, project_title: project.title })}
          >
            <span className={styles.meta}>{[project.client, project.year].filter(Boolean).join(" · ")}</span>
            <span className={styles.title}>{project.title}</span>
            <span className={styles.summary}>{project.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
