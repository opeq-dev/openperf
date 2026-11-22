import { describe, expect, it } from "vite-plus/test";

import { getSpanMarkers } from "./getSpanMarkers";

const log = { id: "l1", spanId: "s1", timestamp: "2026-09-25T00:00:00.250Z" };
const error = { id: "e1", spanId: "s1", timestamp: "2026-09-25T00:00:00.400Z" };
const orphan = { id: "l2", spanId: null, timestamp: "2026-09-25T00:00:00.100Z" };

describe("getSpanMarkers", () => {
  it("should place logs and errors on their span in ms from the trace start", () => {
    expect(
      getSpanMarkers({
        startTime: "2026-09-25T00:00:00.000Z",
        logs: [log, orphan],
        errors: [error],
      }).get("s1"),
    ).toEqual([
      { at: 250, id: "l1", kind: "log" },
      { at: 400, id: "e1", kind: "error" },
    ]);
  });

  it("should skip events that are not tied to a span", () => {
    expect(
      getSpanMarkers({ startTime: "2026-09-25T00:00:00.000Z", logs: [orphan], errors: [] }).size,
    ).toBe(0);
  });
});
