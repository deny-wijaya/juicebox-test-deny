import { fail, ok, type Result } from "@/shared/kernel/result";
import { createRespondent, type Respondent, type RespondentErrors } from "../domain/respondent";
import type { RespondentRepository } from "../ports/respondent-repository";

export type SubmitRespondentError =
  { kind: "validation"; errors: RespondentErrors } | { kind: "storage"; message: string };

/** Validates the answers and stores them. Used when the last form step is submitted. */
export async function submitRespondent(
  repository: RespondentRepository,
  input: Respondent,
): Promise<Result<Respondent, SubmitRespondentError>> {
  const created = createRespondent(input);
  if (!created.ok) return fail({ kind: "validation", errors: created.errors });

  try {
    await repository.save(created.respondent);
    return ok(created.respondent);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save your answers.";
    return fail({ kind: "storage", message });
  }
}

/** Reads the stored respondent for the result page. */
export function getRespondent(repository: RespondentRepository): Promise<Respondent | null> {
  return repository.load();
}

/** Clears stored answers when the user starts over. */
export function resetRespondent(repository: RespondentRepository): Promise<void> {
  return repository.clear();
}
