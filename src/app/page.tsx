import Link from "next/link";
import { RotatingHeadline } from "@/components/reflections/RotatingHeadline";
import { ButtonLink, Kicker, Lede, PageShell, Title, reveal } from "@/components/ui";
import { WorkScrollShowcase } from "@/components/work/WorkScrollShowcase";
import type { DeckCard } from "@/components/work/ProjectDeck";
import { analyticsAttrs } from "@/lib/analytics";
import { getContentSource } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import styles from "./home.module.css";

const DECK_SIZE = 12;

const upcomingSummaries = [
  "Another case study is being prepared for this archive.",
  "More work in UX research and product design is on the way.",
  "A new project story will be added here soon.",
  "Notes, process and outcomes from another engagement are coming soon.",
];

function createUpcomingCards(startIndex: number, count: number): Extract<DeckCard, { kind: "placeholder" }>[] {
  return Array.from({ length: count }, (_, i) => ({
    kind: "placeholder",
    id: `coming-soon-${startIndex + i + 1}`,
    label: "Upcoming case study",
    title: "Coming soon",
    summary: upcomingSummaries[i % upcomingSummaries.length],
  }));
}

export default async function HomePage() {
  const source = getContentSource();
  const [reflections, projects] = await Promise.all([source.listReflections(), source.listProjects()]);
  const lines = reflections.map(({ id, text }) => ({ id, text }));
  const projectCards: DeckCard[] = projects.slice(0, DECK_SIZE).map((project) => ({ kind: "project", project }));
  const remaining = Math.max(0, DECK_SIZE - projectCards.length);
  const deckItems: DeckCard[] = [...projectCards, ...createUpcomingCards(projectCards.length, remaining)];
  const r = [reveal(0), reveal(1), reveal(2), reveal(3)];

  return (
    <PageShell ownerName={siteConfig.name} showHeader currentPath="/">
      <main id="main" className={styles.main}>
        <WorkScrollShowcase
          hero={
            <section className={styles.hero} aria-label="Introduction">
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
          }
          sectionTitle={
            <Title id="selected-work" className="visually-hidden">
              Selected work
            </Title>
          }
          items={deckItems}
        />
      </main>
    </PageShell>
  );
}
