import { Fragment } from "react";
import styles from "./walkthrough.module.css";

/**
 * Splits copy into word spans so GSAP can light them up one by one,
 * the "being read out" effect seen in the Figma frames.
 * Spaces stay as real text so screen readers read normal sentences.
 */
export function RevealText({ text }: { text: string }) {
  return (
    <p className={styles.slideText}>
      {text.split(/(\s+)/).map((part, index) =>
        /^\s*$/.test(part) ? (
          <Fragment key={index}>{part}</Fragment>
        ) : (
          <span key={index} data-word className={styles.word}>
            {part}
          </span>
        ),
      )}
    </p>
  );
}
