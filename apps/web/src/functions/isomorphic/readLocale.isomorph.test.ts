import { describe, expect, it } from "bun:test";

import { runInRequest } from "@/testing";

import { readLocale } from "./readLocale.isomorph";

describe("readLocale", () => {
  it.each<{ expected: string; headers: Record<string, string>; name: string }>([
    {
      name: "prefer the locale cookie over the browser languages",
      headers: { cookie: "locale=ru", "accept-language": "en" },
      expected: "ru",
    },
    {
      name: "fall back to the first supported browser language",
      headers: { "accept-language": "de-DE,ru;q=0.8,en;q=0.5" },
      expected: "ru",
    },
    { name: "use the default locale without any hint", headers: {}, expected: "en" },
  ])("should $name", async ({ headers, expected }) => {
    await expect(runInRequest({ headers, callback: () => readLocale() })).resolves.toBe(expected);
  });
});
