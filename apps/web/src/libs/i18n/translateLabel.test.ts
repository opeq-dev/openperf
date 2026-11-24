import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { translateLabel } from "./translateLabel";

const i18n = setupI18n({ locale: "ru", messages: { ru: { status: "Статус" } } });

describe("translateLabel", () => {
  it.each([
    { name: "keep a plain string as is", label: "Release", expected: "Release" },
    {
      name: "translate a message descriptor",
      label: { id: "status", message: "Status" },
      expected: "Статус",
    },
  ])("should $name", ({ label, expected }) => {
    expect(translateLabel(label, i18n)).toBe(expected);
  });
});
