import { describe, expect, it } from "vite-plus/test";

import { getWaterfallTicks } from "./getWaterfallTicks";

describe("getWaterfallTicks", () => {
  it("should reduce tick density as the timeline becomes narrower", () => {
    expect(getWaterfallTicks({ duration: 412, width: 908 })).toEqual([
      0, 50, 100, 150, 200, 250, 300, 350,
    ]);
    expect(getWaterfallTicks({ duration: 412, width: 265 })).toEqual([0, 100, 200, 300]);
    expect(getWaterfallTicks({ duration: 412, width: 188 })).toEqual([0, 200]);
    expect(getWaterfallTicks({ duration: 412, width: 96 })).toEqual([0, 412]);
    expect(getWaterfallTicks({ duration: 412, width: 18 })).toEqual([0]);
  });

  it("should return no ticks before the timeline is measured", () => {
    expect(getWaterfallTicks({ duration: 412, width: 0 })).toEqual([]);
  });

  it("should keep only the origin tick when duration is zero", () => {
    expect(getWaterfallTicks({ duration: 0, width: 265 })).toEqual([0]);
  });
});
