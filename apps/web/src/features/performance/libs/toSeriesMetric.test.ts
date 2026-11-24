import { describe, expect, it } from "bun:test";

import { toSeriesMetric } from "./toSeriesMetric";

describe("toSeriesMetric", () => {
  it("should chart the points without a comparison or health", () => {
    expect(
      toSeriesMetric({
        unit: "duration",
        value: 120,
        points: [{ timestamp: "2026-11-24T10:00:00.000Z", value: 120 }],
      }),
    ).toEqual({
      unit: "duration",
      value: 120,
      previous: null,
      health: null,
      buckets: [
        { timestamp: "2026-11-24T10:00:00.000Z", value: 120, previous: null, health: null },
      ],
    });
  });
});
