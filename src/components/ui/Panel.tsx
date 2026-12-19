import type { HTMLAttributes } from "react";
import styles from "./Panel.module.css";

/** Dark rounded surface (#1d1d1f, 28px radius). Used by the countdown; use sparingly. */
export function Panel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={[styles.panel, className].filter(Boolean).join(" ")} {...rest} />;
}
