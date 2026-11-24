import { afterEach, describe, expect, it, vi } from "bun:test";

import { ClickHouseError } from "@clickhouse/client";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import { recordLogs } from "../../../platform/logging/libs/testing";
import { Drainer, type DrainerConfig, type PreparedRows } from "./drainer";
import { DurableQueue } from "./durable-queue";
import type { QueueBatch } from "./queue-batch-schema";
import type { QueueRedis } from "./types";

const COLUMNS = ["id", "value"];

type Row = Record<string, unknown>;

const rows = (from: number, to: number): Row[] =>
  Array.from({ length: to - from + 1 }, (_, index) => ({
    id: String(from + index),
    value: from + index,
  }));

const entry = (from: number, to: number) => JSON.stringify({ enqueuedAt: 0, rows: rows(from, to) });

const batchOf = (entries: string[], overrides: Partial<QueueBatch> = {}): QueueBatch => ({
  id: "batch",
  owner: "worker",
  rejections: 0,
  landed: [],
  entries,
  ...overrides,
});

const rejection = new ClickHouseError({
  message: "Cannot parse input",
  code: "27",
  type: "CANNOT_PARSE_INPUT_ASSERTION_FAILED",
});

const connectionWith = ({
  fails = () => false,
  error = new Error("connection reset"),
}: { error?: Error; fails?: (table: string) => boolean } = {}) => {
  const inserts: { rows: Row[]; table: string }[] = [];

  const insert = vi.fn<ClickhouseConnection["insert"]>(({ table, values }) => {
    if (fails(table)) {
      return Promise.reject(error);
    }
    inserts.push({ table, rows: [...values] });
    return Promise.resolve();
  });

  const columnNames = vi.fn<ClickhouseConnection["columnNames"]>((table) =>
    Promise.resolve(table === "diverged" ? ["id"] : COLUMNS),
  );

  const connection = { insert, columnNames };
  return { connection, insert, columnNames, inserts };
};

const unreachable = () => connectionWith({ fails: () => true });

const memoryInfo = ({ policy = "noeviction", maxBytes = 1000 } = {}) =>
  `# Memory\r\nused_memory:400\r\nmaxmemory:${maxBytes}\r\nmaxmemory_policy:${policy}\r\n`;

const drainerOver = ({
  connection,
  batches,
  tables = ["logs"],
  clock = () => 0,
  config,
  prepare,
  info = memoryInfo(),
  redis = { send: vi.fn<QueueRedis["send"]>(() => Promise.resolve(info)) },
}: {
  batches: Record<string, QueueBatch[]>;
  clock?: () => number;
  config?: Partial<DrainerConfig>;
  connection: Pick<ClickhouseConnection, "columnNames" | "insert">;
  info?: string;
  prepare?: (rows: Row[], signal: AbortSignal) => Promise<readonly PreparedRows[]>;
  redis?: QueueRedis;
  tables?: readonly string[];
}) => {
  const claim = vi
    .spyOn(DurableQueue.prototype, "claim")
    .mockImplementation(({ table }) => Promise.resolve(batches[table]?.shift()));

  const renew = vi.spyOn(DurableQueue.prototype, "renew").mockResolvedValue(true);
  const progress = vi.spyOn(DurableQueue.prototype, "progress").mockResolvedValue(true);
  const settle = vi.spyOn(DurableQueue.prototype, "settle").mockResolvedValue("settled");

  const stats = vi.spyOn(DurableQueue.prototype, "stats").mockResolvedValue({
    pending: 1,
    retry: 2,
    dead: 3,
    deadBytes: 10,
    inFlight: 4,
    oldestEnqueuedAt: undefined,
  });

  const drainer = new Drainer({
    connection,
    redis,
    tables,
    insertAttempts: 2,
    insertRetryBaseMs: 1,
    config: {
      batchMaxEntries: 10,
      batchMaxBytes: 1_000_000,
      retryBackoffMs: 1000,
      retryMaxBackoffMs: 60_000,
      deadLetterAfterMs: 10_000,
      deadLetterLimit: 100,
      deadLetterMemoryRatio: 0.05,
      outageBackoffMs: 1000,
      outageMaxBackoffMs: 30_000,
      idleMs: 1,
      now: clock,
      ...config,
    },
    ...(prepare ? { prepare } : {}),
  });

  return { drainer, claim, renew, progress, settle, stats };
};

