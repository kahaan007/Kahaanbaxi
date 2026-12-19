import type { ReactNode } from "react";
import { PageShell } from "@/components/ui";
import { siteConfig } from "@/lib/site";
import styles from "./SitePage.module.css";

type Props = {
  children: ReactNode;
  /** Path of the current page, to mark its link in the header. */
  currentPath: string;
};

/** The shell for every content page: header with navigation, a readable column, footer. */
export function SitePage({ children, currentPath }: Props) {
  return (
    <PageShell ownerName={siteConfig.name} showHeader currentPath={currentPath}>
      <main id="main" className={styles.main}>
        {children}
      </main>
    </PageShell>
  );
}
