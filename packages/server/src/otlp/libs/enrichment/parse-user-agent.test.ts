import { describe, expect, it } from "bun:test";

import { parseUserAgent } from "./parse-user-agent";

describe("parseUserAgent", () => {
  it.each([
    {
      userAgent: "Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0",
      family: "Mobile",
    },
    {
      userAgent: "Mozilla/5.0 (Android 14; Tablet; rv:128.0) Gecko/128.0 Firefox/128.0",
      family: "Tablet",
    },
    {
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7390.54 Safari/537.36",
      family: "Desktop",
    },
    { userAgent: "curl/8.7.1", family: null },
  ])("should name the device family $family when the model is unknown", ({ userAgent, family }) => {
    expect(parseUserAgent(userAgent).device).toEqual({ brand: null, family, model: null });
  });

  it("should shorten the browser version to three parts", () => {
    expect(
      parseUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7390.54 Safari/537.36",
      ).browser,
    ).toEqual({ name: "Chrome", version: "141.0.7390" });
  });

  it.each([null, undefined, "   "])("should read nothing from %p", (userAgent) => {
    expect(parseUserAgent(userAgent)).toEqual({
      browser: { name: null, version: null },
      os: { name: null, version: null },
      device: { brand: null, family: null, model: null },
    });
  });
});
