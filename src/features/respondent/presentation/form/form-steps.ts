import type { InputHTMLAttributes } from "react";
import type { FieldErrorCode, RespondentField } from "../../domain/respondent";

export type FormStep = {
  field: RespondentField;
  /** Question shown above the input. It is also the input's label. */
  prompt: string;
  placeholder: string;
  submitLabel: string;
  inputProps: Pick<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "inputMode" | "autoComplete" | "autoCapitalize" | "enterKeyHint" | "spellCheck"
  >;
  errorMessages: Record<FieldErrorCode, string>;
};

/** Steps of the multistep form, in order (Figma frames "Step 3" and "Step 4"). */
export const FORM_STEPS: FormStep[] = [
  {
    field: "firstName",
    prompt: "Let’s start with the basics. Type in your first name.",
    placeholder: "First name",
    submitLabel: "Continue to email address",
    inputProps: {
      type: "text",
      autoComplete: "given-name",
      autoCapitalize: "words",
      enterKeyHint: "next",
      spellCheck: false,
    },
    errorMessages: {
      required: "Please type in your first name.",
      too_long: "That name is a bit long. Please keep it under 50 characters.",
      invalid_characters: "Please use letters only. Spaces, hyphens and apostrophes are fine.",
      invalid_format: "Please check your first name.",
    },
  },
  {
    field: "email",
    prompt: "How should we contact you? Type in your email address.",
    placeholder: "Email address",
    submitLabel: "Submit your answers",
    inputProps: {
      type: "email",
      inputMode: "email",
      autoComplete: "email",
      autoCapitalize: "none",
      enterKeyHint: "send",
      spellCheck: false,
    },
    errorMessages: {
      required: "Please type in your email address.",
      too_long: "That email address is too long.",
      invalid_characters: "Please check your email address.",
      invalid_format: "Please enter a valid email address, like name@company.com.",
    },
  },
];
