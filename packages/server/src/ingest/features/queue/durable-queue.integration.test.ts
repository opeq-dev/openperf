import { afterAll, describe, expect, it } from "bun:test";

import { z } from "zod";

import { createTestRedis } from "../../../testing";
import { appendBatch } from "./append-batch";
import { DurableQueue } from "./durable-queue";
import { getQueueKeys } from "./get-queue-keys";
import { readRedisMemory } from "./read-redis-memory";

const redis = createTestRedis();

afterAll(() => redis.close());

const entry = (id: string, enqueuedAt = 1) => JSON.stringify({ enqueuedAt, rows: [{ id }] });

const createQueue = async (
  entries: string[],
  { deadLetterLimit = 1000, deadLetterMemoryRatio = 0.5 } = {},
) => {
  const clock = { now: 1000 };
  const table = crypto.randomUUID();
  const queue = new DurableQueue({
    leaseMs: 100,
    now: () => clock.now,
    redis,
    deadLetterLimit,
    deadLetterMemoryRatio,
  });

  if (entries.length > 0) {
    await appendBatch({
      redis,
      projectId: crypto.randomUUID(),
      projectQuotaBytes: 0,
      queueLimit: 1000,
      memoryLimitRatio: 0.9,
      items: entries.map((value) => ({ table, entry: value })),
    });
  }

  return { clock, queue, table };
};

const claimBatch = async (params: {
  maxBytes?: number;
  maxEntries?: number;
  queue: DurableQueue;
  table: string;
}) => {
  const batch = await params.queue.claim({
    table: params.table,
    maxEntries: params.maxEntries ?? 10,
    maxBytes: params.maxBytes ?? 1000,
  });

  if (!batch) {
    throw new Error("Expected a claimed batch");
  }

  return batch;
};

const readDead = async (table: string) =>
  z
    .array(z.string())
    .parse(await redis.send("LRANGE", [getQueueKeys(table).dead, "0", "-1"]))
    .map((raw): unknown => JSON.parse(raw));

const readDepth = async (table: string) =>
  Number(await redis.send("GET", [getQueueKeys(table).depth]));

const listBatchKeys = (table: string) => redis.send("KEYS", [`${getQueueKeys(table).batches}:*`]);

