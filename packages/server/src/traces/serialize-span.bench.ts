import { expect, test } from "vite-plus/test";

import type { Span } from "../otlp";
import { serializeSpan } from "./serialize-span";

const spans = Array.from({ length: 500 }, (_, index): Span => ({
  projectId: "01KA0000000000000000000000",
  traceId: index.toString(16).padStart(32, "0"),
  spanId: index.toString(16).padStart(16, "0"),
  parentSpanId: null,
  segmentId: index.toString(16).padStart(16, "0"),
  segmentTransaction: "GET /orders/:id",
  segmentOp: "http.server",
  isRoot: true,
  isTransaction: true,
  transaction: "GET /orders/:id",
  name: "GET /orders/:id",
  op: "http.server",
  category: "",
  description: "",
  serverAddress: "",
  kind: "server",
  status: "ok",
  statusMessage: null,
  startTime: "2026-10-01T00:00:00.000000Z",
  endTime: "2026-10-01T00:00:00.120000Z",
  durationNs: 120_000_000,
  environment: "production",
  serviceName: "checkout",
  platform: "server",
  httpMethod: "GET",
  httpRoute: "/orders/:id",
  httpStatusCode: 200,
  dbSystem: null,
  urlPath: `/orders/${index}`,
  userId: `user-${index % 40}`,
  measurements: {},
  attributes: {
    "http.request.method": "GET",
    "http.response.status_code": "200",
    "http.route": "/orders/:id",
    "url.path": `/orders/${index}`,
    "user_agent.original": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
  },
  resourceAttributes: {
    "deployment.environment.name": "production",
    "service.name": "checkout",
    "service.version": "1.4.0",
    "telemetry.sdk.language": "nodejs",
  },
  events: [],
}));

test("should serialize a batch of 500 spans into queue rows", async ({ bench }) => {
  let length = 0;

  await bench("serializeSpan", () => {
    length += spans.map((span) => JSON.stringify(serializeSpan(span))).join(",").length;
  }).run();

  expect(length).toBeGreaterThan(0);
});
