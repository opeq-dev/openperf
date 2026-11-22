import { describe, expect, it } from "vite-plus/test";

import { parseAcceptLanguage } from "./parseAcceptLanguage";

describe("parseAcceptLanguage", () => {
  it("should return no tags when the header is missing", () => {
    expect(parseAcceptLanguage(undefined)).toEqual([]);
  });

  it("should keep the header order when no quality values are given", () => {
    expect(parseAcceptLanguage("de-DE, en")).toEqual(["de-DE", "en"]);
  });

  it("should order tags by quality when quality values are given", () => {
    expect(parseAcceptLanguage("en;q=0.5, de;q=0.9, fr;q=0.7")).toEqual(["de", "fr", "en"]);
  });

  it("should skip wildcards and tags that are refused with a zero quality", () => {
    expect(parseAcceptLanguage("*, fr;q=0, en")).toEqual(["en"]);
  });
});
