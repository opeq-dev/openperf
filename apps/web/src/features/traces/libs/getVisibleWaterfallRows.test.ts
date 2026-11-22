import { describe, expect, it } from "vite-plus/test";

import { createSpanFixture } from "./createSpanFixture";
import { getVisibleWaterfallRows } from "./getVisibleWaterfallRows";
import { toWaterfallRows } from "./toWaterfallRows";

const rows = toWaterfallRows({
  startTime: "2026-09-25T00:00:00.000Z",
  errors: [],
  spans: [
    createSpanFixture({ spanId: "root" }),
    createSpanFixture({ spanId: "child", parentSpanId: "root" }),
    createSpanFixture({ spanId: "leaf", parentSpanId: "child" }),
    createSpanFixture({ spanId: "sibling", parentSpanId: "root" }),
  ],
});

describe("getVisibleWaterfallRows", () => {
  it("should hide every descendant of a collapsed span", () => {
    expect(getVisibleWaterfallRows(rows, new Set(["child"])).map((row) => row.id)).toEqual([
      "root",
      "child",
      "sibling",
    ]);
  });

  it("should keep only the root when the root is collapsed", () => {
    expect(getVisibleWaterfallRows(rows, new Set(["root"])).map((row) => row.id)).toEqual(["root"]);
  });
});
