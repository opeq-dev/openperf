import { describe, expect, it, vi } from "bun:test";

import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import { parseStackTrace } from "@openperf/stacktrace";

import { createFingerprint, type NormalizedError } from "../../../otlp";
import { buildTestErrorEvent } from "../../../testing";
import { buildTestSourceMap } from "../../libs/testing";
import { SourceMapResolver } from "./source-map-resolver";
import { symbolicateErrors } from "./symbolicate-errors";
import type { SourceMapRow } from "./types";

const MINIFIED_STACK = [
  "TypeError: Cannot read properties of undefined",
  "    at a (https://app.test/assets/app.js:1:101)",
  "    at b (https://app.test/assets/app.js:1:201)",
  "    at https://cdn.test/vendor.js:1:5",
].join("\n");

const buildSourceMap = (calledName: string) =>
  buildTestSourceMap([
    {
      generated: { line: 1, column: 20 },
      original: { line: 10, column: 13 },
      source: "webpack://app/./src/cart.ts",
      name: "addItem",
    },
    {
      generated: { line: 1, column: 100 },
      original: { line: 12, column: 4 },
      source: "webpack://app/./src/cart.ts",
      name: "total",
    },
    {
      generated: { line: 1, column: 200 },
      original: { line: 30, column: 2 },
      source: "webpack://app/./src/checkout.ts",
      name: calledName,
    },
  ]);

const sourceMap = buildSourceMap("addItem");

const buildError = (overrides: Partial<NormalizedError> = {}) =>
  buildTestErrorEvent({ stack: MINIFIED_STACK, ...overrides });

interface CreateResolverParams {
  hasMaps?: boolean;
  readSourceMap?: () => Promise<string>;
}

const createResolver = (params: CreateResolverParams = {}) => {
  const findSourceMaps = vi.fn<() => Promise<SourceMapRow[]>>(() =>
    Promise.resolve([{ file: "~/assets/app.js", storageKey: "key" }]),
  );

  const resolver = new SourceMapResolver({
    hasSourceMaps: () => Promise.resolve(params.hasMaps ?? true),
    findSourceMaps,
    readSourceMap: params.readSourceMap ?? (() => Promise.resolve(sourceMap)),
    maxBytes: 1_000_000,
  });

  return { resolver, findSourceMaps };
};

