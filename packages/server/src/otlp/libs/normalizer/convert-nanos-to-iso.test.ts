import { describe, expect, it } from "vite-plus/test";

import { convertNanosToIso } from "./convert-nanos-to-iso";

describe("convertNanosToIso", () => {
  it.each([
    { nanos: 1_757_635_200_123_456_789n, expected: "2025-09-12T00:00:00.123456Z" },
    { nanos: 1_757_635_200_000_007_000n, expected: "2025-09-12T00:00:00.000007Z" },
    { nanos: 1_757_635_200_000_000_999n, expected: "2025-09-12T00:00:00.000000Z" },
  ])("should keep microsecond precision for $nanos", ({ nanos, expected }) => {
    expect(convertNanosToIso(nanos)).toBe(expected);
  });
});
