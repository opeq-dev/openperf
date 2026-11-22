import { describe, expect, it } from "vite-plus/test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { readErrorWindowStats } from "./read-error-window-stats";

describe("readErrorWindowStats", () => {
  it("should compare the window with the previous window of the same length", async () => {
    const { context, reads } = createTestTelemetryContext(() => [
      { total: "120", users: "14", baseline_total: "80" },
    ]);

    expect(
      await readErrorWindowStats({
        context,
        projectId: "web",
        fingerprint: "f1",
        from: "2026-10-08T00:00:00.000Z",
        to: "2026-10-15T00:00:00.000Z",
      }),
    ).toEqual({ events: 120, previousEvents: 80, users: 14 });
    expect(reads[0]?.parameters).toMatchObject({ fingerprint: ["f1"] });
  });

  it("should report zeros when the group has no events in the window", async () => {
    const { context } = createTestTelemetryContext(() => []);

    expect(
      await readErrorWindowStats({
        context,
        projectId: "web",
        fingerprint: "f1",
        from: "2026-10-08T00:00:00.000Z",
        to: "2026-10-15T00:00:00.000Z",
      }),
    ).toEqual({ events: 0, previousEvents: 0, users: 0 });
  });
});
