import { describe, expect, it } from "vite-plus/test";

import { toReleaseMetrics } from "./to-release-metrics";

describe("toReleaseMetrics", () => {
  it("should combine error and transaction rollups into one window", () => {
    expect(
      toReleaseMetrics({
        errors: {
          errors: "12",
          issues: "3",
          users: "4",
          first_seen: "2026-09-20T10:00:00.000000Z",
          last_seen: "2026-09-21T09:00:00.000000Z",
        },
        transactions: {
          transactions: "200",
          failed: "10",
          users: "50",
          durations: [1_000_000, 5_000_000],
          first_seen: "2026-09-20T09:00:00.000000Z",
          last_seen: "2026-09-21T10:00:00.000000Z",
        },
      }),
    ).toEqual({
      errors: 12,
      issues: 3,
      affectedUsers: 4,
      transactions: 200,
      failed: 10,
      users: 50,
      p50Ns: 1_000_000,
      p95Ns: 5_000_000,
      firstSeenAt: "2026-09-20T09:00:00.000000Z",
      lastSeenAt: "2026-09-21T10:00:00.000000Z",
    });
  });

  it("should report empty metrics when the version has no telemetry", () => {
    expect(toReleaseMetrics({ errors: undefined, transactions: undefined })).toMatchObject({
      errors: 0,
      transactions: 0,
      p95Ns: null,
      firstSeenAt: null,
      lastSeenAt: null,
    });
  });
});
