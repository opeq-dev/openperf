import { describe, expect, it } from "vite-plus/test";

import { getWaterfallLabelPlacement } from "./getWaterfallLabelPlacement";

describe("getWaterfallLabelPlacement", () => {
  it("should place a label only when it fits on the selected side", () => {
    expect(getWaterfallLabelPlacement({ end: 50, left: 10, width: 200 })).toBe("after");
    expect(getWaterfallLabelPlacement({ end: 90, left: 80, width: 100 })).toBe("before");
  });

  it("should hide a label when neither its side has enough space", () => {
    expect(getWaterfallLabelPlacement({ end: 80, left: 20, width: 50 })).toBeNull();
    expect(getWaterfallLabelPlacement({ end: 90, left: 20, width: 100 })).toBeNull();
    expect(getWaterfallLabelPlacement({ end: 50, left: 10, width: 0 })).toBeNull();
  });
});
