import Image from "next/image";
import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./input-submit-button.module.css";

type InputSubmitButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> & {
  label: string;
  /** Looks inactive (50% opacity) but stays focusable, so pressing it can explain what is missing. */
  inactive?: boolean;
};

/** Round arrow-up button that sits inside a TextInput. */
export function InputSubmitButton({ label, inactive = false, className, ...props }: InputSubmitButtonProps) {
  return (
    <button
      type="submit"
      aria-label={label}
      aria-disabled={inactive || undefined}
      className={cx(styles.submit, inactive && styles.inactive, className)}
      {...props}
    >
      <Image src="/images/icons/arrow-up.svg" alt="" width={18} height={18} aria-hidden />
    </button>
  );
}
