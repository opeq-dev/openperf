import { describe, expect, it } from "bun:test";

import { type LogEvent, logEvent } from "../otlp";
import { toRow } from "../platform/clickhouse";
import { serializeLog } from "./serialize-log";

const value: LogEvent = {
  id: "01KB0000000000000000000000",
  projectId: "web",
  timestamp: "2026-10-01T00:00:00.000000Z",
  observedAt: "2026-10-01T00:00:00.100000Z",
  severity: "info",
  severityNumber: 9,
  body: "order placed",
  environment: "production",
  platform: "server",
  traceId: "trace",
  spanId: "span",
  scopeName: "checkout",
  attributes: { "order.id": "42" },
  resourceAttributes: { "service.name": "checkout" },
};

describe("serializeLog", () => {
  it("should write every column of the log schema in its order", () => {
    expect(Object.keys(serializeLog(value, value.projectId))).toEqual(
      Object.keys(toRow(logEvent, value)),
    );
  });

  it("should write the same row as the log schema", () => {
    expect(toRow(logEvent, value)).toStrictEqual(serializeLog(value, value.projectId));
  });

  it("should write missing ids and scope as empty text", () => {
    expect(
      serializeLog({ ...value, traceId: null, spanId: null, scopeName: null }, value.projectId),
    ).toMatchObject({
      trace_id: "",
      span_id: "",
      scope_name: "",
    });
  });
});
