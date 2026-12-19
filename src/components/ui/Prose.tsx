import styles from "./Prose.module.css";

type Props = {
  /** Trusted HTML from a content adapter. Adapters sanitise what they return. */
  html: string;
  className?: string;
};

/** Long-form body text for case studies and pages: headings, paragraphs, lists, quotes. */
export function Prose({ html, className }: Props) {
  return <div className={[styles.prose, className].filter(Boolean).join(" ")} dangerouslySetInnerHTML={{ __html: html }} />;
}
