import { expect, test } from "vite-plus/test";

import { buildTestErrorEvent } from "../../../testing";
import { buildTestSourceMap } from "../../libs/testing";
import { SourceMapResolver } from "./source-map-resolver";
import { symbolicateErrors } from "./symbolicate-errors";

const ERRORS = 50;
const FRAMES_PER_ERROR = 20;
const COLUMN_STEP = 10;

interface BuildSourceMapParams {
  mappings: number;
  names: number;
  sources: number;
}

const buildSourceMap = ({ mappings, names, sources }: BuildSourceMapParams) =>
  buildTestSourceMap(
    Array.from({ length: mappings }, (_, index) => ({
      generated: { line: 1, column: index * COLUMN_STEP },
      original: { line: (index % 400) + 1, column: index % 80 },
      source: `webpack://app/./src/module-${index % sources}.ts`,
      name: `handler${index % names}`,
    })),
  );

const sourceMap = buildSourceMap({ mappings: 20_000, names: 200, sources: 50 });
const largeSourceMap = buildSourceMap({ mappings: 500_000, names: 100_000, sources: 3000 });

const errors = Array.from({ length: ERRORS }, (_, error) =>
  buildTestErrorEvent({
    stack: [
      "TypeError: Cannot read properties of undefined",
      ...Array.from(
        { length: FRAMES_PER_ERROR },
        (__, frame) =>
          `    at f${frame} (https://app.test/assets/app.js:1:${(error * FRAMES_PER_ERROR + frame) * COLUMN_STEP + 1})`,
      ),
    ].join("\n"),
  }),
);

const createResolver = (content = sourceMap) =>
  new SourceMapResolver({
    hasSourceMaps: () => Promise.resolve(true),
    findSourceMaps: () => Promise.resolve([{ file: "~/assets/app.js", storageKey: "key" }]),
    readSourceMap: () => Promise.resolve(content),
    maxBytes: 1_000_000_000,
  });

const warmResolver = createResolver();
const warmLargeResolver = createResolver(largeSourceMap);

test("should symbolicate a batch of 50 browser errors", async ({ bench }) => {
  let symbolicated = 0;

  const symbolicate = async (resolver: SourceMapResolver) => {
    const results = await symbolicateErrors({ projectId: "p1", errors, resolver, timeoutMs: 1000 });
    symbolicated += results.filter((error) => error.rawStack !== null).length;
  };

  await bench.compare(
    bench("cached source map", () => symbolicate(warmResolver)),
    bench("uncached source map", () => symbolicate(createResolver())),
  );

  expect(symbolicated % ERRORS).toBe(0);
  expect(symbolicated).toBeGreaterThan(0);
});

test("should symbolicate a batch of 50 browser errors with a source map of 500,000 mappings", async ({
  bench,
}) => {
  let symbolicated = 0;

  await bench("cached source map", async () => {
    const results = await symbolicateErrors({
      projectId: "p1",
      errors,
      resolver: warmLargeResolver,
      timeoutMs: 1000,
    });

    symbolicated += results.filter((error) => error.rawStack !== null).length;
  }).run();

  expect(symbolicated % ERRORS).toBe(0);
  expect(symbolicated).toBeGreaterThan(0);
});
