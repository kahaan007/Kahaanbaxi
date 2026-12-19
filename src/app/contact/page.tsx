import type { Metadata } from "next";
import { LaunchListForm } from "@/components/launch-list/LaunchListForm";
import { SitePage } from "@/components/site/SitePage";
import { Display, Kicker, Lede, reveal } from "@/components/ui";

// No contact address is published until Kahaan picks one.
export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Kahaan Baxi.",
  alternates: { canonical: "/contact" },
  robots: { index: false, follow: true },
};

export default function ContactPage() {
  const r = [reveal(0), reveal(1), reveal(2), reveal(3)];
  return (
    <SitePage currentPath="/contact">
      <Kicker className={r[0].className} style={r[0].style}>
        Contact
      </Kicker>
      <Display className={r[1].className} style={r[1].style}>
        Say hello soon.
      </Display>
      <Lede className={r[2].className} style={r[2].style}>
        A way to reach me directly is coming. Until then, leave your email and you&apos;ll hear first.
      </Lede>
      <LaunchListForm className={r[3].className} style={{ ...r[3].style, marginTop: "var(--space-9)" }} />
    </SitePage>
  );
}
