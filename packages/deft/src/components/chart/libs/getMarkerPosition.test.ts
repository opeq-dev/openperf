import { describe, expect, it } from "vite-plus/test";

import { getMarkerPosition } from "./getMarkerPosition";

const data = [{ time: 0 }, { time: 60 }, { time: 120 }, { time: 180 }];

describe("getMarkerPosition", () => {
  it("should place a marker at the start of its bucket", () => {
    expect(getMarkerPosition({ data, time: 120 })).toBe(2);
  });

  it("should place a marker inside a bucket by its share of the bucket", () => {
    expect(getMarkerPosition({ data, time: 90 })).toBe(1.5);
  });

  it("should center a marker in the bucket containing its time", () => {
    const unevenData = [{ time: 0 }, { time: 60 }, { time: 180 }];

    expect(getMarkerPosition({ align: "center", data: unevenData, time: 0 })).toBe(0.5);
    expect(getMarkerPosition({ align: "center", data: unevenData, time: 90 })).toBe(1.5);
    expect(getMarkerPosition({ align: "center", data: unevenData, time: 200 })).toBe(2.5);
  });

  it("should hide a marker outside the plotted range", () => {
    expect(getMarkerPosition({ data, time: -1 })).toBeNull();
    expect(getMarkerPosition({ data, time: 241 })).toBeNull();
    expect(getMarkerPosition({ align: "center", data, time: -1 })).toBeNull();
    expect(getMarkerPosition({ align: "center", data, time: 241 })).toBeNull();
  });

  it("should center a marker on a single bucket at its time", () => {
    expect(getMarkerPosition({ data: [{ time: 5 }], time: 5 })).toBe(0.5);
  });

  it("should hide a marker when there is no data", () => {
    expect(getMarkerPosition({ data: [], time: 0 })).toBeNull();
  });
});
