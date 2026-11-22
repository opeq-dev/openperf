import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { formatDuration } from "./formatDuration";

const en = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatDuration", () => {
  it.each([
    { value: 90_000, expected: "1.5 min" },
    { value: 2500, expected: "2.50 sec" },
    { value: 320.4, expected: "320 ms" },
    { value: 0.123, expected: "0.12 ms" },
    { value: 0, expected: "0 ms" },
  ])("should format $value ms as $expected", ({ value, expected }) => {
    expect(formatDuration(value, en)).toBe(expected);
  });
});
