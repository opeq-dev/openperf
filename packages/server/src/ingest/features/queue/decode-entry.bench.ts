import { expect, test } from "vite-plus/test";

import { buildTestSpanRow } from "../../../testing";
import { decodeEntry } from "./decode-entry";

const ENTRIES = 256;
const ROWS_PER_ENTRY = 10;

const entries = Array.from({ length: ENTRIES }, (_, entry) => {
  const rows = Array.from({ length: ROWS_PER_ENTRY }, (__, row) =>
    JSON.stringify(
      buildTestSpanRow({
        project_id: "01KA0000000000000000000000",
        trace_id: entry.toString(16).padStart(32, "0"),
        span_id: (entry * ROWS_PER_ENTRY + row).toString(16).padStart(16, "0"),
        segment_id: (entry * ROWS_PER_ENTRY).toString(16).padStart(16, "0"),
        segment_transaction: "GET /orders/:id",
        segment_op: "http.server",
        transaction: "GET /orders/:id",
        name: "GET /orders/:id",
        duration_ns: 120_000_000,
        service_name: "checkout",
        http_route: "/orders/:id",
        http_status_code: 200,
        url_path: `/orders/${entry}`,
        user_id: `user-${entry % 40}`,
        attributes: {
          "http.request.method": "GET",
          "http.response.status_code": "200",
          "http.route": "/orders/:id",
          "url.path": `/orders/${entry}`,
          "user_agent.original": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
        },
        resource_attributes: {
          "deployment.environment.name": "production",
          "service.name": "checkout",
          "service.version": "1.4.0",
          "telemetry.sdk.language": "nodejs",
        },
      }),
    ),
  );

  return `{"enqueuedAt":${1_790_000_000_000 + entry},"rows":[${rows.join(",")}]}`;
});

test("should decode a drained batch of 256 queue entries", async ({ bench }) => {
  let rows = 0;

  await bench("decodeEntry", () => {
    rows += entries.flatMap((entry) => decodeEntry(entry).rows).length;
  }).run();

  expect(rows % (ENTRIES * ROWS_PER_ENTRY)).toBe(0);
  expect(rows).toBeGreaterThan(0);
});
