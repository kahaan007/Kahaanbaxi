import type { InputHTMLAttributes } from "react";
import styles from "./TextField.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  /** Always required. Shown to screen readers; the placeholder carries it visually. */
  label: string;
};

/** Dark filled field with a blue focus ring. The label is visually hidden. */
export function TextField({ id, label, className, ...rest }: Props) {
  return (
    <>
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <input id={id} className={[styles.input, className].filter(Boolean).join(" ")} {...rest} />
    </>
  );
}
