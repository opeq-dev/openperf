import { describe, expect, it } from "vite-plus/test";

import { readEndpointResults } from "./read-endpoint-results";

const toTrend = (count: number) => ({ values: { count, med: 4, "p(95)": 9, "p(99)": 12 } });

describe("readEndpointResults", () => {
  it("should pair each endpoint with its failures and skip other metrics", () => {
    expect(
      readEndpointResults({
        load_api_duration_traces_list: toTrend(40),
        load_api_duration_error_detail: toTrend(30),
        load_api_failed_traces_list: { values: { count: 3 } },
        http_req_duration: toTrend(70),
      }),
    ).toEqual([
      { name: "error detail", requests: 30, failed: 0, latencyMs: { p50: 4, p95: 9, p99: 12 } },
      { name: "traces list", requests: 40, failed: 3, latencyMs: { p50: 4, p95: 9, p99: 12 } },
    ]);
  });
});
