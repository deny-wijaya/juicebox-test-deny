import { describe, expect, it } from "vitest";
import { InMemoryRespondentRepository } from "../infrastructure/in-memory-respondent.repository";
import type { RespondentRepository } from "../ports/respondent-repository";
import { getRespondent, resetRespondent, submitRespondent } from "./respondent-use-cases";

describe("submitRespondent", () => {
  it("saves the cleaned respondent", async () => {
    const repository = new InMemoryRespondentRepository();

    const result = await submitRespondent(repository, { firstName: " Deny ", email: "DENY@juicebox.com.au" });

    expect(result).toEqual({ ok: true, value: { firstName: "Deny", email: "deny@juicebox.com.au" } });
    expect(await getRespondent(repository)).toEqual({ firstName: "Deny", email: "deny@juicebox.com.au" });
  });

  it("does not save when validation fails", async () => {
    const repository = new InMemoryRespondentRepository();

    const result = await submitRespondent(repository, { firstName: "Deny", email: "not-an-email" });

    expect(result).toEqual({ ok: false, error: { kind: "validation", errors: { email: "invalid_format" } } });
    expect(await getRespondent(repository)).toBeNull();
  });

  it("reports a storage failure as a value instead of throwing", async () => {
    const brokenRepository: RespondentRepository = {
      save: async () => {
        throw new Error("Quota exceeded");
      },
      load: async () => null,
      clear: async () => undefined,
    };

    const result = await submitRespondent(brokenRepository, {
      firstName: "Deny",
      email: "deny@juicebox.com.au",
    });

    expect(result).toEqual({ ok: false, error: { kind: "storage", message: "Quota exceeded" } });
  });
});

describe("resetRespondent", () => {
  it("clears stored answers", async () => {
    const repository = new InMemoryRespondentRepository();
    await submitRespondent(repository, { firstName: "Deny", email: "deny@juicebox.com.au" });

    await resetRespondent(repository);

    expect(await getRespondent(repository)).toBeNull();
  });
});
