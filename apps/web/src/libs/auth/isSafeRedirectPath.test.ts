import { describe, expect, it } from "vite-plus/test";

import { isSafeRedirectPath } from "./isSafeRedirectPath";

describe("isSafeRedirectPath", () => {
  it("should accept a path on the same origin", () => {
    expect(
      ["/", "/acme/logs?x=1", "/invite/abc#top"].map((path) => isSafeRedirectPath(path)),
    ).toEqual([true, true, true]);
  });

  it("should reject a path that a browser resolves to another origin", () => {
    expect(
      [
        "//evil.com",
        "/\\evil.com",
        "/\t/evil.com",
        "/\n/evil.com",
        " //evil.com",
        "https://evil.com",
        "https://openperf.invalid@evil.com",
        "javascript:alert(1)",
        "//[",
      ].map((path) => isSafeRedirectPath(path)),
    ).toEqual([false, false, false, false, false, false, false, false, false]);
  });
});
