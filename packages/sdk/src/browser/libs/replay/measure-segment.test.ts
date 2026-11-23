import { describe, expect, it } from "vite-plus/test";

import { measureSegment } from "./measure-segment";

const click = (timestamp: number) => ({ data: { source: 2, type: 2 }, timestamp, type: 3 });
const scroll = (timestamp: number) => ({ data: { source: 3 }, timestamp, type: 3 });
const mutation = (timestamp: number) => ({ data: { source: 0 }, timestamp, type: 3 });

describe("measureSegment", () => {
  it("should add up the time between interactions and cap each pause at five seconds", () => {
    expect(
      measureSegment({
        events: [scroll(1000), mutation(1500), click(3000), scroll(60_000), click(61_000)],
        lastInteractionMs: undefined,
      }),
    ).toEqual({ activeMs: 2000 + 5000 + 1000, clicks: 2, lastInteractionMs: 61_000 });
  });

  it("should continue from the last interaction of the previous segment", () => {
    expect(measureSegment({ events: [click(4000)], lastInteractionMs: 1000 })).toEqual({
      activeMs: 3000,
      clicks: 1,
      lastInteractionMs: 4000,
    });
  });

  it("should keep the last interaction when the segment has none", () => {
    expect(measureSegment({ events: [mutation(9000)], lastInteractionMs: 1000 })).toEqual({
      activeMs: 0,
      clicks: 0,
      lastInteractionMs: 1000,
    });
  });
});
