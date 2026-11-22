import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { formatPercent } from "./formatPercent";

const en = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatPercent", () => {
  it.each([
    { name: "show one decimal for a regular share", ratio: 0.0125, expected: "1.3%" },
    { name: "show a plain zero for zero", ratio: 0, expected: "0%" },
    { name: "floor a tiny ratio that would round to zero", ratio: 0.0004, expected: "<0.1%" },
  ])("should $name", ({ ratio, expected }) => {
    expect(formatPercent(ratio, en)).toBe(expected);
  });
});
