import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** The one action button: blue pill, 48px tall. */
export function Button({ className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={cx(styles.button, className)} {...rest} />;
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** A link that looks like Button, for actions that navigate. */
export function ButtonLink({ className, ...rest }: ButtonLinkProps) {
  return <a className={cx(styles.button, className)} {...rest} />;
}

function cx(...names: (string | undefined)[]) {
  return names.filter(Boolean).join(" ");
}
