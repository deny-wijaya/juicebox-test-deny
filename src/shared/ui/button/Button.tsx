import Link, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./button.module.css";

export type ButtonVariant = "primary" | "outline" | "light";

type BaseProps = {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement>;

type ButtonLinkProps = BaseProps & LinkProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>;

const classFor = (variant: ButtonVariant, className?: string) =>
  cx(styles.button, styles[variant], className);

/** Action button. Use ButtonLink when the action only changes the page. */
export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={classFor(variant, className)} {...props} />;
}

/** Navigation styled as a button, rendered as a real link for crawlers and screen readers. */
export function ButtonLink({ variant = "primary", className, ...props }: ButtonLinkProps) {
  return <Link className={classFor(variant, className)} {...props} />;
}