describe("symbolicateErrors", () => {
  it("should map minified frames to their source and group the error by the original stack", async () => {
    const [error] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError()],
      resolver: createResolver().resolver,
      timeoutMs: 1000,
    });
    const stack = [
      "TypeError: Cannot read properties of undefined",
      "    at addItem (src/cart.ts:12:5)",
      "    at b (src/checkout.ts:30:3)",
      "    at https://cdn.test/vendor.js:1:5",
    ].join("\n");
    expect(error).toMatchObject({
      stack,
      rawStack: MINIFIED_STACK,
      culprit: "addItem (src/cart.ts)",
      fingerprint: createFingerprint({
        type: "TypeError",
        message: "Cannot read properties of undefined",
        stack,
        frames: parseStackTrace(stack).frames,
      }),
    });
  });

  it("should keep the fingerprint the producer set explicitly", async () => {
    const [error] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError({ attributes: { [OPENPERF_ATTR.errorFingerprint]: "checkout" } })],
      resolver: createResolver().resolver,
      timeoutMs: 1000,
    });
    expect(error?.fingerprint).toBe("minified");
    expect(error?.stack).toContain("addItem (src/cart.ts:12:5)");
  });

  it.each([
    { label: "without a release version", hasMaps: true, error: { resourceAttributes: {} } },
    { label: "of a project that never uploaded a map", hasMaps: false, error: {} },
    {
      label: "with a server stack",
      hasMaps: true,
      error: { stack: "Error: boom\n    at load (/srv/app/src/main.ts:3:1)" },
    },
    {
      label: "from a server that runs ES modules",
      hasMaps: true,
      error: {
        platform: "server" as const,
        stack: "Error: boom\n    at load (file:///srv/app/dist/main.js:3:1)",
      },
    },
  ])("should leave errors $label untouched without a lookup", async ({ hasMaps, error }) => {
    const { resolver, findSourceMaps } = createResolver({ hasMaps });
    const original = buildError(error);
    await expect(
      symbolicateErrors({ projectId: "p1", errors: [original], resolver, timeoutMs: 1000 }),
    ).resolves.toEqual([original]);
    expect(findSourceMaps).not.toHaveBeenCalled();
  });

  it("should keep a frame the source map has no position for and pass through an error without a release", async () => {
    const unmapped = buildError({
      stack: "TypeError: boom\n    at a (https://app.test/assets/app.js:1:5)",
    });
    const unreleased = buildError({ resourceAttributes: {} });
    const [first, second] = await symbolicateErrors({
      projectId: "p1",
      errors: [unmapped, unreleased],
      resolver: createResolver().resolver,
      timeoutMs: 1000,
    });
    expect(first?.stack).toBe(unmapped.stack);
    expect(second).toBe(unreleased);
  });

  it("should keep the minified stack and mark the error when source maps take longer than the budget", async () => {
    const download = Promise.withResolvers<string>();
    const { resolver } = createResolver({ readSourceMap: () => download.promise });
    const error = buildError();
    const [result] = await symbolicateErrors({
      projectId: "p1",
      errors: [error],
      resolver,
      timeoutMs: 1,
    });
    download.resolve(sourceMap);
    expect(result).toEqual({
      ...error,
      attributes: { [OPENPERF_ATTR.symbolicationError]: "timeout" },
    });
  });

  it("should keep the minified stack and mark the error when its source map is too large to decode", async () => {
    const { resolver } = createResolver({
      readSourceMap: () => {
        return Promise.resolve(
          JSON.stringify({ version: 3, sources: [], names: [], mappings: ";".repeat(10_000) }),
        );
      },
    });
    const error = buildError();
    const [result] = await symbolicateErrors({
      projectId: "p1",
      errors: [error],
      resolver,
      timeoutMs: 1000,
    });
    expect(result).toEqual({
      ...error,
      attributes: { [OPENPERF_ATTR.symbolicationError]: "source_map_too_large" },
    });
  });

  it("should symbolicate later errors with a map that finished loading after the budget", async () => {
    const download = Promise.withResolvers<string>();
    const { resolver } = createResolver({ readSourceMap: () => download.promise });
    await symbolicateErrors({ projectId: "p1", errors: [buildError()], resolver, timeoutMs: 1 });
    download.resolve(sourceMap);
    await Bun.sleep(0);
    const [later] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError()],
      resolver,
      timeoutMs: 1000,
    });
    expect(later?.stack).toContain("addItem (src/cart.ts:12:5)");
  });

  it("should map the frames of a cause and keep grouping by the error above it", async () => {
    const cause = [
      "Caused by: TypeError: bad total",
      "    at a (https://app.test/assets/app.js:1:101)",
      "    at b (https://app.test/assets/app.js:1:201)",
    ].join("\n");
    const [error] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError({ stack: `${MINIFIED_STACK}\n${cause}` })],
      resolver: createResolver().resolver,
      timeoutMs: 1000,
    });
    const [plain] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError()],
      resolver: createResolver().resolver,
      timeoutMs: 1000,
    });

    expect(error?.stack?.split("\n").slice(-3)).toEqual([
      "Caused by: TypeError: bad total",
      "    at addItem (src/cart.ts:12:5)",
      "    at b (src/checkout.ts:30:3)",
    ]);
    expect(error?.fingerprint).toBe(plain?.fingerprint);
  });

  it("should keep the minified name of a frame whose source never maps what its caller calls", async () => {
    const [error] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError()],
      resolver: createResolver({
        readSourceMap: () => Promise.resolve(buildSourceMap("callback")),
      }).resolver,
      timeoutMs: 1000,
    });

    expect(error?.stack?.split("\n")[1]).toBe("    at a (src/cart.ts:12:5)");
  });

  it("should name a frame after what its caller calls when the map lists that name twice", async () => {
    const repeated = buildTestSourceMap([
      {
        generated: { line: 1, column: 20 },
        original: { line: 3, column: 0 },
        source: "webpack://app/./src/other.ts",
        name: "addItem",
      },
      {
        generated: { line: 1, column: 60 },
        original: { line: 10, column: 13 },
        source: "webpack://app/./src/cart.ts",
        name: "addItemAgain",
      },
      {
        generated: { line: 1, column: 100 },
        original: { line: 12, column: 4 },
        source: "webpack://app/./src/cart.ts",
        name: "total",
      },
      {
        generated: { line: 1, column: 200 },
        original: { line: 30, column: 2 },
        source: "webpack://app/./src/checkout.ts",
        name: "addItem",
      },
    ]).replace('"addItemAgain"', '"addItem"');

    const [error] = await symbolicateErrors({
      projectId: "p1",
      errors: [buildError()],
      resolver: createResolver({ readSourceMap: () => Promise.resolve(repeated) }).resolver,
      timeoutMs: 1000,
    });

    expect(error?.stack?.split("\n")[1]).toBe("    at addItem (src/cart.ts:12:5)");
  });
});
