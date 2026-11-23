import { describe, expect, it } from "vite-plus/test";

import { formatTimecode } from "./formatTimecode";

describe("formatTimecode", () => {
  it.each([
    [0, "0:00"],
    [59_999, "0:59"],
    [278_000, "4:38"],
    [3_878_000, "1:04:38"],
    [-5, "0:00"],
  ])("should print %i ms as %s", (milliseconds, expected) => {
    expect(formatTimecode(milliseconds)).toBe(expected);
  });
});
