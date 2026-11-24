import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatNumber } from "./formatNumber";

describe("formatNumber", () => {
  it.each([
    { value: 999_999, expected: "999,999" },
    { value: 1_000_000, expected: "1M" },
  ])(
    "should switch to compact notation at a million when formatting $value",
    ({ value, expected }) => {
      expect(formatNumber(value, setupI18n({ locale: "en", messages: { en: {} } }))).toBe(expected);
    },
  );
});
