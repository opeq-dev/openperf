import { describe, expect, it } from "vite-plus/test";

import { isCoolingDown } from "./is-cooling-down";

const now = new Date("2026-10-02T12:00:00.000Z");

describe("isCoolingDown", () => {
  it.each([
    {
      name: "not cool down when nothing was notified yet",
      lastNotifiedAt: null,
      cooldownMinutes: 30,
      expected: false,
    },
    {
      name: "cool down until the cooldown has fully passed",
      lastNotifiedAt: new Date(now.getTime() - 30 * 60_000 + 1),
      cooldownMinutes: 30,
      expected: true,
    },
    {
      name: "allow a notification at exactly the cooldown",
      lastNotifiedAt: new Date(now.getTime() - 30 * 60_000),
      cooldownMinutes: 30,
      expected: false,
    },
    {
      name: "never cool down when the cooldown is zero",
      lastNotifiedAt: now,
      cooldownMinutes: 0,
      expected: false,
    },
  ])("should $name", ({ lastNotifiedAt, cooldownMinutes, expected }) => {
    expect(isCoolingDown({ lastNotifiedAt, cooldownMinutes, now })).toBe(expected);
  });
});
