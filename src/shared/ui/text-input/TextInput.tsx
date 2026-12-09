import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./text-input.module.css";

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  /** Validation message. When set the field is marked invalid and the message is announced. */
  error?: string;
  /** Element shown at the end of the field, for example a submit button. */
  endAdornment?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

/**
 * Text field with a rounded outline (Figma "Chatbot textbox").
 * The label lives outside so each screen can choose its own label element.
 */
export function TextInput({ id, error, endAdornment, className, ref, ...props }: TextInputProps) {
  const errorId = `${id}-error`;

  return (
    <div className={cx(styles.wrapper, className)}>
      <div className={cx(styles.field, error && styles.invalid)}>
        <input
          ref={ref}
          id={id}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {endAdornment}
      </div>
      <p id={errorId} className={styles.error} role="alert">
        {error}
      </p>
    </div>
  );
}
