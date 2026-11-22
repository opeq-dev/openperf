import { expect, test } from "vite-plus/test";
import { z } from "zod";

import type { Span } from "../otlp";
import { serializeSpan } from "./serialize-span";
import { toSpan } from "./to-span";

const ROWS = 5000;
const SPANS_PER_TRACE = 100;

const spans = Array.from({ length: ROWS }, (_, index): Span => {
  const traceId = Math.floor(index / SPANS_PER_TRACE)
    .toString(16)
    .padStart(32, "0");
  const segmentId = (index - (index % SPANS_PER_TRACE)).toString(16).padStart(16, "0");
  const isRoot = index % SPANS_PER_TRACE === 0;
  const isQuery = index % 2 === 1;
  const startTime = `2026-10-01T00:00:${String(index % 60).padStart(2, "0")}.000000Z`;

  return {
    projectId: "01KA0000000000000000000000",
    traceId,
    spanId: index.toString(16).padStart(16, "0"),
    parentSpanId: isRoot ? null : segmentId,
    segmentId,
    segmentTransaction: "GET /orders/:id",
    segmentOp: "http.server",
    isRoot,
    isTransaction: isRoot,
    transaction: "GET /orders/:id",
    name: isQuery ? "SELECT orders" : "GET /orders/:id",
    op: isQuery ? "db" : "http.server",
    category: isQuery ? "db" : "",
    description: isQuery ? "SELECT id, total, status FROM orders WHERE customer_id = ?" : "",
    serverAddress: isQuery ? "db.internal" : "",
    kind: isQuery ? "client" : "server",
    status: index % 10 === 0 ? "error" : "ok",
    statusMessage: index % 10 === 0 ? "upstream request timed out" : null,
    startTime,
    endTime: startTime.replace(".000000Z", ".120000Z"),
    durationNs: 120_000_000,
    environment: "production",
    serviceName: "checkout",
    platform: "server",
    httpMethod: isQuery ? null : "GET",
    httpRoute: isQuery ? null : "/orders/:id",
    httpStatusCode: isQuery ? null : 200,
    dbSystem: isQuery ? "postgresql" : null,
    urlPath: isQuery ? null : `/orders/${index}`,
    userId: `user-${index % 40}`,
    measurements: isRoot ? { "http.response.body.size": 5120 } : {},
    attributes: isQuery
      ? {
          "db.collection.name": "orders",
          "db.namespace": "shop",
          "db.operation.name": "SELECT",
          "db.query.text": "SELECT id, total, status FROM orders WHERE customer_id = ?",
          "db.system.name": "postgresql",
          "network.peer.address": "10.0.4.17",
          "network.peer.port": "5432",
          "server.address": "db.internal",
          "server.port": "5432",
          "thread.id": String(index % 16),
        }
      : {
          "http.request.method": "GET",
          "http.response.status_code": "200",
          "http.route": "/orders/:id",
          "url.path": `/orders/${index}`,
          "user_agent.original": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
        },
    resourceAttributes: {
      "deployment.environment.name": "production",
      "host.name": `checkout-${index % 8}`,
      "process.pid": "4821",
      "process.runtime.name": "nodejs",
      "process.runtime.version": "24.1.0",
      "service.name": "checkout",
      "service.version": "1.4.0",
      "telemetry.sdk.language": "nodejs",
    },
    events:
      index % 10 === 0
        ? [
            {
              name: "exception",
              timestamp: startTime,
              attributes: {
                "exception.message": "upstream request timed out",
                "exception.type": "TimeoutError",
              },
            },
            {
              name: "retry",
              timestamp: startTime,
              attributes: { "retry.attempt": "2", "retry.delay_ms": "250" },
            },
          ]
        : [],
  };
});

const rows = spans
  .map((span) => JSON.stringify(serializeSpan(span)))
  .map((line) => z.record(z.string(), z.unknown()).parse(JSON.parse(line)));

test("should read a trace of 5,000 span rows from ClickHouse", async ({ bench }) => {
  let read = 0;

  await bench("toSpan", () => {
    read += rows.map((row) => toSpan(row)).length;
  }).run();

  expect(read % ROWS).toBe(0);
  expect(read).toBeGreaterThan(0);
});
