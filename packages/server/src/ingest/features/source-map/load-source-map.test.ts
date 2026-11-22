import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { buildTestSourceMap } from "../../libs/testing";
import { loadSourceMap } from "./load-source-map";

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

    expect(loadSourceMap(embedded).size).toBe(loadSourceMap(buildSourceMap(10)).size);
  });

  it("should size a map with more mappings larger", () => {
    expect(loadSourceMap(buildSourceMap(1000)).size).toBeGreaterThan(
      100 * loadSourceMap(buildSourceMap(1)).size,
    );
  });
});
