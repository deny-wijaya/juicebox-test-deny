import { Fragment } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./walkthrough.module.css";

type RevealTextProps = {
  text: string;
  /** Closing words of `text` rendered at the larger emphasis size. */
  emphasis?: string;
};

/**
 * Splits copy into word spans so GSAP can light them up one by one,
 * the "being read out" effect seen in the Figma frames.
 * Spaces stay as real text so screen readers read normal sentences.
 */
export function RevealText({ text, emphasis }: RevealTextProps) {
  const hasEmphasis = Boolean(emphasis) && text.endsWith(emphasis!);
  const body = hasEmphasis ? text.slice(0, text.length - emphasis!.length) : text;

  return (
    <p className={styles.slideText}>
      <Words text={body} />
      {hasEmphasis && <Words text={emphasis!} className={styles.emphasis} />}
    </p>
  );
}

function Words({ text, className }: { text: string; className?: string }) {
  return text.split(/(\s+)/).map((part, index) =>
    /^\s*$/.test(part) ? (
      <Fragment key={index}>{part}</Fragment>
    ) : (
      <span key={index} data-word className={cx(styles.word, className)}>
        {part}
      </span>
    ),
  );
}
