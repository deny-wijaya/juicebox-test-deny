import type { Respondent } from "../domain/respondent";
import type { RespondentRepository } from "../ports/respondent-repository";

const STORAGE_KEY = "juicebox:respondent";

function isRespondent(value: unknown): value is Respondent {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.firstName === "string" && typeof candidate.email === "string";
}

/**
 * Keeps answers in sessionStorage so they survive a page refresh
 * but disappear when the tab closes. Browser only.
 */
export class SessionStorageRespondentRepository implements RespondentRepository {
  constructor(private readonly storage: Pick<Storage, "getItem" | "setItem" | "removeItem">) {}

  async save(respondent: Respondent): Promise<void> {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(respondent));
  }

  async load(): Promise<Respondent | null> {
    const raw = this.storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      return isRespondent(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  async clear(): Promise<void> {
    this.storage.removeItem(STORAGE_KEY);
  }
}
