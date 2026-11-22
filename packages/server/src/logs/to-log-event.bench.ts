import { expect, test } from "vite-plus/test";
import { z } from "zod";

import type { LogEvent } from "../otlp";
import { serializeLog } from "./serialize-log";
import { toLogEvent } from "./to-log-event";

const ROWS = 5000;

const logs = Array.from({ length: ROWS }, (_, index): LogEvent => {
  const timestamp = `2026-10-01T00:${String(Math.floor(index / 60) % 60).padStart(2, "0")}:${String(index % 60).padStart(2, "0")}.000000Z`;
  const isTraced = index % 4 !== 0;

  return {
    id: index.toString(16).padStart(26, "0"),
    projectId: "01KA0000000000000000000000",
    timestamp,
    observedAt: timestamp,
    severity: index % 20 === 0 ? "error" : "info",
    severityNumber: index % 20 === 0 ? 17 : 9,
    body: `order ${index} accepted for customer ${index % 400} in 120 ms`,
    environment: "production",
    serviceName: "checkout",
    platform: "server",
    traceId: isTraced ? index.toString(16).padStart(32, "0") : null,
    spanId: isTraced ? index.toString(16).padStart(16, "0") : null,
    scopeName: index % 2 === 0 ? "orders" : null,
    attributes: {
      "code.file.path": "/app/src/orders/accept-order.ts",
      "code.function.name": "acceptOrder",
      "code.line.number": "48",
      "http.request.method": "POST",
      "http.route": "/orders",
      "order.id": String(index),
      "order.total": "49.99",
      "thread.id": String(index % 16),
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
  };
});

const rows = logs
  .map((log) => JSON.stringify(serializeLog(log)))
  .map((line) => z.record(z.string(), z.unknown()).parse(JSON.parse(line)));

test("should read a page of 5,000 log rows from ClickHouse", async ({ bench }) => {
  let read = 0;

  await bench("toLogEvent", () => {
    read += rows.map((row) => toLogEvent(row)).length;
  }).run();

  expect(read % ROWS).toBe(0);
  expect(read).toBeGreaterThan(0);
});
