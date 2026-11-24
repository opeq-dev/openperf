import { describe, expect, it } from "bun:test";

import { getLocaleName } from "./getLocaleName";

describe("getLocaleName", () => {
  it.each([
    { locale: "en", expected: "English" },
    { locale: "ru", expected: "Русский" },
  ])("should name $locale in its own language with a capital letter", ({ locale, expected }) => {
    expect(getLocaleName(locale)).toBe(expected);
  });
});
