import { describe, expect, it, vi } from "bun:test";

import { createRedisStore } from "./create-redis-store";

type Mode = "down" | "stalled" | "up";

const setup = (initial: Mode) => {
  let clock = 0;
  let mode = initial;

  const reply = <T>(value: T) => {
    if (mode === "down") {
      return Promise.reject(new Error("redis is down"));
    }

    return mode === "stalled" ? Bun.sleep(200).then(() => value) : Promise.resolve(value);
  };

  const client = {
    connect: vi.fn<() => Promise<void>>(() => Promise.resolve()),
    close: vi.fn<() => void>(),
    getBuffer: vi.fn<(key: string) => Promise<null | Uint8Array>>(() =>
      reply(new Uint8Array([1, 2])),
    ),
    mget: vi.fn<(...keys: string[]) => Promise<(null | string)[]>>(() => reply(["v1", null])),
    set: vi.fn<(key: string, value: string | Uint8Array, px: "PX", ms: number) => Promise<unknown>>(
      () => reply("OK"),
    ),
    del: vi.fn<(key: string) => Promise<number>>(() => reply(1)),
  };

  const store = createRedisStore({ client, now: () => clock });

  return {
    client,
    store,
    tick: (ms: number) => (clock += ms),
    setMode: (next: Mode) => (mode = next),
  };
};

describe("createRedisStore", () => {
  it("should write the value with a millisecond ttl", async () => {
    const { client, store } = setup("up");
    const value = new Uint8Array([1]);
    await store.set({ key: "k", value, ttlMs: 1500.4 });
    expect(client.set).toHaveBeenCalledTimes(1);
    expect(client.set).toHaveBeenCalledWith("k", value, "PX", 1501);
  });

  it("should read a value as bytes", async () => {
    const { store } = setup("up");
    await expect(store.get("k")).resolves.toEqual(new Uint8Array([1, 2]));
  });

  it("should read every version in one command", async () => {
    const { client, store } = setup("up");
    await expect(store.getMany(["a", "b"])).resolves.toEqual(["v1", undefined]);
    expect(client.mget).toHaveBeenCalledTimes(1);
    expect(client.mget).toHaveBeenCalledWith("a", "b");
  });

  it("should write every version with its ttl", async () => {
    const { client, store } = setup("up");
    await store.setMany({ keys: ["a", "b"], value: "v2", ttlMs: 1000 });
    expect(client.set.mock.calls).toEqual([
      ["a", "v2", "PX", 1000],
      ["b", "v2", "PX", 1000],
    ]);
  });

  it("should answer a miss when redis is down", async () => {
    const { store } = setup("down");
    await expect(store.get("k")).resolves.toBeUndefined();
    await expect(store.getMany(["a"])).resolves.toBeUndefined();
  });

  it("should give up on a stalled command within the budget", async () => {
    const { store } = setup("stalled");
    const started = Date.now();
    await expect(store.get("k")).resolves.toBeUndefined();
    expect(Date.now() - started).toBeLessThan(180);
  });

  it("should skip redis for reads and writes during the cooldown after a stalled command", async () => {
    const { client, store } = setup("stalled");
    await store.get("k");
    await store.get("k");
    await store.set({ key: "k", value: new Uint8Array([1]), ttlMs: 1000 });
    expect(client.getBuffer).toHaveBeenCalledOnce();
    expect(client.set).not.toHaveBeenCalled();
  });

  it("should keep reaching redis after a failure that answers at once", async () => {
    const { client, store } = setup("down");
    await store.get("k");
    await store.get("k");
    expect(client.getBuffer).toHaveBeenCalledTimes(2);
  });

  it("should still send a delete during the cooldown", async () => {
    const { client, store, setMode } = setup("stalled");
    await store.get("k");
    setMode("up");
    await store.delete("k");
    expect(client.del).toHaveBeenCalledTimes(1);
    expect(client.del).toHaveBeenCalledWith("k");
  });

  it("should reach redis again once the cooldown has passed", async () => {
    const { store, tick, setMode } = setup("stalled");
    await store.get("k");
    setMode("up");
    tick(5000);
    await expect(store.get("k")).resolves.toEqual(new Uint8Array([1, 2]));
  });
});