const drainerOverTwoTables = (connection: Pick<ClickhouseConnection, "columnNames" | "insert">) =>
  drainerOver({
    connection,
    tables: ["logs", "spans"],
    batches: {
      logs: [batchOf([entry(1, 1)]), batchOf([entry(2, 2)])],
      spans: [batchOf([entry(3, 3)]), batchOf([entry(4, 4)])],
    },
  });

const drainerOverExpiredRejection = () => {
  const batch = batchOf([entry(1, 2)], { rejections: 1, firstRejectedAt: 0 });
  return {
    batch,
    ...drainerOver({
      connection: connectionWith({ fails: () => true, error: rejection }).connection,
      batches: { logs: [batch] },
      clock: () => 10_000,
    }),
  };
};

const prepareGroupsThenLogs = (prepared: Row[]) =>
  Promise.resolve([
    { table: "groups", rows: prepared },
    { table: "logs", rows: prepared },
  ]);

const stalledConnection = () => {
  const delivery = Promise.withResolvers<void>();
  const insert = vi.fn<ClickhouseConnection["insert"]>(() => delivery.promise);
  return { delivery, insert, connection: { columnNames: () => Promise.resolve(COLUMNS), insert } };
};

describe("Drainer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should merge entries into one insert per pass", async () => {
    const { connection, inserts } = connectionWith();
    const batch = batchOf([entry(1, 2), entry(3, 3)]);
    const { drainer, settle } = drainerOver({ connection, batches: { logs: [batch] } });
    await drainer.drainOnce();
    expect(inserts).toEqual([{ table: "logs", rows: [...rows(1, 2), ...rows(3, 3)] }]);
    expect(settle).toHaveBeenCalledWith({ table: "logs", batch, operation: "ack", malformed: [] });
    expect(await drainer.stats()).toMatchObject({
      written: 3,
      writtenBytes: entry(1, 2).length + entry(3, 3).length,
    });
  });

  it("should take turns between busy tables", async () => {
    const { connection, inserts } = connectionWith();
    const { drainer } = drainerOverTwoTables(connection);
    await drainer.drainOnce();
    await drainer.drainOnce();
    expect(inserts.map((insert) => insert.table)).toEqual(["logs", "spans"]);
  });

  it("should release a batch and stop claiming while ClickHouse is unreachable", async () => {
    const { connection } = unreachable();
    const batch = batchOf([entry(1, 1)]);
    const { drainer, claim, settle } = drainerOver({
      connection,
      batches: { logs: [batch, batchOf([entry(2, 2)])] },
      clock: () => 500,
    });
    expect(await drainer.drainOnce()).toBe(true);
    expect(settle).toHaveBeenCalledWith({
      table: "logs",
      batch,
      operation: "release",
      retryAt: 2500,
    });
    expect(await drainer.drainOnce()).toBe(false);
    expect(claim).toHaveBeenCalledOnce();
  });

  it("should keep draining the other tables while one is paused", async () => {
    const { connection, inserts } = connectionWith({ fails: (table) => table === "logs" });
    const { drainer } = drainerOverTwoTables(connection);
    await drainer.drainOnce();
    expect(await drainer.drainOnce()).toBe(true);
    expect(await drainer.drainOnce()).toBe(true);
    expect(await drainer.drainOnce()).toBe(false);
    expect(inserts.map((insert) => insert.table)).toEqual(["spans", "spans"]);
    expect((await drainer.stats()).pauses).toBe(1);
  });

  it("should reject a batch that fails again after another batch landed in its table", async () => {
    const clock = { now: 100 };
    let down = false;
    const { connection } = connectionWith({ fails: () => down });
    const failing = batchOf([entry(2, 3)], { failedAt: 50 });
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)]), failing, batchOf([entry(4, 4)])] },
      clock: () => clock.now,
    });
    await drainer.drainOnce();
    down = true;
    clock.now = 200;
    await drainer.drainOnce();
    expect(settle).toHaveBeenLastCalledWith({
      table: "logs",
      batch: failing,
      operation: "reject",
      retryAt: 1200,
    });
    expect(await drainer.stats()).toMatchObject({ pauses: 0, pausedMs: 0 });
  });

  it("should release a batch that fails again when nothing landed since its last failure", async () => {
    const clock = { now: 100 };
    let down = false;
    const { connection } = connectionWith({ fails: () => down });
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)]), batchOf([entry(2, 2)], { failedAt: 150 })] },
      clock: () => clock.now,
    });
    await drainer.drainOnce();
    down = true;
    clock.now = 200;
    await drainer.drainOnce();
    expect(settle).toHaveBeenLastCalledWith(expect.objectContaining({ operation: "release" }));
    expect((await drainer.stats()).pauses).toBe(1);
  });

  it("should back off longer while the outage lasts", async () => {
    const clock = { now: 0 };
    const { connection } = unreachable();
    const { drainer, claim } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)]), batchOf([entry(1, 1)]), batchOf([entry(1, 1)])] },
      clock: () => clock.now,
    });
    await drainer.drainOnce();
    clock.now = 1000;
    await drainer.drainOnce();
    clock.now = 2999;
    expect(await drainer.drainOnce()).toBe(false);
    clock.now = 3000;
    expect(await drainer.drainOnce()).toBe(true);
    expect(claim).toHaveBeenCalledTimes(3);
    expect(await drainer.stats()).toMatchObject({ pausedMs: 3000, pauses: 1, prepareTimeouts: 0 });
  });

  it("should resume draining once a delivery lands after the pause", async () => {
    const clock = { now: 0 };
    let down = true;
    const { connection, inserts } = connectionWith({ fails: () => down });
    const batch = batchOf([entry(1, 1)]);
    const { drainer } = drainerOver({
      connection,
      batches: { logs: [batch, batch] },
      clock: () => clock.now,
    });
    await drainer.drainOnce();
    expect((await drainer.stats()).pausedMs).toBe(0);
    clock.now = 1000;
    expect((await drainer.stats()).pausedMs).toBe(1000);
    down = false;
    await drainer.drainOnce();
    expect(inserts).toEqual([{ table: "logs", rows: rows(1, 1) }]);
    expect((await drainer.stats()).pausedMs).toBe(0);
  });

  it("should never dead-letter a batch during an outage however long it lasts", async () => {
    const { connection } = unreachable();
    const batch = batchOf([entry(1, 1)], { rejections: 3, firstRejectedAt: 0 });
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batch] },
      clock: () => 1_000_000,
    });
    await drainer.drainOnce();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "release" }));
  });

  it("should release a batch and pause when its rows fail to prepare", async () => {
    const { connection, insert } = connectionWith();
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)]), batchOf([entry(2, 2)])] },
      prepare: () => Promise.reject(new Error("database is down")),
    });
    await drainer.drainOnce();
    expect(insert).not.toHaveBeenCalled();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "release" }));
    expect(await drainer.drainOnce()).toBe(false);
  });

  it("should reject a batch whose rows fail to prepare again after another batch landed", async () => {
    const clock = { now: 100 };
    const { connection } = connectionWith();
    const failing = batchOf([entry(2, 2)], { failedAt: 50 });
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)]), failing] },
      clock: () => clock.now,
      prepare: (prepared) =>
        prepared.some((row) => row.value === 2)
          ? Promise.reject(new Error("symbolication failed"))
          : Promise.resolve([{ table: "logs", rows: prepared }]),
    });
    await drainer.drainOnce();
    clock.now = 200;
    await drainer.drainOnce();
    expect(settle).toHaveBeenLastCalledWith(expect.objectContaining({ operation: "reject" }));
  });

  it("should release a batch, abort its preparation and count the pause when it runs too long", async () => {
    const { connection, insert } = connectionWith();
    const signals: AbortSignal[] = [];
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)])] },
      config: { prepareTimeoutMs: 5 },
      prepare: (_rows, signal) => {
        signals.push(signal);
        return Promise.withResolvers<readonly PreparedRows[]>().promise;
      },
    });
    await drainer.drainOnce();
    expect(insert).not.toHaveBeenCalled();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "release" }));
    expect(signals.map((signal) => signal.aborted)).toEqual([true]);
    expect(await drainer.stats()).toMatchObject({ pauses: 1, prepareTimeouts: 1 });
  });

  it("should requeue a rejected batch with a backed-off ready time without retrying it in place", async () => {
    const { connection, insert } = connectionWith({ fails: () => true, error: rejection });
    const batch = batchOf([entry(1, 1)], { rejections: 1, firstRejectedAt: 0 });
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batch] },
      clock: () => 500,
    });
    await drainer.drainOnce();
    expect(insert).toHaveBeenCalledOnce();
    expect(settle).toHaveBeenCalledWith({
      table: "logs",
      batch,
      operation: "reject",
      retryAt: 2500,
    });
    expect(await drainer.drainOnce()).toBe(false);
    expect((await drainer.stats()).pausedMs).toBe(0);
  });

  it("should cap the backoff of a batch rejected many times", async () => {
    const { connection } = connectionWith({ fails: () => true, error: rejection });
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)], { rejections: 20, firstRejectedAt: 0 })] },
      clock: () => 500,
    });
    await drainer.drainOnce();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ retryAt: 60_500 }));
  });

  it("should keep retrying a rejected batch until the dead-letter window passes", async () => {
    const { connection } = connectionWith({ fails: () => true, error: rejection });
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)], { rejections: 9, firstRejectedAt: 1 })] },
      clock: () => 10_000,
    });
    await drainer.drainOnce();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "reject" }));
  });

  it("should dead-letter a batch rejected for the whole window", async () => {
    const { batch, drainer, settle } = drainerOverExpiredRejection();
    await drainer.drainOnce();
    expect(settle).toHaveBeenCalledWith({
      table: "logs",
      batch,
      operation: "dead",
      error: "Cannot parse input",
    });
    expect((await drainer.stats()).dropped).toBe(2);
  });

  it("should keep a batch for a late retry when the dead letter list is full", async () => {
    const { batch, drainer, settle } = drainerOverExpiredRejection();
    settle.mockResolvedValueOnce("full");
    await drainer.drainOnce();
    expect(settle).toHaveBeenLastCalledWith({
      table: "logs",
      batch,
      operation: "reject",
      retryAt: 70_000,
    });
    expect((await drainer.stats()).dropped).toBe(0);
  });

  it("should reject a diverged shape without inserting it", async () => {
    const { connection, insert } = connectionWith();
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["diverged"],
      batches: { diverged: [batchOf([entry(1, 1)])] },
    });
    await drainer.drainOnce();
    expect(insert).not.toHaveBeenCalled();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "reject" }));
  });

  it("should dead-letter a malformed entry without stopping the pass", async () => {
    const { connection, inserts } = connectionWith();
    const batch = batchOf(["not json", entry(1, 1)]);
    const { drainer, settle } = drainerOver({ connection, batches: { logs: [batch] } });
    await drainer.drainOnce();
    expect(inserts).toEqual([{ table: "logs", rows: rows(1, 1) }]);
    expect(settle).toHaveBeenCalledWith({
      table: "logs",
      batch,
      operation: "ack",
      malformed: ["not json"],
    });
    expect(await drainer.stats()).toMatchObject({
      dropped: 1,
      writtenBytes: entry(1, 1).length,
    });
  });

  it("should insert prepared rows into the table they target", async () => {
    const { connection, inserts } = connectionWith();
    const { drainer } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 3)])] },
      prepare: (prepared) =>
        Promise.resolve([{ table: "logs", rows: prepared.filter((row) => row.value !== 2) }]),
    });
    await drainer.drainOnce();
    expect(inserts).toEqual([{ table: "logs", rows: [...rows(1, 1), ...rows(3, 3)] }]);
    expect((await drainer.stats()).written).toBe(3);
  });

  it("should insert prepared tables in order with a deduplication token per table", async () => {
    const { connection, insert, inserts } = connectionWith();
    const { drainer, progress } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 2)])] },
      prepare: prepareGroupsThenLogs,
    });
    await drainer.drainOnce();
    expect(inserts).toEqual([
      { table: "groups", rows: rows(1, 2) },
      { table: "logs", rows: rows(1, 2) },
    ]);
    expect(insert.mock.calls.map(([params]) => params.deduplicationToken)).toEqual([
      "batch:groups",
      "batch:logs",
    ]);
    expect(progress).toHaveBeenCalledOnce();
  });

  it("should record a landed table before a later one fails", async () => {
    const { connection, inserts } = connectionWith({ fails: (table) => table === "logs" });
    const batch = batchOf([entry(1, 1)]);
    const { drainer, progress, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batch] },
      prepare: prepareGroupsThenLogs,
    });
    await drainer.drainOnce();
    expect(inserts.map((insert) => insert.table)).toEqual(["groups"]);
    expect(progress).toHaveBeenCalledWith({ table: "intake", batch, landed: "groups" });
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "release" }));
  });

  it("should skip tables that landed before a retry", async () => {
    const { connection, inserts } = connectionWith();
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)], { landed: ["groups"] })] },
      prepare: prepareGroupsThenLogs,
    });
    await drainer.drainOnce();
    expect(inserts.map((insert) => insert.table)).toEqual(["logs"]);
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "ack" }));
  });

  it("should leave a batch unsettled when its lease is lost between tables", async () => {
    const { connection, inserts } = connectionWith();
    const { drainer, progress, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)])] },
      prepare: prepareGroupsThenLogs,
    });
    progress.mockResolvedValue(false);
    await drainer.drainOnce();
    expect(inserts.map((insert) => insert.table)).toEqual(["groups"]);
    expect(settle).not.toHaveBeenCalled();
  });

  it("should acknowledge a batch whose prepared rows are empty without inserting", async () => {
    const { connection, insert } = connectionWith();
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)])] },
      prepare: () => Promise.resolve([{ table: "logs", rows: [] }]),
    });
    await drainer.drainOnce();
    expect(insert).not.toHaveBeenCalled();
    expect(settle).toHaveBeenCalledWith(expect.objectContaining({ operation: "ack" }));
    expect((await drainer.stats()).written).toBe(1);
  });

  it("should renew the lease while an insert remains in progress", async () => {
    const { delivery, connection } = stalledConnection();
    const batch = batchOf([entry(1, 1)]);
    const { drainer, renew } = drainerOver({
      connection,
      batches: { logs: [batch] },
      config: { renewMs: 5 },
    });
    const pending = drainer.drainOnce();
    try {
      while (renew.mock.calls.length === 0) {
        await Bun.sleep(1);
      }
      expect(renew).toHaveBeenCalledWith("logs", batch);
      delivery.resolve();
      await pending;
      expect((await drainer.stats()).written).toBe(1);
    } finally {
      delivery.resolve();
      await pending;
    }
  });

  it.each([
    { lease: "is lost", renewal: () => Promise.resolve(false) },
    { lease: "cannot be renewed", renewal: () => Promise.reject(new Error("redis down")) },
  ])("should abort the delivery once the lease $lease", async ({ renewal }) => {
    const { delivery, insert, connection } = stalledConnection();
    const { drainer, renew, settle } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)])] },
      config: { renewMs: 5 },
    });
    renew.mockImplementation(renewal);
    const pending = drainer.drainOnce();
    try {
      while (insert.mock.calls[0]?.[0].signal?.aborted !== true) {
        await Bun.sleep(1);
      }
      delivery.resolve();
      await pending;
      expect(settle).not.toHaveBeenCalled();
    } finally {
      delivery.resolve();
      await pending;
    }
  });

  it("should leave an unfinished batch unsettled when shutdown reaches its deadline", async () => {
    const { delivery, insert, connection } = stalledConnection();
    const { drainer, settle } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)])] },
      config: { shutdownMs: 10 },
    });
    drainer.start();
    try {
      while (insert.mock.calls.length === 0) {
        await Bun.sleep(1);
      }
      await drainer.stop();
      expect(insert.mock.calls[0]?.[0].signal?.aborted).toBe(true);
      delivery.resolve();
      await drainer.stop();
      expect(settle).not.toHaveBeenCalled();
      expect(await drainer.stats()).toMatchObject({ written: 0, dropped: 0 });
    } finally {
      delivery.resolve();
      await drainer.stop();
    }
  });

  it("should sum queue stats across tables with the delivery counters", async () => {
    const { connection } = connectionWith();
    const { drainer, stats } = drainerOver({
      connection,
      batches: {},
      tables: ["logs", "spans"],
      clock: () => 5000,
    });
    stats.mockResolvedValueOnce({
      pending: 1,
      retry: 2,
      dead: 100,
      deadBytes: 10,
      inFlight: 4,
      oldestEnqueuedAt: 1000,
    });
    await expect(drainer.stats()).resolves.toEqual({
      pending: 2,
      retry: 4,
      dead: 103,
      deadBytes: 20,
      inFlight: 8,
      deadFull: true,
      lagMs: 4000,
      memoryUsedBytes: 400,
      memoryMaxBytes: 1000,
      pausedMs: 0,
      pauses: 0,
      prepareTimeouts: 0,
      written: 0,
      writtenBytes: 0,
      dropped: 0,
    });
  });

  it("should report the dead letters full once a table holds its share of the Redis memory", async () => {
    const { connection } = connectionWith();
    const { drainer, stats } = drainerOver({ connection, batches: {} });
    stats.mockResolvedValueOnce({
      pending: 0,
      retry: 0,
      dead: 1,
      deadBytes: 50,
      inFlight: 0,
      oldestEnqueuedAt: undefined,
    });
    expect((await drainer.stats()).deadFull).toBe(true);
  });

  it("should warn at start when the state Redis can evict keys or has no memory limit", async () => {
    const readLogs = recordLogs();
    const { connection } = connectionWith();
    const { drainer } = drainerOver({
      connection,
      batches: {},
      info: memoryInfo({ policy: "allkeys-lru", maxBytes: 0 }),
    });
    drainer.start();
    try {
      while (readLogs().length < 2) {
        await Bun.sleep(1);
      }
      expect(readLogs().map((record) => [record["level"], record["policy"]])).toEqual([
        ["error", "allkeys-lru"],
        ["warn", undefined],
      ]);
    } finally {
      await drainer.stop();
    }
  });

  it("should start quietly when the state Redis never evicts and has a memory limit", async () => {
    const readLogs = recordLogs();
    const { connection } = connectionWith();
    const { drainer, claim } = drainerOver({ connection, batches: {} });
    drainer.start();
    try {
      while (claim.mock.calls.length === 0) {
        await Bun.sleep(1);
      }
      expect(readLogs()).toEqual([]);
    } finally {
      await drainer.stop();
    }
  });
  it("should claim nothing when it drains no tables", async () => {
    const { connection } = connectionWith();
    const { drainer, claim } = drainerOver({ connection, batches: {}, tables: [] });

    expect(await drainer.drainOnce()).toBe(false);
    expect(claim).not.toHaveBeenCalled();
  });

  it("should keep draining when the memory of the state Redis cannot be read", async () => {
    const readLogs = recordLogs();
    const { connection } = connectionWith();
    const { drainer, claim } = drainerOver({
      connection,
      batches: {},
      redis: { send: vi.fn<QueueRedis["send"]>(() => Promise.reject(new Error("timeout"))) },
    });
    drainer.start();
    try {
      while (claim.mock.calls.length === 0) {
        await Bun.sleep(1);
      }
      expect(readLogs().map((record) => record["msg"])).toEqual([
        "Reading the memory of the state Redis failed",
      ]);
    } finally {
      await drainer.stop();
    }
  });

  it("should log a failed pass and keep draining", async () => {
    const readLogs = recordLogs();
    const { connection } = connectionWith();
    const { drainer, claim } = drainerOver({ connection, batches: {} });
    claim.mockRejectedValueOnce(new Error("redis down"));
    drainer.start();
    try {
      while (claim.mock.calls.length < 2) {
        await Bun.sleep(1);
      }
      expect(readLogs().map((record) => record["msg"])).toEqual(["Drain pass failed"]);
    } finally {
      await drainer.stop();
    }
  });

  it("should run one drain loop when it is started twice", async () => {
    const redis = { send: vi.fn<QueueRedis["send"]>(() => Promise.resolve(memoryInfo())) };
    const { connection } = connectionWith();
    const { drainer, claim } = drainerOver({ connection, batches: {}, redis });
    drainer.start();
    drainer.start();
    try {
      while (claim.mock.calls.length === 0) {
        await Bun.sleep(1);
      }
      expect(redis.send).toHaveBeenCalledOnce();
    } finally {
      await drainer.stop();
    }
  });

  it("should sleep until the first paused table resumes once every table is paused", async () => {
    const { connection } = unreachable();
    const { drainer, claim } = drainerOver({
      connection,
      batches: { logs: [batchOf([entry(1, 1)])] },
    });
    const drainOnce = vi.spyOn(drainer, "drainOnce");
    drainer.start();
    try {
      while (claim.mock.calls.length === 0) {
        await Bun.sleep(1);
      }
      await Bun.sleep(50);
      expect(drainOnce).toHaveBeenCalledTimes(2);
    } finally {
      await drainer.stop();
    }
  });

  it("should leave a claimed batch untouched when the drainer stops while claiming it", async () => {
    const { connection, insert } = connectionWith();
    const { drainer, claim, settle } = drainerOver({ connection, batches: {} });
    const claimed = Promise.withResolvers<QueueBatch | undefined>();
    claim.mockReturnValueOnce(claimed.promise);
    drainer.start();
    while (claim.mock.calls.length === 0) {
      await Bun.sleep(1);
    }
    const stopping = drainer.stop();
    claimed.resolve(batchOf([entry(1, 1)]));
    await stopping;
    expect(insert).not.toHaveBeenCalled();
    expect(settle).not.toHaveBeenCalled();
  });

  it("should leave a batch unsettled when shutdown aborts the preparation of its rows", async () => {
    const { connection, insert } = connectionWith();
    const started = Promise.withResolvers<void>();
    const { drainer, settle } = drainerOver({
      connection,
      tables: ["intake"],
      batches: { intake: [batchOf([entry(1, 1)])] },
      config: { shutdownMs: 10 },
      prepare: (_rows, signal) => {
        started.resolve();
        return new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), { once: true });
        });
      },
    });
    drainer.start();
    await started.promise;
    await drainer.stop();
    await Bun.sleep(1);
    expect(insert).not.toHaveBeenCalled();
    expect(settle).not.toHaveBeenCalled();
  });
});
