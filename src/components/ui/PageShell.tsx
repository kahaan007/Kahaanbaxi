import Link from "next/link";
import type { ReactNode } from "react";
import { primaryNav } from "@/lib/navigation";
import styles from "./PageShell.module.css";

type Props = {
  children: ReactNode;
  ownerName: string;
  /** Show the 48px header with the primary navigation. Off on the coming-soon page. */
  showHeader?: boolean;
  /** Path of the current page, to mark its nav link. */
  currentPath?: string;
};

/** Black page with the warm and cool ambient glows, optional header, and footer. */
export function PageShell({ children, ownerName, showHeader = false, currentPath }: Props) {
  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowWarm}`} />
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowCool}`} />
      {showHeader ? (
        <header className={styles.header}>
          <Link href="/" className={styles.brand}>
            {ownerName}
          </Link>
          <nav aria-label="Primary" className={styles.nav}>
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={styles.navLink}
                aria-current={currentPath === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
      ) : null}
      <div className={styles.main}>{children}</div>
      <footer className={styles.footer}>
        <span>{ownerName}</span>
      </footer>
    </div>
  );
}
