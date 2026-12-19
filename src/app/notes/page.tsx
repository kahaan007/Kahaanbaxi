import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site/SitePage";
import { Display, Kicker, Lede, reveal } from "@/components/ui";

// Kept out of search results until there is writing to show.
export const metadata: Metadata = {
  title: "Notes",
  description: "Writing by Kahaan Baxi.",
  alternates: { canonical: "/notes" },
  robots: { index: false, follow: true },
};

export default function NotesPage() {
  const r = [reveal(0), reveal(1), reveal(2)];
  return (
    <SitePage currentPath="/notes">
      <Kicker className={r[0].className} style={r[0].style}>
        Notes
      </Kicker>
      <Display className={r[1].className} style={r[1].style}>
        Notes are on their way.
      </Display>
      <Lede className={r[2].className} style={r[2].style}>
        Writing on design, research and technology will live here. Until then, the <Link href="/work">work</Link> says
        the most.
      </Lede>
    </SitePage>
  );
}
