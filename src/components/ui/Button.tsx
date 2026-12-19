import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** The one action button: blue pill, 48px tall. */
export function Button({ className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={cx(styles.button, className)} {...rest} />;
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/**
 * A link that looks like Button, for actions that navigate. Internal paths use
 * next/link, so moving between pages never reloads (and never stops the music).
 */
export function ButtonLink({ className, href, ...rest }: ButtonLinkProps) {
  if (href.startsWith("/")) return <Link href={href} className={cx(styles.button, className)} {...rest} />;
  return <a href={href} className={cx(styles.button, className)} {...rest} />;
}

function cx(...names: (string | undefined)[]) {
  return names.filter(Boolean).join(" ");
}
