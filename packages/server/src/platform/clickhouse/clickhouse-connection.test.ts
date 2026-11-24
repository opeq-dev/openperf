import { beforeEach, describe, expect, it, mock } from "bun:test";

import * as clickhouseClient from "@clickhouse/client";

interface QueryResult {
  json(): Promise<{ data: unknown[] }>;
}

const client = {
  ping: mock<() => Promise<{ success: boolean }>>(),
  query: mock<() => Promise<QueryResult>>(),
  insert: mock<(params: { clickhouse_settings: Record<string, unknown> }) => Promise<void>>(() =>
    Promise.resolve(),
  ),
};

await mock.module("@clickhouse/client", () => ({
  ...clickhouseClient,
  createClient: () => client,
}));

const { ClickhouseConnection } = await import("./clickhouse-connection");

const resultOf = (data: unknown[]): QueryResult => ({ json: () => Promise.resolve({ data }) });

const createConnection = (maxConcurrentReads?: number) =>
  new ClickhouseConnection({
    url: "http://localhost:8123",
    database: "openperf",
    username: "default",
    password: "",
    limits: {
      externalGroupByBytes: 1,
      externalSortBytes: 1,
      maxConcurrentReads,
      maxExecutionTime: 60,
      maxMemoryUsage: 1,
    },
  });

const insertLogs = (params: { background?: boolean; deduplicationToken?: string } = {}) =>
  createConnection().insert({ table: "logs", columns: ["id"], values: [{ id: "1" }], ...params });

describe("ClickhouseConnection", () => {
  beforeEach(() => {
    client.ping.mockReset();
    client.query.mockReset();
    client.insert.mockClear();
  });

  it("should wait for a free slot when reads exceed the concurrency limit", async () => {
    const pending: (() => void)[] = [];
    client.query.mockImplementation(
      () =>
        new Promise((resolve) => {
          pending.push(() => resolve(resultOf([])));
        }),
    );
    const connection = createConnection(1);
    const reads = [connection.read("SELECT 1"), connection.read("SELECT 2")];
    while (pending.length === 0) {
      await Bun.sleep(1);
    }
    await Promise.resolve();
    expect(client.query).toHaveBeenCalledTimes(1);
    pending[0]?.();
    while (pending.length < 2) {
      await Bun.sleep(1);
    }
    pending[1]?.();
    await expect(Promise.all(reads)).resolves.toEqual([[], []]);
  });

  it("should release the read slot when a read throws", async () => {
    client.query
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(resultOf([{ id: 1 }]));
    const connection = createConnection(1);
    await expect(connection.read("SELECT 1")).rejects.toThrow("timeout");
    await expect(connection.read("SELECT 1")).resolves.toEqual([{ id: 1 }]);
  });

  it("should skip the insert when there are no columns", async () => {
    await createConnection().insert({ table: "logs", columns: [], values: [{ id: "1" }] });
    expect(client.insert).not.toHaveBeenCalled();
  });

  it("should throw when the ping fails", async () => {
    client.ping.mockResolvedValue({ success: false });
    await expect(createConnection().ping(new AbortController().signal)).rejects.toThrow(
      "ClickHouse health check failed",
    );
  });

  it.each([
    { background: true, settings: { async_insert: 1, wait_for_async_insert: 0 } },
    {
      background: false,
      settings: {
        async_insert: 0,
        deduplicate_blocks_in_dependent_materialized_views: 1,
        parallel_view_processing: 1,
      },
    },
  ])(
    "should apply insert settings when background is $background",
    async ({ background, settings }) => {
      await insertLogs({ background });
      expect(client.insert.mock.lastCall?.[0].clickhouse_settings).toMatchObject(settings);
    },
  );

  it("should pass the deduplication token to the insert", async () => {
    await insertLogs({ deduplicationToken: "batch-1" });
    expect(client.insert.mock.lastCall?.[0].clickhouse_settings).toMatchObject({
      insert_deduplication_token: "batch-1",
    });
  });
});
