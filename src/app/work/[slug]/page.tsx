import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackOnView } from "@/components/analytics/TrackOnView";
import { SitePage } from "@/components/site/SitePage";
import { Display, Kicker, Lede, Prose, reveal } from "@/components/ui";
import { analyticsAttrs } from "@/lib/analytics";
import { getContentSource } from "@/lib/content";
import styles from "./project.module.css";

type Props = { params: Promise<{ slug: string }> };

// Only the case studies in the content source exist; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getContentSource().listProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getContentSource().getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title: project.title, description: project.summary, url: `/work/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const source = getContentSource();
  const [project, projects] = await Promise.all([source.getProject(slug), source.listProjects()]);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(index + 1) % projects.length];
  const facts = [
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    { label: "Year", value: project.year?.toString() },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));
  const r = [reveal(0), reveal(1), reveal(2), reveal(3)];

  return (
    <SitePage currentPath="/work">
      <TrackOnView name="project_view" params={{ project_slug: project.slug, project_title: project.title }} />
      <article data-analytics-section="case_study">
        <Kicker className={r[0].className} style={r[0].style}>
          <Link href="/work" className={styles.back}>
            Work
          </Link>
        </Kicker>
        <Display className={r[1].className} style={r[1].style}>
          {project.title}
        </Display>
        <Lede className={r[2].className} style={r[2].style}>
          {project.summary}
        </Lede>
        <dl className={`${styles.facts} ${r[3].className}`} style={r[3].style}>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <Prose html={project.bodyHtml} className={styles.body} />
      </article>
      {next && next.slug !== project.slug ? (
        <nav aria-label="Next case study" className={styles.next}>
          <span className={styles.nextLabel}>Next</span>
          <Link
            href={`/work/${next.slug}`}
            className={styles.nextLink}
            {...analyticsAttrs("project_click", { project_slug: next.slug, project_title: next.title })}
          >
            {next.title}
          </Link>
        </nav>
      ) : null}
    </SitePage>
  );
}
