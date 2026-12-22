import styles from "./HomeFooter.module.css";

/** Minimal Apple-inspired homepage footer showing only the website name. */
export function HomeFooter() {
  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={styles.inner}>
        <span className={styles.name}>kahaanbaxi.com</span>
      </div>
    </footer>
  );
}

