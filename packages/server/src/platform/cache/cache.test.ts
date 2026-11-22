import { describe, expect, it, vi } from "vite-plus/test";
import { z } from "zod";

import { Cache } from "./cache";
import { MAX_VALUE_BYTES } from "./constants";
import { createMemoryStore } from "./create-memory-store";
import { encodeEntry } from "./libs/entry";
import type { CacheStore } from "./types";

const schema = z.object({ sha: z.string() }).nullable();

interface SetupParams {
  l1?: { maxBytes: number; ttlMs?: number };
  store?: CacheStore;
}

const setup = ({ store = createMemoryStore(), l1 }: SetupParams = {}) => {
  return { cache: new Cache({ namespace: "test", store, l1 }), store };
};

const loadOf = (value: { sha: string } | null) =>
  vi.fn<() => Promise<{ sha: string } | null>>(() => Promise.resolve(value));

const rememberOf = (cache: Cache, load = loadOf({ sha: "fresh" })) => {
  return cache.remember({ key: "k", schema, ttlMs: 60_000, load });
};

const memory = { maxBytes: 1024 * 1024 };

describe("Cache", () => {
  it("should load a missing value once under concurrent reads", async () => {
    const { cache } = setup();
    const load = loadOf({ sha: "abc" });
    const values = await Promise.all([rememberOf(cache, load), rememberOf(cache, load)]);
    expect(values).toEqual([{ sha: "abc" }, { sha: "abc" }]);
    expect(load).toHaveBeenCalledOnce();
  });

  it("should serve a value stored by another process without loading it", async () => {
    const { cache: writer, store } = setup();
    await rememberOf(writer, loadOf({ sha: "cached" }));
    const load = loadOf({ sha: "fresh" });
    await expect(rememberOf(setup({ store }).cache, load)).resolves.toEqual({ sha: "cached" });
    expect(load).not.toHaveBeenCalled();
  });

  it("should serve a missing value stored by another process", async () => {
    const { cache: writer, store } = setup();
    await rememberOf(writer, loadOf(null));
    const load = loadOf({ sha: "fresh" });
    await expect(rememberOf(setup({ store }).cache, load)).resolves.toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it("should reload a stored value that no longer matches the schema", async () => {
    const { cache, store } = setup();
    const { bytes } = await encodeEntry({
      value: { commit: "old-shape" },
      expiresAt: Date.now() + 60_000,
    });
    await store.set({ key: "test:k", value: bytes, ttlMs: 60_000 });
    await expect(rememberOf(cache)).resolves.toEqual({ sha: "fresh" });
  });

  it("should reload a stored value that cannot be decoded", async () => {
    const { cache, store } = setup();
    await store.set({ key: "test:k", value: new TextEncoder().encode("{}"), ttlMs: 60_000 });
    await expect(rememberOf(cache)).resolves.toEqual({ sha: "fresh" });
  });

  it("should store a missing value for the missing ttl", async () => {
    const { cache, store } = setup();
    const set = vi.spyOn(store, "set");
    await cache.remember({
      key: "k",
      schema,
      ttlMs: 60_000,
      missingTtlMs: 5000,
      load: loadOf(null),
    });
    expect(set).toHaveBeenCalledWith(expect.objectContaining({ key: "test:k", ttlMs: 5000 }));
  });

  it("should load again after a failed load", async () => {
    const { cache } = setup();
    const load = vi
      .fn<() => Promise<{ sha: string } | null>>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce({ sha: "abc" });
    await expect(rememberOf(cache, load)).rejects.toThrow("boom");
    await expect(rememberOf(cache, load)).resolves.toEqual({ sha: "abc" });
  });

  it("should serve a repeated read from memory", async () => {
    const { cache, store } = setup({ l1: memory });
    await rememberOf(cache);
    const get = vi.spyOn(store, "get");
    await expect(rememberOf(cache)).resolves.toEqual({ sha: "fresh" });
    expect(get).not.toHaveBeenCalled();
  });

  it("should read the shared store again once the memory ttl has passed", async () => {
    const { cache, store } = setup({ l1: { ...memory, ttlMs: 20 } });
    await rememberOf(cache);
    await Bun.sleep(30);
    const get = vi.spyOn(store, "get");
    const load = loadOf({ sha: "fresh" });
    await rememberOf(cache, load);
    expect(get).toHaveBeenCalledOnce();
    expect(load).not.toHaveBeenCalled();
  });

  it("should keep a value from the shared store in memory only for its remaining ttl", async () => {
    const { cache, store } = setup({ l1: memory });
    const { bytes } = await encodeEntry({ value: { sha: "cached" }, expiresAt: Date.now() + 20 });
    await store.set({ key: "test:k", value: bytes, ttlMs: 60_000 });
    await rememberOf(cache);
    await Bun.sleep(30);
    const get = vi.spyOn(store, "get");
    await rememberOf(cache);
    expect(get).toHaveBeenCalledOnce();
  });

  it("should evict the oldest value from memory past the byte limit", async () => {
    const { cache, store } = setup({ l1: { maxBytes: 100 } });
    const remember = (key: string) => {
      return cache.remember({
        key,
        schema,
        ttlMs: 60_000,
        load: loadOf({ sha: "x".repeat(30) }),
      });
    };
    await remember("a");
    await remember("b");
    const get = vi.spyOn(store, "get");
    await remember("a");
    expect(get).toHaveBeenCalledOnce();
  });

  it("should cache a value that fits the size limit only once compressed", async () => {
    const { cache, store } = setup();
    const set = vi.spyOn(store, "set");
    await rememberOf(cache, loadOf({ sha: "x".repeat(2 * MAX_VALUE_BYTES) }));
    expect(set).toHaveBeenCalledOnce();
    expect(set.mock.calls[0]?.[0].value.byteLength).toBeLessThan(MAX_VALUE_BYTES);
  });

  it("should keep a value above the size limit in memory but not in the shared store", async () => {
    const { cache, store } = setup({ l1: { maxBytes: 4 * MAX_VALUE_BYTES } });
    const set = vi.spyOn(store, "set");
    const noise = Buffer.from(crypto.getRandomValues(new Uint8Array(MAX_VALUE_BYTES))).toString(
      "base64",
    );
    const load = loadOf({ sha: noise });
    await rememberOf(cache, load);
    await expect(rememberOf(cache, load)).resolves.toEqual({ sha: noise });
    expect(load).toHaveBeenCalledOnce();
    expect(set).not.toHaveBeenCalled();
  });

  it("should forget a deleted value in memory and in the shared store", async () => {
    const { cache, store } = setup({ l1: memory });
    await rememberOf(cache, loadOf({ sha: "abc" }));
    await cache.delete("k");
    await expect(store.get("test:k")).resolves.toBeUndefined();
    await expect(rememberOf(cache)).resolves.toEqual({ sha: "fresh" });
  });

  it("should return a loaded value in the shape of its schema", async () => {
    const { cache } = setup();
    const load = vi.fn<() => Promise<{ sha: string } | null>>(() => {
      return Promise.resolve({ sha: "abc", extra: true } as { sha: string });
    });
    await expect(rememberOf(cache, load)).resolves.toStrictEqual({ sha: "abc" });
  });

  it("should freeze a value kept in memory so no reader can change it for the next", async () => {
    const { cache } = setup({ l1: memory });
    const value = await rememberOf(cache, loadOf({ sha: "abc" }));
    expect(Object.isFrozen(value)).toBe(true);
  });

  it("should report no versions when the shared store cannot answer", async () => {
    const store = createMemoryStore();
    vi.spyOn(store, "getMany").mockResolvedValue(undefined);
    await expect(setup({ store }).cache.readVersions(["v"])).resolves.toBeUndefined();
  });

  it("should see a version bumped by another process through the shared store", async () => {
    const { cache, store } = setup();
    const before = await cache.readVersions(["v"]);
    await setup({ store }).cache.bumpVersions(["v"]);
    const after = await cache.readVersions(["v"]);
    expect(before).toEqual([""]);
    expect(after).toHaveLength(1);
    expect(after).not.toEqual([""]);
  });
});
