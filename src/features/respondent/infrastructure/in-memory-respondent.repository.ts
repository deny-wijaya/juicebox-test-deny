import type { Respondent } from "../domain/respondent";
import type { RespondentRepository } from "../ports/respondent-repository";

/** Used in tests and as a fallback when sessionStorage is unavailable (e.g. private mode). */
export class InMemoryRespondentRepository implements RespondentRepository {
  private respondent: Respondent | null = null;

  async save(respondent: Respondent): Promise<void> {
    this.respondent = { ...respondent };
  }

  async load(): Promise<Respondent | null> {
    return this.respondent ? { ...this.respondent } : null;
  }

  async clear(): Promise<void> {
    this.respondent = null;
  }
}
