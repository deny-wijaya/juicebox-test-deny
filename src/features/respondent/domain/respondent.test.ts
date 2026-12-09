import { describe, expect, it } from "vitest";
import { createRespondent, validateField } from "./respondent";

describe("validateField: firstName", () => {
  it.each([
    ["", "required"],
    ["   ", "required"],
    ["a".repeat(51), "too_long"],
    ["J0hn", "invalid_characters"],
    ["-Anna", "invalid_characters"],
  ])("rejects %j with %s", (value, expected) => {
    expect(validateField("firstName", value)).toBe(expected);
  });

  it.each(["Deny", "Mary-Jane", "O'Neil", "José", "Ana Maria"])("accepts %j", (value) => {
    expect(validateField("firstName", value)).toBeNull();
  });
});

describe("validateField: email", () => {
  it.each([
    ["", "required"],
    ["deny", "invalid_format"],
    ["deny@juicebox", "invalid_format"],
    ["deny @juicebox.com.au", "invalid_format"],
    [`${"a".repeat(250)}@x.io`, "too_long"],
  ])("rejects %j with %s", (value, expected) => {
    expect(validateField("email", value)).toBe(expected);
  });

  it.each(["deny@juicebox.com.au", "  Deny.W@Example.COM "])("accepts %j", (value) => {
    expect(validateField("email", value)).toBeNull();
  });
});

describe("createRespondent", () => {
  it("returns a normalised respondent when every field is valid", () => {
    const result = createRespondent({ firstName: "  Deny   Wijaya ", email: " Deny@Juicebox.COM.au " });
    expect(result).toEqual({
      ok: true,
      respondent: { firstName: "Deny Wijaya", email: "deny@juicebox.com.au" },
    });
  });

  it("returns every field error at once", () => {
    const result = createRespondent({ firstName: "", email: "nope" });
    expect(result).toEqual({ ok: false, errors: { firstName: "required", email: "invalid_format" } });
  });
});
