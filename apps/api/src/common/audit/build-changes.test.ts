import { describe, expect, it } from "vite-plus/test";

import { buildChanges } from "./build-changes";

describe("buildChanges", () => {
  it("should keep only the fields whose value changed", () => {
    expect(
      buildChanges({ name: "web", slug: "web", hidden: false }, { name: "app", slug: "web" }),
    ).toEqual({ before: { name: "web" }, after: { name: "app" } });
  });

  it("should compare nested values by content", () => {
    expect(
      buildChanges({ tags: ["a"], limit: { count: 1 } }, { tags: ["a"], limit: { count: 1 } }),
    ).toEqual({
      before: {},
      after: {},
    });
  });

  it("should report a field that appears for the first time", () => {
    expect(buildChanges({}, { expiresAt: "2026-12-01" })).toEqual({
      before: { expiresAt: undefined },
      after: { expiresAt: "2026-12-01" },
    });
  });
});
