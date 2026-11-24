import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatDuration } from "./formatDuration";
import { formatSigned } from "./formatSigned";

const en = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatSigned", () => {
  it.each([
    { value: 1200, expected: "+1.20 sec" },
    { value: -12, expected: "-12 ms" },
    { value: 0, expected: "0 ms" },
  ])("should format $value as $expected", ({ value, expected }) => {
    expect(formatSigned({ value, format: (item) => formatDuration(item, en), i18n: en })).toBe(
      expected,
    );
  });
});
