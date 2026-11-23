import { describe, expect, it } from "vite-plus/test";

import { getInactivePeriods } from "./getInactivePeriods";
import { isReplayEvent } from "./isReplayEvent";

const interaction = (timestamp: number) => ({ type: 3, timestamp, data: { source: 2 } });

describe("getInactivePeriods", () => {
  it("should report gaps longer than ten seconds, keeping two seconds around the activity", () => {
    expect(
      getInactivePeriods(
        [
          { type: 4, timestamp: 0, data: {} },
          interaction(2000),
          { type: 3, timestamp: 9000, data: { source: 0 } },
          interaction(20_000),
          interaction(25_000),
          { type: 3, timestamp: 60_000, data: { source: 0 } },
        ].filter((event) => isReplayEvent(event)),
      ),
    ).toEqual([
      { startMs: 4000, endMs: 18_000 },
      { startMs: 27_000, endMs: 58_000 },
    ]);
  });

  it("should treat errors and breadcrumbs as activity when the user is idle", () => {
    expect(
      getInactivePeriods(
        [
          { type: 4, timestamp: 0, data: {} },
          { type: 5, timestamp: 9000, data: { tag: "error", payload: {} } },
          interaction(18_000),
        ].filter((event) => isReplayEvent(event)),
      ),
    ).toEqual([]);
  });
});
