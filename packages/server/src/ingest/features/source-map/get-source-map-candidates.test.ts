import { describe, expect, it } from "bun:test";

import { getSourceMapCandidates } from "./get-source-map-candidates";

describe("getSourceMapCandidates", () => {
  it("should match a script by its full address and by its path under any host", () => {
    expect(getSourceMapCandidates("https://app.test/assets/app.js?v=3#start")).toEqual([
      "https://app.test/assets/app.js",
      "~/assets/app.js",
    ]);
  });

  it("should match percent-encoded scripts by their decoded path", () => {
    expect(getSourceMapCandidates("https://app.test/my%20bundle/app.js")).toEqual([
      "https://app.test/my bundle/app.js",
      "~/my bundle/app.js",
    ]);
  });

  it("should keep a path that is not valid percent-encoding as it is", () => {
    expect(getSourceMapCandidates("https://app.test/100%25/%E0%A4%A.js")).toEqual([
      "https://app.test/100%25/%E0%A4%A.js",
      "~/100%25/%E0%A4%A.js",
    ]);
  });

  it.each([
    ["capacitor://localhost/assets/app.js", "capacitor://localhost/assets/app.js"],
    ["tauri://localhost/assets/app.js", "tauri://localhost/assets/app.js"],
    ["app:///assets/app.js", "app:///assets/app.js"],
    ["file:///srv/www/assets/app.js", "file:///srv/www/assets/app.js"],
  ])("should match a script served from %s by its path too", (file, address) => {
    expect(getSourceMapCandidates(file)).toEqual([address, `~${new URL(file).pathname}`]);
  });

  it.each([
    "/srv/app/main.js",
    "node:internal/process",
    "C:\\app\\main.js",
    "<anonymous>",
    "chrome-extension://abcdef/assets/app.js",
    "moz-extension://abcdef/assets/app.js",
    "safari-web-extension://abcdef/assets/app.js",
    "webkit-masked-url://hidden/",
  ])("should not look for a source map of %s", (file) => {
    expect(getSourceMapCandidates(file)).toEqual([]);
  });
});
