import { describe, expect, it, vi } from "bun:test";

import { createCache } from "../../../cache";
import type { QueryParameters } from "../../clickhouse-connection";
import type { ReadRows } from "../../types";
import { ReadCache } from "./read-cache";

const createFakeCache = () => {
  const cache = createCache({ namespace: "test" });
  return { cache, remember: vi.spyOn(cache, "remember") };
};

const createFakeClickhouse = () => {
  const reads: { parameters: QueryParameters | undefined; sql: string }[] = [];

  const clickhouse: { read: ReadRows } = {
    read: (sql: string, parameters?: QueryParameters) => {
      reads.push({ sql, parameters });
      return Promise.resolve([{ n: reads.length }]);
    },
  };

  return { clickhouse, reads };
};

const now = () => new Date("2026-09-13T12:00:00.000Z");
const closed = { from: "2026-09-13T10:00:00.000Z", to: "2026-09-13T11:00:00.000Z" };
const sql = "SELECT count() FROM logs WHERE timestamp BETWEEN {from:String} AND {to:String}";
const projectIds = ["web"];

describe("ReadCache", () => {
  it("should read once and serve the cache after on a repeated read", async () => {
    const { cache: values, remember } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow(closed);
    const first = await cache.read({ sql, projectIds, window });
    const second = await cache.read({ sql, projectIds, window });
    expect(first).toEqual([{ n: 1 }]);
    expect(second).toEqual([{ n: 1 }]);
    expect(reads).toHaveLength(1);
    expect(remember).toHaveBeenCalledWith(expect.objectContaining({ ttlMs: 600_000 }));
  });

  it("should cache a read that covers no projects or tags without reading versions", async () => {
    const { cache: values } = createFakeCache();
    const readVersions = vi.spyOn(values, "readVersions");
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow(closed);
    await cache.read({ sql, projectIds: [], window });
    await cache.read({ sql, projectIds: [], window });
    expect(reads).toHaveLength(1);
    expect(readVersions).not.toHaveBeenCalled();
  });

  it("should read clickhouse directly while tag versions cannot be read", async () => {
    const { cache: values } = createFakeCache();
    vi.spyOn(values, "readVersions").mockResolvedValue(undefined);
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow(closed);
    await cache.read({ sql, projectIds, window });
    await cache.read({ sql, projectIds, window });
    expect(reads).toHaveLength(2);
  });

  it("should bind the query to the effective window's bounds", async () => {
    const { cache: values } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow({
      from: "2026-09-13T11:15:47.120Z",
      to: "2026-09-13T11:59:58.900Z",
    });
    await cache.read({
      sql,
      parameters: { from: "ignored", to: "ignored", limit: 5 },
      projectIds,
      window,
    });
    expect(reads[0]?.parameters).toEqual({
      from: "2026-09-13T11:15:30.000Z",
      to: "2026-09-13T11:59:30.000Z",
      limit: 5,
    });
  });

  it("should read again when the same query runs over another window", async () => {
    const { cache: values } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    await cache.read({ sql, projectIds, window: cache.resolveWindow(closed) });
    await cache.read({
      sql,
      projectIds,
      window: cache.resolveWindow({
        from: "2026-09-13T09:00:00.000Z",
        to: "2026-09-13T10:00:00.000Z",
      }),
    });
    expect(reads).toHaveLength(2);
  });

  it("should bind a reader to the window it was made for", async () => {
    const { cache: values } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const read = cache.createReader({ projectIds, window: cache.resolveWindow(closed) });
    await read(sql, { limit: 10 });
    expect(reads[0]?.parameters).toEqual({ limit: 10, from: closed.from, to: closed.to });
  });

  it("should read again after a tag the query depends on is invalidated", async () => {
    const { cache: values } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow(closed);
    await cache.read({ sql, projectIds, tags: ["errors:web"], window });
    await cache.read({ sql, projectIds, tags: ["errors:web"], window });
    await cache.invalidate(["errors:web"]);
    const fresh = await cache.read({ sql, projectIds, tags: ["errors:web"], window });
    expect(fresh).toEqual([{ n: 2 }]);
    expect(reads).toHaveLength(2);
  });

  it("should keep serving the cache after an unrelated tag is invalidated", async () => {
    const { cache: values } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow(closed);
    await cache.read({ sql, projectIds, tags: ["errors:web"], window });
    await cache.invalidate(["errors:api"]);
    await cache.read({ sql, projectIds, tags: ["errors:web"], window });
    expect(reads).toHaveLength(1);
  });

  it("should read again after a project the query covers is invalidated", async () => {
    const { cache: values } = createFakeCache();
    const { clickhouse, reads } = createFakeClickhouse();
    const cache = new ReadCache({ cache: values, clickhouse, now });
    const window = cache.resolveWindow(closed);
    await cache.read({ sql, projectIds: ["web", "api"], window });
    await cache.invalidateProjects(["shop"]);
    await cache.read({ sql, projectIds: ["web", "api"], window });
    await cache.invalidateProjects(["api"]);
    const fresh = await cache.read({ sql, projectIds: ["web", "api"], window });
    expect(fresh).toEqual([{ n: 2 }]);
    expect(reads).toHaveLength(2);
  });
});
