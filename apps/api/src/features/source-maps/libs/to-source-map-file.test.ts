import { describe, expect, it } from "vite-plus/test";

import { toSourceMapFile } from "./to-source-map-file";

describe("toSourceMapFile", () => {
  it("should name the script a source map belongs to under the url prefix", () => {
    expect(toSourceMapFile({ urlPrefix: "~/", filename: "./assets/app.js.map" })).toBe(
      "~/assets/app.js",
    );
  });

  it("should join a prefix that does not end with a slash", () => {
    expect(toSourceMapFile({ urlPrefix: "https://cdn.test/static", filename: "/app.js.map" })).toBe(
      "https://cdn.test/static/app.js",
    );
  });

  it.each(["app.js", ".map", "../secrets/app.js.map"])("should refuse the file %s", (filename) => {
    expect(toSourceMapFile({ urlPrefix: "~/", filename })).toBeNull();
  });
});
