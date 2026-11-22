import { describe, expect, it } from "vite-plus/test";

import { isCommitSha } from "./is-commit-sha";

describe("isCommitSha", () => {
  it("should treat a full sha as a commit", () => {
    expect(isCommitSha("A1B2C3D9E8F7A6B5C4D3E2F1A0B9C8D7E6F5A4B3")).toBe(true);
  });

  it.each(["main", "v1.2.3", "a1b2c3", "a1b2c3d", "cafebabe", "release/2026-09"])(
    "should treat %s as a moving ref",
    (ref) => {
      expect(isCommitSha(ref)).toBe(false);
    },
  );
});
