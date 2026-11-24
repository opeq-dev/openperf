import { describe, expect, it } from "bun:test";

import { getApiTokenExpiresAt } from "./getApiTokenExpiresAt";

describe("getApiTokenExpiresAt", () => {
  it("should expire the token the given days from now", () => {
    expect(
      getApiTokenExpiresAt({ days: 90, now: Date.parse("2026-11-24T10:00:00.000Z") }).toISOString(),
    ).toBe("2027-02-22T10:00:00.000Z");
  });
});
