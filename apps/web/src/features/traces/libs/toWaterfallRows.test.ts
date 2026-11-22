import { describe, expect, it } from "vite-plus/test";

import { createSpanFixture } from "./createSpanFixture";
import { toWaterfallRows } from "./toWaterfallRows";

describe("toWaterfallRows", () => {
  it("should list children under their parent in start order with depth", () => {
    const rows = toWaterfallRows({
      startTime: "2026-09-25T00:00:00.000Z",
      errors: [],
      spans: [
        createSpanFixture({
          spanId: "late",
          parentSpanId: "root",
          startTime: "2026-09-25T00:00:00.500Z",
        }),
        createSpanFixture({ spanId: "root" }),
        createSpanFixture({
          spanId: "early",
          parentSpanId: "root",
          startTime: "2026-09-25T00:00:00.100Z",
        }),
        createSpanFixture({
          spanId: "leaf",
          parentSpanId: "early",
          startTime: "2026-09-25T00:00:00.200Z",
        }),
      ],
    });

    expect(rows.map((row) => [row.id, row.depth, row.start])).toEqual([
      ["root", 0, 0],
      ["early", 1, 100],
      ["leaf", 2, 200],
      ["late", 1, 500],
    ]);
  });

  it("should treat a span with a missing parent as a root", () => {
    const [row] = toWaterfallRows({
      startTime: "2026-09-25T00:00:00.000Z",
      errors: [],
      spans: [createSpanFixture({ spanId: "orphan", parentSpanId: "gone" })],
    });

    expect(row?.depth).toBe(0);
  });

  it("should mark a span as failed when an error was recorded on it", () => {
    const [row] = toWaterfallRows({
      startTime: "2026-09-25T00:00:00.000Z",
      errors: [{ spanId: "s-1" }],
      spans: [createSpanFixture()],
    });

    expect(row?.failed).toBe(true);
  });
});
