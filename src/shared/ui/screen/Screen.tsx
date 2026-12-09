import type { ReactNode, Ref } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./screen.module.css";

type ScreenProps = {
  header: ReactNode;
  /** Bottom action area, pinned to the bottom of the viewport. */
  footer?: ReactNode;
  children: ReactNode;
  /**
   * Where the radial background glow sits.
   * "top" follows the home, form and result frames; "orb" sits behind the walkthrough orb.
   */
  glow?: "top" | "orb";
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Mobile-first page frame (390px in Figma). On wide screens the content stays
 * in a centered column and the background fills the window.
 */
export function Screen({ header, footer, children, glow = "top", className, ref }: ScreenProps) {
  return (
    <div ref={ref} className={cx(styles.screen, styles[`glow-${glow}`], className)}>
      <div className={styles.column}>
        {header}
        <main className={styles.main}>{children}</main>
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </div>
  );
}
