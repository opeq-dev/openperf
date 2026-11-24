import { describe, expect, it, vi } from "bun:test";

import { originalPositionFor } from "@jridgewell/trace-mapping";

import { buildTestSourceMap } from "../../libs/testing";
import { SourceMapResolver } from "./source-map-resolver";
import type { FindSourceMapsParams, SourceMapRow } from "./types";

const sourceMap = buildTestSourceMap([
  {
    generated: { line: 1, column: 0 },
    original: { line: 1, column: 0 },
    source: "src/a.ts",
    name: "a",
  },
]);

const row = (file: string): SourceMapRow => ({ file, storageKey: `key/${file}` });

interface CreateResolverParams {
  maxBytes?: number;
  now?: () => number;
  rows?: SourceMapRow[];
}

const createResolver = (params: CreateResolverParams = {}) => {
  const findSourceMaps = vi.fn<(params: FindSourceMapsParams) => Promise<SourceMapRow[]>>(
    (lookup) =>
      Promise.resolve((params.rows ?? []).filter((item) => lookup.files.includes(item.file))),
  );

  const readSourceMap = vi.fn<(storageKey: string) => Promise<string>>(() =>
    Promise.resolve(sourceMap),
  );

  const hasSourceMaps = vi.fn<(projectId: string) => Promise<boolean>>(() => Promise.resolve(true));

  const resolver = new SourceMapResolver({
    hasSourceMaps,
    findSourceMaps,
    readSourceMap,
    maxBytes: params.maxBytes ?? 10_000,
    ...(params.now ? { now: params.now } : {}),
  });

  return { resolver, findSourceMaps, readSourceMap, hasSourceMaps };
};

const resolveAll = (resolver: SourceMapResolver, files: string[]) =>
  resolver.resolve({ projectId: "p1", version: "1.0.0", files });

const resolve = async (resolver: SourceMapResolver, files: string[]) =>
  (await resolveAll(resolver, files)).maps;

