import { describe, expect, it, mock } from "bun:test";

import * as errorsModule from "../errors";
import { TelemetryError } from "../platform/clickhouse";
import { createTestTelemetryContext } from "../platform/clickhouse/libs/testing";
import { createDatabase } from "../platform/postgres";
import { buildTestErrorRow, buildTestLogRow, buildTestSpanRow } from "../testing";

await mock.module("../errors", () => ({
  ...errorsModule,
  findErrorGroupIds: mock<typeof errorsModule.findErrorGroupIds>(() =>
    Promise.resolve(new Map([["web:f1", "group-1"]])),
  ),
}));

const { findTrace } = await import("./find-trace");

const { database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });

interface TraceRows {
  errors?: Record<string, unknown>[];
  errorStats?: TraceStats;
  indexed?: boolean;
  logs?: Record<string, unknown>[];
  logStats?: TraceStats;
  spans?: Record<string, unknown>[];
  spanStats?: TraceStats;
}

interface TraceStats {
  first: string;
  last: string;
  total: string;
}

const bounds = {
  days: "1",
  project_ids: ["web", "api"],
  first_seen: "2026-10-01T00:00:00.500000Z",
  last_seen: "2026-10-01T00:00:03.000000Z",
};

const withStats = (rows: Record<string, unknown>[], stats: TraceStats | undefined) =>
  rows.map((row) => ({
    ...row,
    trace_total: stats?.total,
    trace_first: stats?.first,
    trace_last: stats?.last,
  }));

const setup = ({
  spans = [],
  spanStats,
  errors = [],
  errorStats,
  logs = [],
  logStats,
  indexed = true,
}: TraceRows) =>
  createTestTelemetryContext(({ sql }) => {
    if (sql.includes("FROM trace_index")) {
      return [indexed ? bounds : { days: "0" }];
    }

    if (sql.includes("FROM spans")) {
      return withStats(spans, spanStats);
    }

    if (sql.includes("FROM error_events")) {
      return withStats(errors, errorStats);
    }

    return withStats(logs, logStats);
  });

const request = {
  database,
  projectIds: ["web"],
  traceId: "trace",
  spanLimit: 100,
  logLimit: 100,
  errorLimit: 100,
};

const find = (rows: TraceRows) => findTrace({ ...request, context: setup(rows).context });

describe("findTrace", () => {
  it("should report a trace missing from the trace index as not found", async () => {
    const { context, reads } = setup({ indexed: false });
    await expect(findTrace({ ...request, context })).rejects.toEqual(
      new TelemetryError("not_found", "TRACE_NOT_FOUND", "Trace not found"),
    );
    expect(reads).toHaveLength(1);
  });

  it("should report a trace as not found without reading when no project is in scope", async () => {
    const { context, reads } = setup({});
    await expect(findTrace({ ...request, projectIds: [], context })).rejects.toEqual(
      new TelemetryError("not_found", "TRACE_NOT_FOUND", "Trace not found"),
    );
    expect(reads).toEqual([]);
  });

  it("should report a trace without spans, logs or errors as not found", async () => {
    await expect(find({})).rejects.toEqual(
      new TelemetryError("not_found", "TRACE_NOT_FOUND", "Trace not found"),
    );
  });

  it("should read spans, logs and errors only inside the indexed time range", async () => {
    const { context, reads } = setup({
      spans: [buildTestSpanRow()],
      spanStats: { total: "1", first: bounds.first_seen, last: bounds.last_seen },
    });
    await findTrace({ ...request, context });
    expect(reads.slice(1).map((read) => read.parameters)).toEqual(
      reads
        .slice(1)
        .map(() => expect.objectContaining({ from: bounds.first_seen, to: bounds.last_seen })),
    );
  });

  it("should stretch the trace over its spans, logs and errors", async () => {
    const trace = await find({
      spans: [
        buildTestSpanRow({
          start_time: "2026-10-01T00:00:01.000000Z",
          end_time: "2026-10-01T00:00:02.000000Z",
        }),
      ],
      spanStats: {
        total: "1",
        first: "2026-10-01T00:00:01.000000Z",
        last: "2026-10-01T00:00:02.000000Z",
      },
      logs: [buildTestLogRow()],
      logStats: {
        total: "3",
        first: "2026-10-01T00:00:00.500000Z",
        last: "2026-10-01T00:00:01.500000Z",
      },
      errors: [buildTestErrorRow({ timestamp: "2026-10-01T00:00:03.000000Z" })],
      errorStats: {
        total: "1",
        first: "2026-10-01T00:00:03.000000Z",
        last: "2026-10-01T00:00:03.000000Z",
      },
    });
    expect(trace).toMatchObject({
      startTime: "2026-10-01T00:00:00.500Z",
      endTime: "2026-10-01T00:00:03.000Z",
      durationMs: 2500,
      spanCount: 1,
      errorCount: 1,
      logCount: 3,
      projectIds: ["web", "api"],
    });
  });

  it("should count and time every span and error when the limits cut the lists", async () => {
    const trace = await find({
      spans: [buildTestSpanRow()],
      spanStats: {
        total: "300",
        first: "2026-10-01T00:00:00.500000Z",
        last: "2026-10-01T00:00:09.500000Z",
      },
      errors: [buildTestErrorRow()],
      errorStats: {
        total: "40",
        first: "2026-10-01T00:00:01.000000Z",
        last: "2026-10-01T00:00:12.000000Z",
      },
    });
    expect(trace).toMatchObject({
      startTime: "2026-10-01T00:00:00.500Z",
      endTime: "2026-10-01T00:00:12.000Z",
      spanCount: 300,
      errorCount: 40,
    });
    expect([trace.spans.length, trace.errors.length]).toEqual([1, 1]);
  });

  it("should link each error to its issue", async () => {
    const trace = await find({
      errors: [
        buildTestErrorRow({ id: "e1", fingerprint: "f1" }),
        buildTestErrorRow({ id: "e2", fingerprint: "unknown" }),
      ],
      errorStats: {
        total: "2",
        first: "2026-10-01T00:00:01.000000Z",
        last: "2026-10-01T00:00:01.000000Z",
      },
    });
    expect(trace.errors.map((error) => [error.id, error.groupId])).toEqual([
      ["e1", "group-1"],
      ["e2", null],
    ]);
  });
});
