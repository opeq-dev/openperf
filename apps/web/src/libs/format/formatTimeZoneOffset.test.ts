import { describe, expect, it } from "bun:test";

import { formatTimeZoneOffset } from "./formatTimeZoneOffset";

describe("formatTimeZoneOffset", () => {
  it("should show only the offset of the zone", () => {
    expect(
      formatTimeZoneOffset({ value: Date.UTC(2026, 6, 1), locale: "en", timeZone: "Asia/Tokyo" }),
    ).toBe("GMT+9");
  });
});
