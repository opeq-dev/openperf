import { describe, expect, it } from "vite-plus/test";

import { buildSegmentBatches } from "./buildSegmentBatches";

const MIB = 1024 * 1024;

const segment = (index: number, sizeBytes: number) => ({
  segment: index,
  sizeBytes,
  startedAt: "2026-11-22T14:02:31.000Z",
  endedAt: "2026-11-22T14:02:36.000Z",
});

describe("buildSegmentBatches", () => {
  it("should start a new range when the next segment would pass four mebibytes", () => {
    expect(
      buildSegmentBatches([
        segment(0, 3 * MIB),
        segment(1, MIB),
        segment(2, 1),
        segment(3, 5 * MIB),
      ]),
    ).toEqual([
      { from: 0, to: 1 },
      { from: 2, to: 2 },
      { from: 3, to: 3 },
    ]);
  });

  it("should start a new range after a missing segment number", () => {
    expect(buildSegmentBatches([segment(0, 1), segment(2, 1), segment(3, 1)])).toEqual([
      { from: 0, to: 0 },
      { from: 2, to: 3 },
    ]);
  });

  it("should keep a range under a hundred segments", () => {
    expect(
      buildSegmentBatches(Array.from({ length: 101 }, (_, index) => segment(index, 1))),
    ).toEqual([
      { from: 0, to: 99 },
      { from: 100, to: 100 },
    ]);
  });
});
