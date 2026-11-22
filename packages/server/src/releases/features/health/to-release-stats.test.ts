import { describe, expect, it } from "vite-plus/test";

import { toReleaseStats } from "./to-release-stats";

describe("toReleaseStats", () => {
  it("should convert durations to milliseconds", () => {
    expect(
      toReleaseStats({
        newIssues: 0,
        metrics: {
          errors: 0,
          issues: 0,
          affectedUsers: 0,
          transactions: 0,
          failed: 0,
          users: 0,
          p50Ns: 1_500_000,
          p95Ns: null,
          firstSeenAt: null,
          lastSeenAt: null,
        },
      }),
    ).toMatchObject({ p50Ms: 1.5, p95Ms: null });
  });
});
