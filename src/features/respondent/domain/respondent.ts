/**
 * The person taking the reality check. Pure domain code:
 * no React, no Next.js, no browser APIs, so it is easy to test.
 */
export type Respondent = {
  firstName: string;
  email: string;
};

export type RespondentField = keyof Respondent;

export type FieldErrorCode = "required" | "too_long" | "invalid_characters" | "invalid_format";

export type RespondentErrors = Partial<Record<RespondentField, FieldErrorCode>>;

export const FIRST_NAME_MAX_LENGTH = 50;
export const EMAIL_MAX_LENGTH = 254;

// Letters from any language, plus spaces, apostrophes, hyphens and dots (e.g. "Mary-Jane", "O'Neil").
const FIRST_NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;
// Practical email check: something@domain.tld with no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const normalizers: Record<RespondentField, (value: string) => string> = {
  firstName: (value) => value.trim().replace(/\s+/g, " "),
  email: (value) => value.trim().toLowerCase(),
};

const validators: Record<RespondentField, (value: string) => FieldErrorCode | null> = {
  firstName: (value) => {
    if (!value) return "required";
    if (value.length > FIRST_NAME_MAX_LENGTH) return "too_long";
    if (!FIRST_NAME_PATTERN.test(value)) return "invalid_characters";
    return null;
  },
  email: (value) => {
    if (!value) return "required";
    if (value.length > EMAIL_MAX_LENGTH) return "too_long";
    if (!EMAIL_PATTERN.test(value)) return "invalid_format";
    return null;
  },
};

export function normalizeField(field: RespondentField, value: string): string {
  return normalizers[field](value);
}

/** Validates one field after normalising it. Returns null when the value is valid. */
export function validateField(field: RespondentField, rawValue: string): FieldErrorCode | null {
  return validators[field](normalizeField(field, rawValue));
}

/** Validates the whole respondent. Returns the cleaned respondent or the errors per field. */
export function createRespondent(
  input: Respondent,
): { ok: true; respondent: Respondent } | { ok: false; errors: RespondentErrors } {
  const errors: RespondentErrors = {};
  (Object.keys(validators) as RespondentField[]).forEach((field) => {
    const error = validateField(field, input[field]);
    if (error) errors[field] = error;
  });

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    respondent: {
      firstName: normalizeField("firstName", input.firstName),
      email: normalizeField("email", input.email),
    },
  };
}
