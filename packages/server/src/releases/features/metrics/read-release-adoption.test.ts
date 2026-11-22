import { describe, expect, it } from "vite-plus/test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { getReleaseKey } from "./get-release-key";
import { readReleaseAdoption } from "./read-release-adoption";

const point = (version: string, [hourMs, transactions]: [number, number]) => ({
  project_id: "web",
  version,
  hour_ms: String(hourMs),
  transactions: String(transactions),
});

describe("readReleaseAdoption", () => {
  it("should skip the query without releases", async () => {
    const { context, reads } = createTestTelemetryContext(() => []);
    expect(await readReleaseAdoption({ context, refs: [] })).toEqual(new Map());
    expect(reads).toEqual([]);
  });

  it("should group hourly traffic per release in time order", async () => {
    const { context } = createTestTelemetryContext(() => [
      point("1.0.0", [1000, 5]),
      point("1.0.0", [2000, 7]),
      point("2.0.0", [2000, 1]),
    ]);
    const adoption = await readReleaseAdoption({
      context,
      refs: [
        { projectId: "web", version: "1.0.0" },
        { projectId: "web", version: "2.0.0" },
      ],
    });
    expect(adoption).toEqual(
      new Map([
        [
          getReleaseKey({ projectId: "web", version: "1.0.0" }),
          [
            { hourMs: 1000, transactions: 5 },
            { hourMs: 2000, transactions: 7 },
          ],
        ],
        [
          getReleaseKey({ projectId: "web", version: "2.0.0" }),
          [{ hourMs: 2000, transactions: 1 }],
        ],
      ]),
    );
  });
});
