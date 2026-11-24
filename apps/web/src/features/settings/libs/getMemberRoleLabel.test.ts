import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { getMemberRoleLabel } from "./getMemberRoleLabel";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("getMemberRoleLabel", () => {
  it("should label a known role", () => {
    expect(getMemberRoleLabel("admin", i18n)).toBe("Admin");
  });

  it.each([
    { value: "billing", expected: "billing" },
    { value: null, expected: "" },
    { value: undefined, expected: "" },
  ])("should show the raw value of the unknown role $value", ({ value, expected }) => {
    expect(getMemberRoleLabel(value, i18n)).toBe(expected);
  });
});
