import { describe, expect, it } from "vite-plus/test";

import { resolveLocale } from "./resolveLocale";

describe("resolveLocale", () => {
  it.each([
    { candidates: ["de", "fr-CA"], expected: "en" },
    { candidates: [], expected: "en" },
    { candidates: ["en-GB"], expected: "en" },
    { candidates: ["ru-RU", "en"], expected: "ru" },
    { candidates: [undefined, null, "", "EN"], expected: "en" },
  ])("should resolve $candidates to $expected", ({ candidates, expected }) => {
    expect(resolveLocale(candidates)).toBe(expected);
  });
});
