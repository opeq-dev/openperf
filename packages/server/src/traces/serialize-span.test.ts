import { describe, expect, it } from "bun:test";

import type { Span } from "../otlp";
import { serializeSpan } from "./serialize-span";

const value: Span = {
  projectId: "web",
  traceId: "trace",
  spanId: "span",
  parentSpanId: null,
  segmentId: "span",
  segmentTransaction: "GET /",
  segmentOp: "http.server",
  isRoot: true,
  isTransaction: true,
  transaction: "GET /",
  name: "GET /",
  op: "http.server",
  category: "",
  description: "",
  serverAddress: "",
  kind: "server",
  status: "ok",
  statusMessage: null,
  startTime: "2026-10-01T00:00:00.000Z",
  endTime: "2026-10-01T00:00:01.000Z",
  durationNs: 1_000_000_000,
  environment: "production",
  platform: "server",
  httpMethod: "GET",
  httpRoute: null,
  httpStatusCode: null,
  dbSystem: null,
  urlPath: null,
  userId: null,
  measurements: {},
  attributes: {},
  resourceAttributes: {},
  events: [],
};

describe("serializeSpan", () => {
  it("should write a missing status code as zero and no events as empty text", () => {
    expect(serializeSpan(value)).toMatchObject({
      span_id: "span",
      parent_span_id: "",
      http_status_code: 0,
      events: "",
    });
  });

  it("should write the status code and the events as JSON", () => {
    const events = [{ name: "exception", timestamp: "2026-10-01T00:00:00.500Z", attributes: {} }];

    expect(serializeSpan({ ...value, httpStatusCode: 503, events })).toMatchObject({
      http_status_code: 503,
      events: JSON.stringify(events),
    });
  });
});
