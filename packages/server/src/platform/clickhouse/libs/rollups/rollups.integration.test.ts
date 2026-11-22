import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { buildTestErrorRow, buildTestSpanRow, createTestClickhouse } from "../../../../testing";
import type { Row } from "../../clickhouse-connection";
import {
  browserPagesHourly,
  dependencyCallersHourly,
  dependencyHourly,
  errorGroupStatsHourly,
  spanOpsHourly,
  transactionsHourly,
  transactionStatsHourly,
} from "./constants";
import type { Rollup } from "./types";

const clickhouse = createTestClickhouse();
const projectId = `rollups-${crypto.randomUUID()}`;
const base = Math.floor(Date.now() / 3_600_000) * 3_600_000 - 6 * 3_600_000;

const at = (minutes: number) => new Date(base + minutes * 60_000).toISOString();

const span = (minutes: number, overrides: Row) =>
  buildTestSpanRow({
    project_id: projectId,
    start_time: at(minutes),
    end_time: at(minutes),
    ...overrides,
  });

const serverSpans = [0, 50, 70, 130, 135, 200].flatMap((minutes, index) => {
  const traceId = `trace-${index}`;
  const segment = {
    trace_id: traceId,
    segment_id: `segment-${index}`,
    segment_transaction: index % 2 === 0 ? "GET /items" : "POST /orders",
    segment_op: "http.server",
  };

  return [
    span(minutes, {
      ...segment,
      span_id: `root-${index}`,
      transaction: segment.segment_transaction,
      status: index === 3 ? "error" : "ok",
      duration_ns: String(([450, 600, 1900, 2500, 300, 1200].at(index) ?? 0) * 1_000_000),
      http_status_code: [200, 201, 302, 500, 404, 200].at(index),
      user_id: index % 3 === 0 ? "" : `user-${index % 2}`,
      environment: index === 5 ? "staging" : "production",
    }),
    span(minutes, {
      ...segment,
      span_id: `db-${index}`,
      is_root: false,
      is_transaction: false,
      op: "db.query",
      category: "db",
      description: index % 2 === 0 ? "SELECT * FROM items WHERE id = ?" : "INSERT INTO orders",
      db_system: "postgresql",
      status: index === 4 ? "error" : "ok",
      duration_ns: String((index + 2) * 7_000_000),
    }),
    span(minutes, {
      ...segment,
      span_id: `http-${index}`,
      is_root: false,
      is_transaction: false,
      op: "http.client",
      category: "http",
      description: "GET /v1/prices",
      server_address: index % 2 === 0 ? "prices.internal" : "api.stripe.com",
      http_status_code: [200, 503, 404, 200, 301, 200].at(index),
      status: index === 1 ? "error" : "ok",
      duration_ns: String((index + 3) * 11_000_000),
    }),
    span(minutes, {
      ...segment,
      span_id: `fn-${index}`,
      is_root: false,
      is_transaction: false,
      op: "function",
      duration_ns: String((index + 1) * 2_000_000),
    }),
  ];
});

const browserSpans = [10, 65, 140].flatMap((minutes, index) => [
  span(minutes, {
    trace_id: `page-${index}`,
    span_id: `pageload-${index}`,
    segment_id: `pageload-${index}`,
    platform: "browser",
    op: "pageload",
    transaction: index === 2 ? "/checkout" : "/",
    duration_ns: String((index + 1) * 900_000_000),
    user_id: `visitor-${index}`,
    measurements: { lcp: 1800 + index * 1500, fcp: 900 + index * 1200, ttfb: 300 + index * 700 },
  }),
  span(minutes, {
    trace_id: `page-${index}`,
    span_id: `vitals-${index}`,
    is_transaction: false,
    is_root: false,
    platform: "browser",
    op: "web.vitals",
    transaction: index === 2 ? "/checkout" : "/",
    measurements: { cls: 0.05 + index * 0.15, inp: 120 + index * 250 },
  }),
  span(minutes, {
    trace_id: `page-${index}`,
    span_id: `fetch-${index}`,
    segment_id: `pageload-${index}`,
    segment_transaction: index === 2 ? "/checkout" : "/",
    segment_op: "pageload",
    is_transaction: false,
    is_root: false,
    platform: "browser",
    op: "http.client",
    category: "http",
    description: "GET /api/cart",
    server_address: "shop.example.com",
    http_status_code: index === 1 ? 500 : 200,
    status: index === 1 ? "error" : "ok",
  }),
]);

const errors = [5, 55, 61, 125, 190].map((minutes, index) =>
  buildTestErrorRow({
    id: `error-${index}`,
    project_id: projectId,
    fingerprint: index % 2 === 0 ? "f1" : "f2",
    timestamp: at(minutes),
    user_id: index === 3 ? "" : `user-${index % 2}`,
    resource_attributes: { "service.version": index < 2 ? "1.0.0" : "1.1.0" },
  }),
);

const toMerge = (type: string) => {
  const simple = /^SimpleAggregateFunction\((\w+),/u.exec(type);

  if (simple) {
    return simple[1];
  }

  const state = /^AggregateFunction\((\w+)(\([^)]*\))?,/u.exec(type);
  return `${state?.[1]}Merge${state?.[2] ?? ""}`;
};

const readTableColumns = (table: string) =>
  clickhouse.read<{ name: string; type: string }>(
    `SELECT name, type FROM system.columns
     WHERE database = currentDatabase() AND table = {table:String} AND name != 'hour'
     ORDER BY position`,
    { table },
  );

const compare = async (rollup: Rollup) => {
  const columns = await readTableColumns(rollup.table);
  const keys = columns.filter((column) => rollup.columns[column.name] === column.name);
  const dimensions = keys.map((column) => column.name).join(", ");
  const merged = columns
    .filter((column) => rollup.columns[column.name] !== column.name)
    .map((column) => `${toMerge(column.type)}(${column.name}) AS ${column.name}`)
    .join(", ");
  const finalize = (source: string) =>
    clickhouse.read(
      `SELECT ${dimensions}, ${merged} FROM ${source}
       WHERE project_id = {projectId:String}
       GROUP BY ${dimensions}
       ORDER BY ${dimensions}`,
      { projectId },
    );

  return {
    columns: columns.map((column) => column.name),
    stored: await finalize(rollup.table),
    computed: await finalize(`(
      SELECT ${Object.entries(rollup.columns)
        .map(([name, expression]) => `${expression} AS ${name}`)
        .join(", ")}
      FROM ${rollup.source}
      WHERE ${rollup.filter ?? "true"}
      GROUP BY toStartOfHour(${rollup.time}), ${dimensions}
    )`),
  };
};

beforeAll(async () => {
  const spans = [...serverSpans, ...browserSpans];
  await clickhouse.insert({ table: "spans", columns: Object.keys(spans[0] ?? {}), values: spans });
  await clickhouse.insert({
    table: "error_events",
    columns: Object.keys(errors[0] ?? {}),
    values: errors,
  });
});

afterAll(() => clickhouse.close());

describe("rollups", () => {
  it.each([
    transactionsHourly,
    transactionStatsHourly,
    dependencyHourly,
    dependencyCallersHourly,
    spanOpsHourly,
    browserPagesHourly,
    errorGroupStatsHourly,
  ])("should keep $table equal to its raw definition", async (rollup) => {
    const { columns, stored, computed } = await compare(rollup);

    expect(columns.toSorted()).toEqual(Object.keys(rollup.columns).toSorted());
    expect(stored.length).toBeGreaterThan(0);
    expect(stored).toEqual(computed);
  });
});
