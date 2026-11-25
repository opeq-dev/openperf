import { describe, expect, it } from "bun:test";

import { convertNanosToIso } from "./convert-nanos-to-iso";

describe("convertNanosToIso", () => {
  it.each([
    { nanos: 1_757_635_200_123_456_789n, expected: "2025-09-12T00:00:00.123456Z" },
    { nanos: 1_757_635_200_000_007_000n, expected: "2025-09-12T00:00:00.000007Z" },
    { nanos: 1_757_635_200_000_000_999n, expected: "2025-09-12T00:00:00.000000Z" },
  ])("should keep microsecond precision for $nanos", ({ nanos, expected }) => {
    expect(convertNanosToIso(nanos)).toBe(expected);
  });

  it("should format across more than the cached number of distinct seconds", () => {
    const base = 1_757_635_200_000_000_000n;

    for (let second = 0; second < 520; second += 1) {
      expect(convertNanosToIso(base + BigInt(second) * 1_000_000_000n)).toEndWith(".000000Z");
    }
  });
});
