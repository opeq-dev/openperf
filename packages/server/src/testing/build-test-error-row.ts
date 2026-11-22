import type { Row } from "../platform/clickhouse";

export const buildTestErrorRow = (overrides: Row = {}): Row => ({
  id: "sample",
  project_id: "web",
  fingerprint: "f1",
  timestamp: "2026-10-05T22:00:00.000000Z",
  environment: "production",
  platform: "browser",
  level: "error",
  handled: "unhandled",
  type: "TypeError",
  message: "boom",
  culprit: "",
  stack: "",
  raw_stack: "",
  transaction: "/checkout",
  trace_id: "",
  span_id: "",
  user_id: "",
  attributes: {},
  resource_attributes: {},
  ...overrides,
});
