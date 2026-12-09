import type { CSSProperties } from "react";
import { cx } from "@/shared/lib/cx";
import type { Opinion } from "../../domain/onboarding-content";
import styles from "./home.module.css";

/**
 * Positions from the Figma frame (390px wide, measured from the top of the orb area).
 * `x` is a left edge, or the centre of the text when `centered` is set.
 */
const LAYOUT: Array<{ top: number; x: number; width?: number; centered?: boolean }> = [
  { top: 45, x: 20, width: 292 },
  { top: 86, x: 292, centered: true },
  { top: 147, x: 20 },
  { top: 211, x: 250.5, centered: true },
  { top: 274, x: 21, width: 236 },
];

const FRAME_WIDTH = 390;

/** Industry opinions scattered around the orb. Purely visual copy, listed for screen readers too. */
export function OpinionCloud({ opinions }: { opinions: Opinion[] }) {
  return (
    <ul className={styles.opinions} aria-label="What professionals are saying">
      {opinions.slice(0, LAYOUT.length).map((opinion, index) => {
        const slot = LAYOUT[index];
        const style = {
          "--top": `${slot.top}px`,
          "--x": `${(slot.x / FRAME_WIDTH) * 100}%`,
          "--width": slot.width ? `${slot.width}px` : "auto",
        } as CSSProperties;

        return (
          <li
            key={opinion.id}
            data-opinion
            data-js-hidden
            className={cx(styles.opinion, slot.centered && styles.opinionCentered)}
            style={style}
          >
            {opinion.text}
          </li>
        );
      })}
    </ul>
  );
}
