import { describe, expect, it } from "vite-plus/test";

import { groupReleaseRanges } from "./groupReleaseRanges";

const times = Array.from({ length: 10 }, (_, index) => index * 10);

const toRelease = (id: string, time: number) => ({ id, latest: false, time, version: `1.${id}` });

describe("groupReleaseRanges", () => {
  it("should merge releases that follow within the minimum number of buckets", () => {
    expect(
      groupReleaseRanges({
        minBuckets: 3,
        releases: [
          toRelease("a", 0),
          toRelease("b", 10),
          toRelease("c", 25),
          toRelease("d", 50),
          { ...toRelease("e", 60), latest: true },
        ],
        times,
      }),
    ).toEqual([
      { from: 0, id: "a", to: 50, versions: ["1.a", "1.b", "1.c"] },
      { from: 50, id: "d", to: 60, versions: ["1.d"] },
      { from: 60, id: "e", to: undefined, versions: ["1.e"] },
    ]);
  });

  it("should merge the latest release only when it shares a bucket with the previous range", () => {
    expect(
      groupReleaseRanges({
        minBuckets: 3,
        releases: [toRelease("a", 0), { ...toRelease("b", 5), latest: true }],
        times,
      }),
    ).toEqual([{ from: 0, id: "a", to: undefined, versions: ["1.a", "1.b"] }]);
  });

  it("should return no ranges when there are no releases", () => {
    expect(groupReleaseRanges({ minBuckets: 3, releases: [], times })).toEqual([]);
  });
});
