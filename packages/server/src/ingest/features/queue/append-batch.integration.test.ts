import { afterAll, describe, expect, it } from "bun:test";

import { createTestRedis } from "../../../testing";
import { appendBatch } from "./append-batch";
import { getQueueKeys } from "./get-queue-keys";
import { readRedisMemory } from "./read-redis-memory";

const redis = createTestRedis();

afterAll(() => redis.close());

const readQueue = (table: string) => redis.send("LRANGE", [getQueueKeys(table).queue, "0", "-1"]);
const readDepth = (table: string) => redis.send("GET", [getQueueKeys(table).depth]);

const append = (params: Partial<Parameters<typeof appendBatch>[0]>) =>
  appendBatch({
    redis,
    token: crypto.randomUUID(),
    queueLimit: 10,
    memoryLimitRatio: 0.9,
    items: [],
    ...params,
  });

describe("appendBatch", () => {
  it("should append every entry to its queue in order and count it", async () => {
    const [first, second] = [crypto.randomUUID(), crypto.randomUUID()];
    const code = await append({
      items: [
        { table: first, entry: "a" },
        { table: second, entry: "b" },
        { table: first, entry: "c" },
      ],
    });
    expect(code).toBe(0);
    expect(await readQueue(first)).toEqual(["a", "c"]);
    expect(await readQueue(second)).toEqual(["b"]);
    expect(await readDepth(first)).toBe("2");
  });

  it("should write nothing and name the full table when one table is at its limit", async () => {
    const [open, full] = [crypto.randomUUID(), crypto.randomUUID()];
    await redis.send("SET", [getQueueKeys(full).depth, "2"]);
    const code = await append({
      queueLimit: 2,
      items: [
        { table: open, entry: "a" },
        { table: full, entry: "b" },
      ],
    });
    expect(code).toBe(2);
    expect(await readQueue(open)).toEqual([]);
    expect(await readQueue(full)).toEqual([]);
  });

  it("should write nothing and report a full queue once Redis would pass its memory limit", async () => {
    expect(
      (await readRedisMemory(redis)).maxBytes,
      "the test Redis needs maxmemory",
    ).toBeGreaterThan(0);
    const table = crypto.randomUUID();
    const code = await append({ memoryLimitRatio: 0.000001, items: [{ table, entry: "abcd" }] });
    expect(code).toBe(-1);
    expect(await readQueue(table)).toEqual([]);
    expect(await readDepth(table)).toBeNull();
  });

  it("should append a batch once when it is sent again with the same token", async () => {
    const table = crypto.randomUUID();
    const batch = { token: crypto.randomUUID(), items: [{ table, entry: "a" }] };
    expect(await append(batch)).toBe(0);
    expect(await append(batch)).toBe(0);
    expect(await readQueue(table)).toEqual(["a"]);
  });

  it("should append a refused batch when it is sent again with the same token", async () => {
    const table = crypto.randomUUID();
    const batch = { token: crypto.randomUUID(), items: [{ table, entry: "a" }] };
    expect(await append({ ...batch, queueLimit: 0 })).toBe(1);
    expect(await append(batch)).toBe(0);
    expect(await readQueue(table)).toEqual(["a"]);
  });
});
