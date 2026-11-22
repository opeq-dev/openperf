import { describe, expect, it } from "vite-plus/test";

import { parseSourceMap } from "./parse-source-map";

describe("parseSourceMap", () => {
  it("should drop source contents and ignore lists from a source map", () => {
    expect(
      parseSourceMap(
        JSON.stringify({
          version: 3,
          sources: ["app.ts"],
          names: [],
          mappings: "AAAA",
          sourcesContent: ["const secret = 1;"],
          ignoreList: [0],
          x_google_ignoreList: [0],
        }),
      ),
    ).toEqual({ version: 3, sources: ["app.ts"], names: [], mappings: "AAAA" });
  });

  it("should drop source contents inside every section of an indexed map", () => {
    expect(
      parseSourceMap(
        JSON.stringify({
          version: 3,
          sections: [
            {
              offset: { line: 0, column: 0 },
              map: { version: 3, sources: ["a.ts"], mappings: "AAAA", sourcesContent: ["a"] },
            },
            {
              offset: { line: 1, column: 0 },
              map: { version: 3, sources: ["b.ts"], mappings: "AAAA", ignoreList: [0] },
            },
          ],
        }),
      ),
    ).toEqual({
      version: 3,
      sections: [
        {
          offset: { line: 0, column: 0 },
          map: { version: 3, sources: ["a.ts"], mappings: "AAAA" },
        },
        {
          offset: { line: 1, column: 0 },
          map: { version: 3, sources: ["b.ts"], mappings: "AAAA" },
        },
      ],
    });
  });

  it("should hand back the raw text when the json is not a source map", () => {
    expect(parseSourceMap('{"hello":"world"}')).toBe('{"hello":"world"}');
  });
});
