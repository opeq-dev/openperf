import { afterEach, describe, expect, it, vi } from "bun:test";

import { formatTimeZoneName } from "./formatTimeZoneName";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("formatTimeZoneName", () => {
  it("should name the zone in the locale", () => {
    expect(
      formatTimeZoneName({ value: Date.UTC(2026, 0, 1), locale: "en", timeZone: "Europe/Berlin" }),
    ).toBe("Central European Standard Time");
  });

  it("should fall back to the readable zone id when the locale has no name for it", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([]);
    expect(
      formatTimeZoneName({
        value: Date.UTC(2026, 0, 1),
        locale: "en",
        timeZone: "America/Los_Angeles",
      }),
    ).toBe("America/Los Angeles");
  });
});
