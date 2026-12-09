"use client";

import { InMemoryRespondentRepository } from "./infrastructure/in-memory-respondent.repository";
import { SessionStorageRespondentRepository } from "./infrastructure/session-storage-respondent.repository";
import type { RespondentRepository } from "./ports/respondent-repository";

let repository: RespondentRepository | null = null;

function storageAvailable(): boolean {
  try {
    const probe = "__juicebox_probe__";
    window.sessionStorage.setItem(probe, probe);
    window.sessionStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/**
 * Composition root for the respondent feature (browser side).
 * When a backend exists, return an HTTP adapter here instead; screens and use cases stay the same.
 */
export function getRespondentRepository(): RespondentRepository {
  repository ??= storageAvailable()
    ? new SessionStorageRespondentRepository(window.sessionStorage)
    : new InMemoryRespondentRepository();
  return repository;
}
