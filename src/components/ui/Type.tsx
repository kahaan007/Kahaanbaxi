import type { HTMLAttributes } from "react";
import styles from "./Type.module.css";

type P = HTMLAttributes<HTMLParagraphElement>;
type H = HTMLAttributes<HTMLHeadingElement>;
const cx = (...n: (string | undefined)[]) => n.filter(Boolean).join(" ");

/** Small orange line above a display heading ("Coming soon."). */
export const Kicker = ({ className, ...p }: P) => <p className={cx(styles.kicker, className)} {...p} />;

/** The page's one big heading, with the light-to-grey text gradient. */
export const Display = ({ className, ...p }: H) => <h1 className={cx(styles.display, className)} {...p} />;

/** Muted intro paragraph under the display heading, max 520px wide. */
export const Lede = ({ className, ...p }: P) => <p className={cx(styles.lede, className)} {...p} />;

/** Section or card title. */
export const Title = ({ className, ...p }: H) => <h2 className={cx(styles.title, className)} {...p} />;

/** Small subtle note under a form or block. */
export const Caption = ({ className, ...p }: P) => <p className={cx(styles.caption, className)} {...p} />;
