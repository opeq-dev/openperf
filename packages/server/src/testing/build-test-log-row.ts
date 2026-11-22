import type { Row } from "../platform/clickhouse";

export const buildTestLogRow = (overrides: Row = {}): Row => ({
  id: "log",
  project_id: "web",
  timestamp: "2026-10-01T00:00:01.000000Z",
  observed_at: "2026-10-01T00:00:01.000000Z",
  severity: "info",
  severity_number: 9,
  body: "request finished",
  environment: "production",
  service_name: "web",
  platform: "server",
  trace_id: "trace",
  span_id: "",
  scope_name: "",
  attributes: {},
  resource_attributes: {},
  ...overrides,
});