describe("SourceMapResolver", () => {
  it("should download a source map once for requests that need it at the same time", async () => {
    const { resolver, findSourceMaps, readSourceMap } = createResolver({ rows: [row("~/app.js")] });
    const [first, second] = await Promise.all([
      resolve(resolver, ["~/app.js"]),
      resolve(resolver, ["~/app.js"]),
    ]);
    expect(first.get("~/app.js")).toBeDefined();
    expect(second.get("~/app.js")).toBe(first.get("~/app.js"));
    expect(findSourceMaps).toHaveBeenCalledTimes(1);
    expect(readSourceMap).toHaveBeenCalledTimes(1);
    expect(readSourceMap).toHaveBeenCalledWith("key/~/app.js");
  });

  it("should look up every missing file of a version in one query", async () => {
    const { resolver, findSourceMaps } = createResolver({
      rows: [row("~/app.js"), row("~/vendor.js")],
    });
    const maps = await resolve(resolver, ["~/app.js", "~/vendor.js", "~/app.js"]);
    expect([...maps.keys()]).toEqual(["~/app.js", "~/vendor.js"]);
    expect(findSourceMaps).toHaveBeenCalledTimes(1);
    expect(findSourceMaps).toHaveBeenCalledWith({
      projectId: "p1",
      version: "1.0.0",
      files: ["~/app.js", "~/vendor.js"],
    });
  });

  it("should not look up a missing source map again for a minute", async () => {
    let now = 1;
    const { resolver, findSourceMaps } = createResolver({ now: () => now });
    await resolve(resolver, ["~/app.js"]);
    await resolve(resolver, ["~/app.js"]);
    now = 60_002;
    await resolve(resolver, ["~/app.js"]);
    expect(findSourceMaps).toHaveBeenCalledTimes(2);
  });

  it("should drop the least recently used maps once their decoded size is over the limit", async () => {
    const { resolver, readSourceMap } = createResolver({
      rows: [row("~/app.js"), row("~/vendor.js")],
      maxBytes: 1000,
    });
    await resolve(resolver, ["~/app.js"]);
    await resolve(resolver, ["~/vendor.js"]);
    await resolve(resolver, ["~/app.js"]);
    expect(readSourceMap.mock.calls.map(([key]) => key)).toEqual([
      "key/~/app.js",
      "key/~/vendor.js",
      "key/~/app.js",
    ]);
  });

  it("should read a map that decodes but does not fit the cache again for every request", async () => {
    const { resolver, readSourceMap } = createResolver({ rows: [row("~/app.js")], maxBytes: 300 });
    const first = await resolve(resolver, ["~/app.js"]);
    const second = await resolve(resolver, ["~/app.js"]);
    expect([first.size, second.size]).toEqual([1, 1]);
    expect(readSourceMap).toHaveBeenCalledTimes(2);
  });

  it("should name a map too large to decode and download it once while its stored revision stays", async () => {
    let now = 1;
    const { resolver, findSourceMaps, readSourceMap } = createResolver({
      rows: [row("~/app.js")],
      maxBytes: 100,
      now: () => now,
    });
    const first = await resolveAll(resolver, ["~/app.js"]);
    now = 60_002;
    const second = await resolveAll(resolver, ["~/app.js"]);
    expect([first.maps.size, second.maps.size]).toEqual([0, 0]);
    expect([...second.oversized]).toEqual(["~/app.js"]);
    expect(findSourceMaps).toHaveBeenCalledTimes(2);
    expect(readSourceMap).toHaveBeenCalledTimes(1);
  });

  it("should download a file that is not a source map once while its stored revision stays", async () => {
    const { resolver, readSourceMap } = createResolver({ rows: [row("~/app.js")] });
    readSourceMap.mockResolvedValue("not a map");
    const first = await resolveAll(resolver, ["~/app.js"]);
    const second = await resolveAll(resolver, ["~/app.js"]);
    expect([first.maps.size, second.maps.size, second.oversized.size]).toEqual([0, 0, 0]);
    expect(readSourceMap).toHaveBeenCalledTimes(1);
  });

  it("should try a source map again after the storage failed to read it", async () => {
    const { resolver, readSourceMap } = createResolver({ rows: [row("~/app.js")] });
    readSourceMap.mockRejectedValueOnce(new Error("storage is down"));
    const failed = await resolve(resolver, ["~/app.js"]);
    const recovered = await resolve(resolver, ["~/app.js"]);
    expect(failed.size).toBe(0);
    expect(recovered.size).toBe(1);
  });

  it("should ask once a minute whether a project has source maps", async () => {
    let now = 1;
    const { resolver, hasSourceMaps } = createResolver({ now: () => now });
    await resolver.hasSourceMaps("p1");
    await resolver.hasSourceMaps("p1");
    now = 60_002;
    await resolver.hasSourceMaps("p1");
    expect(hasSourceMaps).toHaveBeenCalledTimes(2);
  });

  it("should resolve no maps and look them up again when the lookup failed", async () => {
    const { resolver, findSourceMaps } = createResolver({ rows: [row("~/app.js")] });
    findSourceMaps.mockRejectedValueOnce(new Error("postgres is down"));
    const failed = await resolve(resolver, ["~/app.js"]);
    const recovered = await resolve(resolver, ["~/app.js"]);
    expect(failed.size).toBe(0);
    expect(recovered.size).toBe(1);
  });

  it("should answer that a project has no source maps and ask again when the check failed", async () => {
    const { resolver, hasSourceMaps } = createResolver();
    hasSourceMaps.mockRejectedValueOnce(new Error("postgres is down"));
    expect(await resolver.hasSourceMaps("p1")).toBe(false);
    expect(await resolver.hasSourceMaps("p1")).toBe(true);
    expect(hasSourceMaps).toHaveBeenCalledTimes(2);
  });

  it("should reuse a downloaded map when its stored revision has not changed after a minute", async () => {
    let now = 1;
    const { resolver, findSourceMaps, readSourceMap } = createResolver({
      rows: [row("~/app.js")],
      now: () => now,
    });
    const first = await resolve(resolver, ["~/app.js"]);
    now = 60_002;
    const [second, third] = await Promise.all([
      resolve(resolver, ["~/app.js"]),
      resolve(resolver, ["~/app.js"]),
    ]);
    expect(second.get("~/app.js")).toBe(first.get("~/app.js"));
    expect(third.get("~/app.js")).toBe(first.get("~/app.js"));
    expect(findSourceMaps).toHaveBeenCalledTimes(2);
    expect(readSourceMap).toHaveBeenCalledTimes(1);
  });

  it("should use the replacement map when its stored revision changes", async () => {
    let now = 1;
    const { resolver, findSourceMaps, readSourceMap } = createResolver({
      rows: [row("~/app.js")],
      now: () => now,
    });
    await resolve(resolver, ["~/app.js"]);
    findSourceMaps.mockResolvedValue([{ ...row("~/app.js"), storageKey: "replacement" }]);
    readSourceMap.mockResolvedValue(
      buildTestSourceMap([
        {
          generated: { line: 1, column: 0 },
          original: { line: 42, column: 0 },
          source: "src/b.ts",
          name: "b",
        },
      ]),
    );
    now = 60_002;
    const maps = await resolve(resolver, ["~/app.js"]);
    const map = maps.get("~/app.js")?.map;
    expect(map).toBeDefined();
    expect(map && originalPositionFor(map, { line: 1, column: 0 })).toMatchObject({
      source: "src/b.ts",
      line: 42,
      name: "b",
    });
    expect(readSourceMap).toHaveBeenLastCalledWith("replacement");
  });

  it("should stop returning a cached map when it was deleted from storage", async () => {
    let now = 1;
    const { resolver, findSourceMaps, readSourceMap } = createResolver({
      rows: [row("~/app.js")],
      now: () => now,
    });
    await resolve(resolver, ["~/app.js"]);
    findSourceMaps.mockResolvedValue([]);
    now = 60_002;
    expect((await resolve(resolver, ["~/app.js"])).size).toBe(0);
    expect((await resolve(resolver, ["~/app.js"])).size).toBe(0);
    expect(findSourceMaps).toHaveBeenCalledTimes(2);
    expect(readSourceMap).toHaveBeenCalledTimes(1);
  });
});
