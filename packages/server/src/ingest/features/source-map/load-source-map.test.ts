import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { buildTestSourceMap } from "../../libs/testing";
import { loadSourceMap } from "./load-source-map";

const MAX_BYTES = 10_000_000;

const buildSourceMap = (mappings: number) =>
  buildTestSourceMap(
    Array.from({ length: mappings }, (_, index) => ({
      generated: { line: 1, column: index * 10 },
      original: { line: index + 1, column: 0 },
      source: "src/cart.ts",
      name: "addItem",
    })),
  );

describe("loadSourceMap", () => {
  it("should size a map by the mappings it keeps, not by the sources it embeds", () => {
    const document = z.record(z.string(), z.unknown()).parse(JSON.parse(buildSourceMap(10)));
    const embedded = JSON.stringify({ ...document, sourcesContent: ["a".repeat(1_000_000)] });

    expect(loadSourceMap(embedded, MAX_BYTES).size).toBe(
      loadSourceMap(buildSourceMap(10), MAX_BYTES).size,
    );
  });

  it.each([
    { name: "empty lines", mappings: ";".repeat(1000) },
    {
      name: "segments on one line",
      mappings: Array.from({ length: 1000 }, () => "AAAA").join(","),
    },
  ])("should refuse to decode a map whose $name would outgrow the limit", ({ mappings }) => {
    expect(() =>
      loadSourceMap(JSON.stringify({ version: 3, sources: [], names: [], mappings }), 50_000),
    ).toThrow("Source map decodes to about");
  });

  it("should decode the sections of an indexed map against the same limit", () => {
    const map: unknown = JSON.parse(buildSourceMap(1000));
    const section = { offset: { line: 0, column: 0 }, map };

    expect(() =>
      loadSourceMap(JSON.stringify({ version: 3, sections: [section, section] }), 100_000),
    ).toThrow("Source map decodes to about");
  });

  it("should size a map with more mappings larger", () => {
    expect(loadSourceMap(buildSourceMap(1000), MAX_BYTES).size).toBeGreaterThan(
      100 * loadSourceMap(buildSourceMap(1), MAX_BYTES).size,
    );
  });
});
