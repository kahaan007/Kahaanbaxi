import type { Metadata } from "next";
import { Button, Caption, Display, Kicker, Lede, PageShell, Panel, TextField, Title } from "@/components/ui";
import { primaryNav } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import styles from "./system.module.css";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colours = [
  { name: "bg", value: "#000000", use: "Page ground" },
  { name: "surface", value: "#1d1d1f", use: "Fields, panels" },
  { name: "text", value: "#f5f5f7", use: "Headings, body" },
  { name: "text-muted", value: "#a1a1a6", use: "Lede, links" },
  { name: "text-subtle", value: "#86868b", use: "Captions, footer" },
  { name: "accent", value: "#ff8a50", use: "Kicker, errors" },
  { name: "action", value: "#0071e3", use: "Primary button" },
  { name: "focus", value: "#2997ff", use: "Focus ring" },
];

const typeScale = [
  { token: "display", sample: "Arrive", spec: "clamp(44–120px) · 600 · −0.04em · 1.04" },
  { token: "numeral", sample: "71", spec: "clamp(36–56px) · 600 · −0.03em · tabular" },
  { token: "kicker", sample: "Coming soon.", spec: "clamp(17–21px) · 600 · accent" },
  { token: "lede", sample: "Something new is on its way.", spec: "clamp(17–21px) · 400 · 1.38" },
  { token: "body", sample: "Email address", spec: "17px · 400" },
  { token: "label", sample: "Days", spec: "14px · muted" },
  { token: "caption", sample: "One email, on launch day.", spec: "13px · subtle" },
  { token: "micro", sample: "Kahaan Baxi", spec: "12px · subtle" },
];

const space = [4, 12, 20, 24, 28, 36, 48, 56, 64, 96];

export default function SystemPage() {
  return (
    <PageShell ownerName={siteConfig.name} showHeader>
      <main className={styles.main}>
        <Kicker>Design system</Kicker>
        <Display>Arrive in the dark.</Display>
        <Lede>
          The house style of kahaanbaxi.com, taken from the coming-soon page. Black ground, warm and cool light,
          one blue action. This page is for review and is not indexed.
        </Lede>

        <section className={styles.section} aria-labelledby="colour">
          <Title id="colour">Colour</Title>
          <ul className={styles.swatches}>
            {colours.map((c) => (
              <li key={c.name} className={styles.swatch}>
                <span className={styles.chip} style={{ background: c.value }} aria-hidden="true" />
                <span className={styles.swatchName}>{c.name}</span>
                <span className={styles.meta}>
                  {c.value} · {c.use}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="type">
          <Title id="type">Type: Inter 400 / 500 / 600</Title>
          <dl className={styles.typeList}>
            {typeScale.map((t) => (
              <div key={t.token} className={styles.typeRow}>
                <dt className={styles.meta}>{t.token}</dt>
                <dd className={styles.typeSample} style={{ fontSize: `var(--text-${t.token})` }}>
                  {t.sample}
                </dd>
                <dd className={styles.meta}>{t.spec}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.section} aria-labelledby="space">
          <Title id="space">Space, shape, motion</Title>
          <ul className={styles.spaceList}>
            {space.map((s) => (
              <li key={s} className={styles.spaceItem}>
                <span className={styles.spaceBar} style={{ width: s }} aria-hidden="true" />
                <span className={styles.meta}>{s}px</span>
              </li>
            ))}
          </ul>
          <Caption>
            Radius 12 (fields), 28 (panels), pill (buttons). Controls 48px tall. Entrances fade up 14px over 1s, staggered
            0.1s; the warm glow breathes over 14s. All motion stops under reduced motion.
          </Caption>
        </section>

        <section className={styles.section} aria-labelledby="components">
          <Title id="components">Components</Title>
          <div className={styles.componentRow}>
            <TextField id="demo-email" label="Demo email address" type="email" placeholder="Email address" />
            <Button>Notify me</Button>
            <Button disabled>Sending…</Button>
          </div>
          <Panel className={styles.demoPanel}>
            <p className={styles.panelValue}>71</p>
            <p className={styles.meta}>Panel</p>
          </Panel>
        </section>

        <section className={styles.section} aria-labelledby="structure">
          <Title id="structure">Site structure</Title>
          <ol className={styles.structure}>
            <li>/ Home</li>
            {primaryNav.map((item) => (
              <li key={item.href}>
                {item.href} {item.label}
              </li>
            ))}
            <li>/work/[project] Case study</li>
          </ol>
          <Caption>Routes arrive in phase 7. Until then the header above is shown only on this page.</Caption>
        </section>
      </main>
    </PageShell>
  );
}
