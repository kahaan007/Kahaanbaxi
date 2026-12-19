import type { CSSProperties } from "react";
import styles from "./Reveal.module.css";

/**
 * Entrance motion: fade up 14px over 1s. Pass the element's position in the
 * sequence (0, 1, 2…) to stagger by 0.1s. Off under reduced motion.
 */
export function reveal(step = 0): { className: string; style?: CSSProperties } {
  return step > 0
    ? { className: styles.reveal, style: { animationDelay: `calc(var(--stagger) * ${step})` } }
    : { className: styles.reveal };
}
