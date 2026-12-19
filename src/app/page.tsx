import Link from "next/link";
import { RotatingHeadline } from "@/components/reflections/RotatingHeadline";
import { ButtonLink, Kicker, Lede, PageShell, Title, reveal } from "@/components/ui";
import { ProjectList } from "@/components/work/ProjectList";
import { analyticsAttrs } from "@/lib/analytics";
import { getContentSource } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import styles from "./home.module.css";

export default async function HomePage() {
  const source = getContentSource();
  const [reflections, projects] = await Promise.all([source.listReflections(), source.listProjects()]);
  const lines = reflections.map(({ id, text }) => ({ id, text }));
  const r = [reveal(0), reveal(1), reveal(2), reveal(3), reveal(4)];

  return (
    <PageShell ownerName={siteConfig.name} showHeader currentPath="/">
      <main id="main" className={styles.main}>
        <section className={styles.hero} aria-label="Introduction" data-analytics-section="home_introduction">
          <Kicker className={r[0].className} style={r[0].style}>
            UX researcher and designer.
          </Kicker>
          <RotatingHeadline lines={lines} className={r[1].className} style={r[1].style} />
          <Lede className={`${styles.lede} ${r[2].className}`} style={r[2].style}>
            I research and design digital products, from messaging apps and banking to tools for dental clinics. Based in
            New Delhi.
          </Lede>
          <div className={`${styles.actions} ${r[3].className}`} style={r[3].style}>
            <ButtonLink href="/work" {...analyticsAttrs("cta_click", { button_name: "See the work", cta_location: "home_hero" })}>
              See the work
            </ButtonLink>
            <Link
              href="/about"
              className={styles.secondary}
              {...analyticsAttrs("cta_click", { button_name: "About me", cta_location: "home_hero" })}
            >
              About me
            </Link>
          </div>
        </section>

        <section className={`${styles.work} ${r[4].className}`} style={r[4].style} aria-labelledby="selected-work"
          data-analytics-section="home_selected_work"
        >
          <Title id="selected-work" className={styles.workTitle}>
            Selected work
          </Title>
          <ProjectList projects={projects} />
        </section>
      </main>
    </PageShell>
  );
}
