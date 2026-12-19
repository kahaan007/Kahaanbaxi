import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site/SitePage";
import { Display, Kicker, Lede, reveal } from "@/components/ui";
import { getContentSource } from "@/lib/content";
import styles from "./work.module.css";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies in UX research and design by Kahaan Baxi.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const projects = await getContentSource().listProjects();
  const r = [reveal(0), reveal(1), reveal(2), reveal(3)];

  return (
    <SitePage currentPath="/work">
      <Kicker className={r[0].className} style={r[0].style}>
        Work
      </Kicker>
      <Display className={r[1].className} style={r[1].style}>
        Selected work.
      </Display>
      <Lede className={r[2].className} style={r[2].style}>
        Research and design for messaging, banking, healthcare and a master&apos;s thesis on persuasion.
      </Lede>
      <ul className={`${styles.list} ${r[3].className}`} style={r[3].style}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={`/work/${project.slug}`} className={styles.item}>
              <span className={styles.meta}>{[project.client, project.year].filter(Boolean).join(" · ")}</span>
              <span className={styles.title}>{project.title}</span>
              <span className={styles.summary}>{project.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </SitePage>
  );
}
