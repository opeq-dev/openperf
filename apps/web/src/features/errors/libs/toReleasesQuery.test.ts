import { describe, expect, it } from "bun:test";

import { toReleasesQuery } from "./toReleasesQuery";

describe("toReleasesQuery", () => {
  it("should add the release page limit to the time range and projects", () => {
    expect(
      toReleasesQuery({
        from: "2026-11-01T00:00:00.000Z",
        projectIds: ["p1"],
        to: "2026-11-02T00:00:00.000Z",
      }),
    ).toEqual({
      from: "2026-11-01T00:00:00.000Z",
      limit: 200,
      projectIds: ["p1"],
      to: "2026-11-02T00:00:00.000Z",
    });
  });
});
