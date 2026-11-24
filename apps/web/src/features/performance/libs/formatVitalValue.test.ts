import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatVitalValue } from "./formatVitalValue";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatVitalValue", () => {
  it.each([
    { name: "cls", value: 0.123, expected: "0.12" },
    { name: "lcp", value: 412, expected: "412 ms" },
  ] as const)("should show $name as $expected", ({ expected, ...params }) => {
    expect(formatVitalValue({ i18n, ...params })).toBe(expected);
  });
});
