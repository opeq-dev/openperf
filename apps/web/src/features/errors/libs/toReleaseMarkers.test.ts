import { describe, expect, it } from "vite-plus/test";

import { toReleaseMarkers } from "./toReleaseMarkers";

describe("toReleaseMarkers", () => {
  it("should order releases by release time and flag the latest one", () => {
    expect(
      toReleaseMarkers([
        {
          id: "b",
          version: "1.42.0",
          releasedAt: "2026-10-22T12:00:00Z",
          createdAt: "2026-10-20T00:00:00Z",
        },
        { id: "a", version: "1.41.0", releasedAt: null, createdAt: "2026-10-21T00:00:00Z" },
      ]),
    ).toEqual([
      { id: "a", version: "1.41.0", time: Date.parse("2026-10-21T00:00:00Z"), latest: false },
      { id: "b", version: "1.42.0", time: Date.parse("2026-10-22T12:00:00Z"), latest: true },
    ]);
  });
});
