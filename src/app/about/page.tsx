import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SitePage } from "@/components/site/SitePage";
import { Display, Kicker, Lede, Prose, reveal } from "@/components/ui";
import { getContentSource } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "Kahaan Baxi is a full stack UX researcher and designer based in New Delhi.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const page = await getContentSource().getPage("about");
  if (!page) notFound();
  const r = [reveal(0), reveal(1), reveal(2), reveal(3)];

  return (
    <SitePage currentPath="/about">
      <Kicker className={r[0].className} style={r[0].style}>
        About
      </Kicker>
      <Display className={r[1].className} style={r[1].style}>
        Hi there.
      </Display>
      <Lede className={r[2].className} style={r[2].style}>
        {page.summary}
      </Lede>
      <div className={r[3].className} style={{ ...r[3].style, marginTop: "var(--space-14)" }}>
        <Prose html={page.bodyHtml} />
      </div>
    </SitePage>
  );
}
