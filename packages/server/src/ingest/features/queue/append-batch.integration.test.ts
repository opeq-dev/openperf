import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestRedis } from "../../../testing";
import { appendBatch } from "./append-batch";
import { getProjectQuotaKey } from "./get-project-quota-key";
import { getQueueKeys } from "./get-queue-keys";
import { readRedisMemory } from "./read-redis-memory";

const redis = createTestRedis();

afterAll(() => redis.close());

const readQueue = (table: string) => redis.send("LRANGE", [getQueueKeys(table).queue, "0", "-1"]);
const readDepth = (table: string) => redis.send("GET", [getQueueKeys(table).depth]);

interface AppendProjectParams {
  entries: string[];
  memoryLimitRatio?: number;
  projectId: string;
  projectQuotaBytes?: number;
}

const appendProject = async ({
  projectId,
  entries,
  memoryLimitRatio = 0.9,
  projectQuotaBytes = 4,
}: AppendProjectParams) => {
  const table = crypto.randomUUID();
  const reply = await appendBatch({
    redis,
    projectId,
    projectQuotaBytes,
    queueLimit: 10,
    memoryLimitRatio,
    items: entries.map((entry) => ({ table, entry })),
  });
  return { reply, table };
};

describe("appendBatch", () => {
  it("should append every entry to its queue in order and count it", async () => {
    const [first, second] = [crypto.randomUUID(), crypto.randomUUID()];
    const reply = await appendBatch({
      redis,
      projectId: crypto.randomUUID(),
      projectQuotaBytes: 0,
      queueLimit: 10,
      memoryLimitRatio: 0.9,
      items: [
        { table: first, entry: "a" },
        { table: second, entry: "b" },
        { table: first, entry: "c" },
      ],
    });
    expect(reply).toEqual({ code: 0, retryAfterMs: 0 });
    expect(await readQueue(first)).toEqual(["a", "c"]);
    expect(await readQueue(second)).toEqual(["b"]);
    expect(await readDepth(first)).toBe("2");
  });

  it("should write nothing and name the full table when one table is at its limit", async () => {
    const [open, full] = [crypto.randomUUID(), crypto.randomUUID()];
    await redis.send("SET", [getQueueKeys(full).depth, "2"]);
    const reply = await appendBatch({
      redis,
      projectId: crypto.randomUUID(),
      projectQuotaBytes: 0,
      queueLimit: 2,
      memoryLimitRatio: 0.9,
      items: [
        { table: open, entry: "a" },
        { table: full, entry: "b" },
      ],
    });
    expect(reply).toEqual({ code: 2, retryAfterMs: 0 });
    expect(await readQueue(open)).toEqual([]);
    expect(await readQueue(full)).toEqual([]);
  });

  it("should write nothing, charge no quota and report a full queue once Redis would pass its memory limit", async () => {
    expect(
      (await readRedisMemory(redis)).maxBytes,
      "the test Redis needs maxmemory",
    ).toBeGreaterThan(0);
    const projectId = crypto.randomUUID();
    const { reply, table } = await appendProject({
      projectId,
      entries: ["abcd"],
      memoryLimitRatio: 0.000001,
    });
    expect(reply).toEqual({ code: -1, retryAfterMs: 0 });
    expect(await readQueue(table)).toEqual([]);
    expect(await readDepth(table)).toBeNull();
    expect(await redis.send("GET", [getProjectQuotaKey(projectId)])).toBeNull();
  });

  it("should count the bytes a project queued within its window", async () => {
    const projectId = crypto.randomUUID();
    await appendProject({ projectId, entries: ["abc", "de"], projectQuotaBytes: 100 });
    await appendProject({ projectId, entries: ["f"], projectQuotaBytes: 100 });
    expect(await redis.send("GET", [getProjectQuotaKey(projectId)])).toBe("6");
    expect(Number(await redis.send("PTTL", [getProjectQuotaKey(projectId)]))).toBeGreaterThan(0);
  });

  it("should write nothing and report when the window resets once a project used its quota", async () => {
    const projectId = crypto.randomUUID();
    await appendProject({ projectId, entries: ["abcd"] });
    const { reply, table } = await appendProject({ projectId, entries: ["e"] });
    expect(reply.code).toBe(-2);
    expect(reply.retryAfterMs).toBeGreaterThan(0);
    expect(reply.retryAfterMs).toBeLessThanOrEqual(60_000);
    expect(await readQueue(table)).toEqual([]);
  });

  it("should restart the window of a used quota that has no expiry", async () => {
    const projectId = crypto.randomUUID();
    await redis.send("SET", [getProjectQuotaKey(projectId), "4"]);
    const { reply } = await appendProject({ projectId, entries: ["e"] });
    expect(reply).toEqual({ code: -2, retryAfterMs: 60_000 });
    expect(Number(await redis.send("PTTL", [getProjectQuotaKey(projectId)]))).toBeGreaterThan(0);
  });

  it("should not let one project's quota hold back another", async () => {
    await appendProject({ projectId: crypto.randomUUID(), entries: ["abcd"] });
    const { reply } = await appendProject({ projectId: crypto.randomUUID(), entries: ["e"] });
    expect(reply.code).toBe(0);
  });

  it("should not count bytes when the quota is off", async () => {
    const projectId = crypto.randomUUID();
    await appendProject({ projectId, entries: ["abcd"], projectQuotaBytes: 0 });
    expect(await redis.send("GET", [getProjectQuotaKey(projectId)])).toBeNull();
  });
});
