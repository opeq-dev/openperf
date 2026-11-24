import { describe, expect, it } from "bun:test";

import { getMuteUntil } from "./getMuteUntil";

describe("getMuteUntil", () => {
  it("should end the mute the given minutes from now", () => {
    expect(getMuteUntil({ minutes: 90, now: Date.parse("2026-11-24T10:00:00.000Z") })).toBe(
      "2026-11-24T11:30:00.000Z",
    );
  });
});