describe("DurableQueue", () => {
  it("should claim nothing from an empty queue", async () => {
    const { queue, table } = await createQueue([]);
    expect(await queue.claim({ table, maxEntries: 10, maxBytes: 1000 })).toBeUndefined();
  });

  it("should claim up to the entry limit and keep the rest pending", async () => {
    const { queue, table } = await createQueue([entry("1"), entry("2"), entry("3", 7)]);
    const batch = await queue.claim({ table, maxEntries: 2, maxBytes: 1000 });
    expect(batch).toMatchObject({ entries: [entry("1"), entry("2")], rejections: 0, landed: [] });
    expect(await queue.stats(table)).toEqual({
      pending: 1,
      retry: 0,
      dead: 0,
      deadBytes: 0,
      inFlight: 1,
      oldestEnqueuedAt: 7,
    });
  });

  it("should stop at the byte limit but always take at least one entry", async () => {
    const { queue, table } = await createQueue([entry("1"), entry("2")]);
    const batch = await queue.claim({ table, maxEntries: 10, maxBytes: 1 });
    expect(batch?.entries).toEqual([entry("1")]);
  });

  it("should keep the entries past the byte limit pending in their order", async () => {
    const { queue, table } = await createQueue([entry("1"), entry("2"), entry("3")]);
    await queue.claim({ table, maxEntries: 10, maxBytes: 1 });
    const rest = await queue.claim({ table, maxEntries: 10, maxBytes: 1000 });
    expect(rest?.entries).toEqual([entry("2"), entry("3")]);
  });

  it.each([
    { operation: "ack" as const, malformed: [] },
    { operation: "dead" as const, error: "bad row" },
  ])("should keep no entries of a batch settled by $operation", async (settle) => {
    const { queue, table } = await createQueue([entry("1"), entry("2")]);
    const batch = await claimBatch({ queue, table });
    expect(await listBatchKeys(table)).toHaveLength(1);
    await queue.settle(
      settle.operation === "ack"
        ? { table, batch, operation: "ack", malformed: [...settle.malformed] }
        : { table, batch, operation: "dead", error: settle.error },
    );
    expect(await listBatchKeys(table)).toEqual([]);
  });

  it("should remove an acknowledged batch and dead-letter its malformed entries", async () => {
    const { queue, table } = await createQueue([entry("1"), "not json"]);
    const batch = await claimBatch({ queue, table });
    expect(await queue.settle({ table, batch, operation: "ack", malformed: ["not json"] })).toBe(
      "settled",
    );
    expect(await queue.stats(table)).toMatchObject({ pending: 0, retry: 0, dead: 1, inFlight: 0 });
    expect(await readDead(table)).toEqual([
      { reason: "malformed", deadAt: 1000, entry: "not json" },
    ]);
    expect(await readDepth(table)).toBe(0);
  });

  it("should extend a lease only for its owner before it expires", async () => {
    const { clock, queue, table } = await createQueue([entry("1")]);
    const batch = await claimBatch({ queue, table });
    expect(await queue.renew(table, { ...batch, owner: "someone-else" })).toBe(false);
    clock.now += 90;
    expect(await queue.renew(table, batch)).toBe(true);
    clock.now += 90;
    expect(await queue.renew(table, batch)).toBe(true);
    clock.now += 101;
    expect(await queue.renew(table, batch)).toBe(false);
  });

  it("should hand an expired batch to the next claimer and refuse the previous owner", async () => {
    const { clock, queue, table } = await createQueue([entry("1"), entry("2")]);
    const first = await claimBatch({ queue, table, maxEntries: 1 });
    clock.now += 101;
    const second = await claimBatch({ queue, table, maxEntries: 1 });
    expect(second.id).toBe(first.id);
    expect(second.entries).toEqual(first.entries);
    expect(second.owner).not.toBe(first.owner);
    expect(await queue.settle({ table, batch: first, operation: "ack", malformed: [] })).toBe(
      "lost",
    );
    expect(await queue.settle({ table, batch: second, operation: "ack", malformed: [] })).toBe(
      "settled",
    );
  });

  it.each([
    { operation: "reject" as const, retryAt: 0 },
    { operation: "release" as const, retryAt: 0 },
    { operation: "dead" as const, error: "bad row" },
  ])(
    "should report a $operation by a stale owner as lost and keep the queue unchanged",
    async (settle) => {
      const { clock, queue, table } = await createQueue([entry("1")]);
      const stale = await claimBatch({ queue, table });
      clock.now += 101;
      await claimBatch({ queue, table });
      expect(await queue.settle({ table, batch: stale, ...settle })).toBe("lost");
      expect(await queue.stats(table)).toMatchObject({
        pending: 0,
        retry: 0,
        dead: 0,
        inFlight: 1,
      });
      expect(await readDepth(table)).toBe(1);
    },
  );

  it("should claim an expired lease before a due retry before pending entries", async () => {
    const { clock, queue, table } = await createQueue([entry("1"), entry("2"), entry("3")]);
    const expired = await claimBatch({ queue, table, maxEntries: 1 });
    const retried = await claimBatch({ queue, table, maxEntries: 1 });
    await queue.settle({ table, batch: retried, operation: "release", retryAt: clock.now });
    clock.now += 101;
    const claims = [
      await claimBatch({ queue, table, maxEntries: 1 }),
      await claimBatch({ queue, table, maxEntries: 1 }),
      await claimBatch({ queue, table, maxEntries: 1 }),
    ];
    expect(claims.map((batch) => batch.entries)).toEqual([
      expired.entries,
      retried.entries,
      [entry("3")],
    ]);
  });

  it("should hold a released batch until it is due without counting a rejection", async () => {
    const { clock, queue, table } = await createQueue([entry("1")]);
    const batch = await claimBatch({ queue, table });
    await queue.settle({ table, batch, operation: "release", retryAt: clock.now + 500 });
    expect(await queue.stats(table)).toMatchObject({ pending: 0, retry: 1, inFlight: 0 });
    expect(await queue.claim({ table, maxEntries: 10, maxBytes: 1000 })).toBeUndefined();
    clock.now += 500;
    const released = await claimBatch({ queue, table });
    expect(released).toMatchObject({ id: batch.id, rejections: 0, entries: batch.entries });
    expect(released.firstRejectedAt).toBeUndefined();
    expect(await readDepth(table)).toBe(1);
  });

  it("should count rejections and keep the time of the first one", async () => {
    const { clock, queue, table } = await createQueue([entry("1")]);
    const batch = await claimBatch({ queue, table });
    await queue.settle({ table, batch, operation: "reject", retryAt: clock.now });
    clock.now += 100;
    const retried = await claimBatch({ queue, table });
    await queue.settle({ table, batch: retried, operation: "reject", retryAt: clock.now });
    expect(await claimBatch({ queue, table })).toMatchObject({
      id: batch.id,
      rejections: 2,
      firstRejectedAt: 1000,
    });
  });

  it("should stamp each failure and forget the rejections of a batch once it is released", async () => {
    const { clock, queue, table } = await createQueue([entry("1")]);
    const batch = await claimBatch({ queue, table });
    await queue.settle({ table, batch, operation: "reject", retryAt: clock.now });
    clock.now += 100;
    const rejected = await claimBatch({ queue, table });
    expect(rejected).toMatchObject({ rejections: 1, failedAt: clock.now - 100 });
    await queue.settle({ table, batch: rejected, operation: "release", retryAt: clock.now });
    const released = await claimBatch({ queue, table });
    expect(released).toMatchObject({ rejections: 0, failedAt: clock.now });
    expect(released.firstRejectedAt).toBeUndefined();
  });

  it("should remember landed tables across a retry", async () => {
    const { clock, queue, table } = await createQueue([entry("1")]);
    const batch = await claimBatch({ queue, table });
    expect(await queue.progress({ table, batch, landed: "error_groups" })).toBe(true);
    expect(
      await queue.progress({ table, batch: { ...batch, owner: "someone-else" }, landed: "logs" }),
    ).toBe(false);
    await queue.settle({ table, batch, operation: "release", retryAt: clock.now });
    expect((await claimBatch({ queue, table })).landed).toEqual(["error_groups"]);
  });

  it("should dead-letter every entry with the rejection that sent it there", async () => {
    const { clock, queue, table } = await createQueue([entry("1"), "not json"]);
    const batch = await claimBatch({ queue, table });
    await queue.settle({ table, batch, operation: "reject", retryAt: clock.now });
    clock.now += 100;
    const retried = await claimBatch({ queue, table });
    expect(await queue.settle({ table, batch: retried, operation: "dead", error: "bad row" })).toBe(
      "settled",
    );
    const record = {
      reason: "rejected",
      error: "bad row",
      deadAt: 1100,
      firstRejectedAt: 1000,
      rejections: 2,
    };
    expect(await readDead(table)).toEqual([
      { ...record, entry: entry("1") },
      { ...record, entry: "not json" },
    ]);
    expect(await queue.stats(table)).toMatchObject({ pending: 0, retry: 0, dead: 2, inFlight: 0 });
    expect(await readDepth(table)).toBe(0);
  });

  it("should refuse to dead-letter past the limit and keep the batch claimed", async () => {
    const { queue, table } = await createQueue([entry("1"), entry("2")], { deadLetterLimit: 1 });
    const batch = await claimBatch({ queue, table });
    expect(await queue.settle({ table, batch, operation: "dead", error: "bad row" })).toBe("full");
    expect(await queue.stats(table)).toMatchObject({ dead: 0, inFlight: 1 });
    expect(await readDepth(table)).toBe(2);
  });

  it("should refuse to dead-letter past its share of the Redis memory and keep the batch claimed", async () => {
    expect(
      (await readRedisMemory(redis)).maxBytes,
      "the test Redis needs maxmemory",
    ).toBeGreaterThan(0);
    const { queue, table } = await createQueue([entry("1")], {
      deadLetterMemoryRatio: 0.0000001,
    });
    const batch = await claimBatch({ queue, table });
    expect(await queue.settle({ table, batch, operation: "dead", error: "bad row" })).toBe("full");
    expect(await queue.stats(table)).toMatchObject({ dead: 0, deadBytes: 0, inFlight: 1 });
  });

  it("should report the memory the dead letters of a table hold", async () => {
    const { queue, table } = await createQueue([entry("1")]);
    const batch = await claimBatch({ queue, table });
    await queue.settle({ table, batch, operation: "dead", error: "bad row" });
    expect((await queue.stats(table)).deadBytes).toBeGreaterThan(entry("1").length);
  });
});
