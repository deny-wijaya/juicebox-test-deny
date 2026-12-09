import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/shared/config/routes";
import styles from "./logo.module.css";

/**
 * The juicebox wordmark is exported from Figma as 10 vector parts.
 * Each part keeps the exact inset (top right bottom left, in %) used in the design.
 */
const PARTS = [
  "28.1% 78.99% 18.49% 8.85%",
  "28.1% 72.14% 19.83% 23.63%",
  "0 71.71% 78.42% 23.19%",
  "26.76% 57.12% 18.49% 29.74%",
  "26.76% 43% 18.49% 43.86%",
  "26.76% 13.3% 18.49% 73.45%",
  "28.1% 0 19.83% 87.04%",
  "28.21% 93.61% 0 0",
  "0.11% 93.32% 78.31% 1.57%",
  "1.79% 27.71% 18.49% 58.72%",
] as const;

export function Logo() {
  return (
    <Link href={ROUTES.home} className={styles.logo} aria-label="Juicebox, go to homepage">
      {PARTS.map((inset, index) => (
        <span key={inset} className={styles.part} style={{ inset }}>
          <Image src={`/images/logo/part-${index}.svg`} alt="" fill sizes="123px" priority />
        </span>
      ))}
    </Link>
  );
}
