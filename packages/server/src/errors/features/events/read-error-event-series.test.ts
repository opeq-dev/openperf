import { describe, expect, it } from "vite-plus/test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { readErrorEventSeries } from "./read-error-event-series";

const filter = { from: "2026-10-08T00:00:00.000Z", to: "2026-10-15T00:00:00.000Z" };

describe("readErrorEventSeries", () => {
  it("should count events, regressed and unhandled per bucket and total the window", async () => {
    const { context, reads } = createTestTelemetryContext(() => [
      {
        timestamp: "2026-10-08 00:00:00.000000",
        count: "23",
        regressed: "4",
        unhandled: "9",
      },
      {
        timestamp: "2026-10-09 00:00:00.000000",
        count: "7",
        regressed: "2",
        unhandled: "0",
      },
    ]);

    const series = await readErrorEventSeries({
      context,
      projectIds: ["web"],
      buckets: 48,
      filter: { ...filter, status: ["unresolved"] },
    });

    expect(series.buckets).toMatchObject([
      { count: 23, regressed: 4, unhandled: 9 },
      { count: 7, regressed: 2, unhandled: 0 },
    ]);
    expect(series.total).toBe(30);
    expect(reads.every((read) => read.sql.includes("status IN"))).toBe(true);
  });

  it("should read nothing when no project or release is in scope", async () => {
    const { context, reads } = createTestTelemetryContext(() => []);

    expect(
      await readErrorEventSeries({
        context,
        projectIds: ["web"],
        buckets: 48,
        filter: { ...filter, release: [] },
      }),
    ).toMatchObject({ buckets: [], total: 0 });
    expect(reads).toHaveLength(0);
  });
});
