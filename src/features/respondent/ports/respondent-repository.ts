import type { Respondent } from "../domain/respondent";

/**
 * Storage contract owned by the respondent use cases.
 * Async on purpose: a future API adapter can implement it without changing callers.
 */
export interface RespondentRepository {
  save(respondent: Respondent): Promise<void>;
  load(): Promise<Respondent | null>;
  clear(): Promise<void>;
}
