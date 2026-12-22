import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import styles from "./PageShell.module.css";

type Props = {
  children: ReactNode;
  ownerName: string;
  /** Show the 48px header with the primary navigation. Off on the coming-soon page. */
  showHeader?: boolean;
  /** Path of the current page, to mark its nav link. */
  currentPath?: string;
  /** Optional custom footer; defaults to the minimal owner-name footer. */
  footer?: ReactNode;
};

/** Black page with the warm and cool ambient glows, optional header, and footer. */
export function PageShell({ children, ownerName, showHeader = false, currentPath, footer }: Props) {
  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowWarm}`} />
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowCool}`} />
      {showHeader ? <SiteHeader ownerName={ownerName} currentPath={currentPath} /> : null}
      <div className={styles.main}>{children}</div>
      {footer ?? (
        <footer className={styles.footer}>
          <span>{ownerName}</span>
        </footer>
      )}
    </div>
  );
}
