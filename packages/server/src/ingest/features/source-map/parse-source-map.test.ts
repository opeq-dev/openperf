import { describe, expect, it } from "bun:test";

import { InvalidSourceMapError } from "./invalid-source-map-error";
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
      ) as Record<string, unknown>,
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

  it.each([
    { name: "text that is not json", raw: "not a map" },
    { name: "json that is not a source map", raw: '{"hello":"world"}' },
    { name: "another source map version", raw: '{"version":2,"sources":[],"mappings":""}' },
    {
      name: "more objects than a source map holds",
      raw: `{"version":3,"sources":[],"mappings":"","x":[${"{},".repeat(1_000_000)}{}]}`,
    },
    {
      name: "more values than a source map holds",
      raw: `{"version":3,"sources":[],"mappings":"","names":[${"0,".repeat(10_000_001)}0]}`,
    },
  ])("should reject $name", ({ raw }) => {
    expect(() => parseSourceMap(raw)).toThrow(InvalidSourceMapError);
  });

  it("should not count brackets and commas inside strings against a source map", () => {
    const sourcesContent = [`const list = [${"{}, ".repeat(2_000_000)}];`];

    expect(
      parseSourceMap(
        JSON.stringify({ version: 3, sources: ["a.ts"], mappings: "AAAA", sourcesContent }),
      ) as Record<string, unknown>,
    ).toEqual({ version: 3, sources: ["a.ts"], mappings: "AAAA" });
  });
});
