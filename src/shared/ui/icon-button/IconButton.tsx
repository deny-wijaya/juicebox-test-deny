import Image from "next/image";
import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./icon-button.module.css";

const ICONS = {
  "arrow-left": "/images/icons/arrow-left.svg",
  refresh: "/images/icons/refresh.svg",
} as const;

export type IconName = keyof typeof ICONS;

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon: IconName;
  /** Accessible name. The icon itself is decorative. */
  label: string;
};

/** Round glass button with a 20px icon, used in the app header. */
export function IconButton({ icon, label, className, type = "button", ...props }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} className={cx(styles.iconButton, className)} {...props}>
      <Image src={ICONS[icon]} alt="" width={20} height={20} aria-hidden />
    </button>
  );
}

/** Keeps the header layout balanced when a side has no button. */
export function IconButtonPlaceholder() {
  return <span className={styles.placeholder} aria-hidden />;
}
