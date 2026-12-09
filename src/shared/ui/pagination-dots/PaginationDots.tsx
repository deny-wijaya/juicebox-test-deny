import { cx } from "@/shared/lib/cx";
import styles from "./pagination-dots.module.css";

type PaginationDotsProps = {
  count: number;
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Used to build each dot's accessible name, e.g. "Go to slide 2". */
  itemLabel?: string;
  controls?: string;
};

/** 8px dots, 16px apart. The active dot uses the brand accent colour. */
export function PaginationDots({
  count,
  activeIndex,
  onSelect,
  itemLabel = "slide",
  controls,
}: PaginationDotsProps) {
  return (
    <div className={styles.dots}>
      {Array.from({ length: count }, (_, index) => {
        const isActive = index === activeIndex;
        return (
          <button
            key={index}
            type="button"
            className={cx(styles.dot, isActive && styles.active)}
            aria-label={`Go to ${itemLabel} ${index + 1} of ${count}`}
            aria-current={isActive ? "step" : undefined}
            aria-controls={controls}
            onClick={() => onSelect(index)}
          />
        );
      })}
    </div>
  );
}
