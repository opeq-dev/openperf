import { expect, test } from "vite-plus/test";

import { buildTestSourceMap } from "../../libs/testing";
import { loadSourceMap } from "./load-source-map";

const MAPPINGS = 500_000;
const NAMES = 100_000;

const sourceMap = buildTestSourceMap(
  Array.from({ length: MAPPINGS }, (_, index) => ({
    generated: { line: Math.floor(index / 2000) + 1, column: (index % 2000) * 10 },
    original: { line: (index % 400) + 1, column: index % 80 },
    source: `webpack://app/./src/module-${index % 3000}.ts`,
    name: `handler${index % NAMES}`,
  })),
);

test("should load a source map of 500,000 mappings", async ({ bench }) => {
  let names = 0;

  await bench("loadSourceMap", () => {
    names += loadSourceMap(sourceMap, 268_435_456).index.names.size;
  }).run();

  expect(names % NAMES).toBe(0);
  expect(names).toBeGreaterThan(0);
});
