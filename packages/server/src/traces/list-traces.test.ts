import { describe, expect, it } from "vite-plus/test";

import { decodeCursor, encodeCursor, type Row } from "../platform/clickhouse";
import { createTestTelemetryContext } from "../platform/clickhouse/libs/testing";
import { listTraces } from "./list-traces";

const filter = { from: "2026-10-05T00:00:00.000Z", to: "2026-10-06T00:00:00.000Z" };

const keyRow = (traceId: string, firstStart: string): Row => ({
  trace_id: traceId,
  first_start: firstStart,
  cursor_us: String(Date.parse(firstStart) * 1000),
});

const summaryRow = (traceId: string): Row => ({
  root_project_id: "web",
  project_ids: ["web", "api"],
  trace_id: traceId,
  transaction: "GET /checkout",
  root_name: "GET /checkout",
  root_op: "http.server",
  environment: "production",
  platform: "server",
  start_time: "2026-10-05T10:00:00.000000Z",
  duration_us: "1500",
  status: "error",
  span_count: "4",
  error_count: "1",
});

const setup = (steps: Row[][], summaries: Row[] = []) =>
  createTestTelemetryContext(({ sql }) =>
    sql.includes("WITH grouped AS") ? summaries : (steps.shift() ?? []),
  );

const keyReads = (reads: ReturnType<typeof setup>["reads"]) =>
  reads.filter((read) => !read.sql.includes("WITH grouped AS"));

describe("listTraces", () => {
  it("should not query anything without projects", async () => {
    const { context, reads } = setup([]);
    expect(await listTraces({ context, projectIds: [], filter, limit: 20 })).toEqual({
      data: [],
      nextCursor: null,
    });
    expect(reads).toEqual([]);
  });

  it("should report the trace duration in milliseconds", async () => {
    const { context } = setup([[keyRow("t1", "2026-10-05T21:00:00.000Z")]], [summaryRow("t1")]);
    const result = await listTraces({ context, projectIds: ["web"], filter, limit: 1 });
    expect(result.data[0]?.durationMs).toBe(1.5);
  });

  it("should stop at the newest day once it fills the page and point the cursor at its last trace", async () => {
    const { context, reads } = setup(
      [
        [
          keyRow("t3", "2026-10-05T23:00:00.000Z"),
          keyRow("t2", "2026-10-05T22:00:00.000Z"),
          keyRow("t1", "2026-10-05T21:00:00.000Z"),
        ],
      ],
      [summaryRow("t3"), summaryRow("t2")],
    );
    const result = await listTraces({ context, projectIds: ["web"], filter, limit: 2 });
    expect(result.data.map((trace) => trace.traceId)).toEqual(["t3", "t2"]);
    expect(keyReads(reads)).toHaveLength(1);
    expect(decodeCursor(result.nextCursor ?? "")).toEqual({
      us: BigInt(Date.parse("2026-10-05T22:00:00.000Z") * 1000),
      id: "t2",
    });
  });

  it("should read the whole organization and keep the traces that touch the selected projects", async () => {
    const { context, reads } = setup(
      [[keyRow("t1", "2026-10-05T21:00:00.000Z")]],
      [summaryRow("t1")],
    );
    const result = await listTraces({
      context,
      projectIds: ["web", "api"],
      filter: { ...filter, projectIds: ["api"] },
      limit: 1,
    });
    expect(result.data[0]).toMatchObject({ projectId: "web", projectIds: ["web", "api"] });
    expect(keyReads(reads)[0]?.parameters).toMatchObject({
      projectIds: ["web", "api"],
      selectedProjectIds: ["api"],
    });
  });

  it("should walk to older days until the page is full", async () => {
    const { context, reads } = setup(
      [[keyRow("t2", "2026-10-06T00:00:00.000Z")], [keyRow("t1", "2026-10-05T09:00:00.000Z")]],
      [summaryRow("t2"), summaryRow("t1")],
    );
    const result = await listTraces({ context, projectIds: ["web"], filter, limit: 5 });
    expect(
      keyReads(reads).map((read) => [read.parameters?.stepFrom, read.parameters?.stepTo]),
    ).toEqual([
      ["2026-10-06", "2026-10-06"],
      ["2026-10-05", "2026-10-05"],
    ]);
    expect(keyReads(reads)[1]?.parameters).toMatchObject({ limit: 5 });
    expect(result.nextCursor).toBeNull();
  });

  it("should continue strictly after the cursor", async () => {
    const { context, reads } = setup([[]]);
    const cursor = encodeCursor({
      us: BigInt(Date.parse("2026-10-05T12:00:00.000Z") * 1000),
      id: "t9",
    });
    expect(await listTraces({ context, projectIds: ["web"], filter, limit: 2, cursor })).toEqual({
      data: [],
      nextCursor: null,
    });
    expect(keyReads(reads)[0]?.parameters).toMatchObject({
      stepTo: "2026-10-05",
      cursorTrace: "t9",
      cursorUs: String(Date.parse("2026-10-05T12:00:00.000Z") * 1000),
    });
    expect(reads.some((read) => read.sql.includes("WITH grouped AS"))).toBe(false);
  });
});
