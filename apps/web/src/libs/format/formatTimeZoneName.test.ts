import { describe, expect, it } from "bun:test";

import { formatTimeZoneName } from "./formatTimeZoneName";

describe("formatTimeZoneName", () => {
  it("should name the zone in the locale", () => {
    expect(
      formatTimeZoneName({ value: Date.UTC(2026, 0, 1), locale: "en", timeZone: "Europe/Berlin" }),
    ).toBe("Central European Standard Time");
  });
});
