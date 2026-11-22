import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../platform/clickhouse";
import { createTestTelemetryContext } from "../platform/clickhouse/libs/testing";
import { listLogs } from "./list-logs";

const logRow = (id: string, timestamp: string): Row => ({
  id,
  project_id: "web",
  timestamp,
  observed_at: timestamp,
  severity: "error",
  severity_number: 17,
  body: "payment failed",
  environment: "production",
  service_name: "api",
  platform: "server",
  trace_id: "",
  span_id: "",
  scope_name: "",
  attributes: {},
  resource_attributes: {},
  cursor_us: "1791237600000000",
});

const rows = [
  logRow("b", "2026-10-05T10:00:01.000000Z"),
  logRow("a", "2026-10-05T10:00:00.000000Z"),
];

const filter = {
  from: "2026-10-05T00:00:00.000Z",
  to: "2026-10-06T00:00:00.000Z",
  severity: ["error" as const],
  message: "Payment",
};

const respondById = () =>
  createTestTelemetryContext(({ parameters }) => {
    const ids = parameters?.ids;

    return Array.isArray(ids) ? rows.filter((row) => ids.includes(String(row.id))) : rows;
  });

describe("listLogs", () => {
  it("should map a page of logs and hand back a cursor when more remain", async () => {
    const { context } = respondById();
    const page = await listLogs({ context, projectIds: ["web"], filter, limit: 1 });
    expect(page.data).toHaveLength(1);
    expect(page.data[0]).toMatchObject({ id: "b", severity: "error", traceId: null });
    expect(page.nextCursor).not.toBeNull();
  });
});
