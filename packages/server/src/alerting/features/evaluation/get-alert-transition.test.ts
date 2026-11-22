import { describe, expect, it } from "vite-plus/test";

import { getAlertTransition } from "./get-alert-transition";

const now = new Date("2026-10-02T12:00:00.000Z");

const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000);

const rule = { cooldownMinutes: 30, notifyRecovery: true };

const firing = {
  phase: "firing" as const,
  firingSince: minutesAgo(5),
  lastNotifiedAt: minutesAgo(5),
};

describe("getAlertTransition", () => {
  it("should fire when the threshold is breached for the first time", () => {
    expect(getAlertTransition({ state: null, breached: true, rule, now })).toEqual({
      phase: "firing",
      firingSince: now,
      lastNotifiedAt: now,
      event: "firing",
    });
  });

  it("should stay quiet while the previous notification is within the cooldown", () => {
    const state = { phase: "ok" as const, firingSince: null, lastNotifiedAt: minutesAgo(10) };
    expect(getAlertTransition({ state, breached: true, rule, now })).toEqual({
      ...state,
      event: null,
    });
  });

  it("should fire again once the cooldown has passed", () => {
    const state = { phase: "ok" as const, firingSince: null, lastNotifiedAt: minutesAgo(31) };
    expect(getAlertTransition({ state, breached: true, rule, now }).event).toBe("firing");
  });

  it("should not notify again while the alert keeps firing", () => {
    expect(getAlertTransition({ state: firing, breached: true, rule, now })).toEqual({
      ...firing,
      event: null,
    });
  });

  it("should resolve with a recovery event when the value is back to normal", () => {
    expect(getAlertTransition({ state: firing, breached: false, rule, now })).toEqual({
      phase: "ok",
      firingSince: null,
      lastNotifiedAt: minutesAgo(5),
      event: "resolved",
    });
  });

  it("should resolve silently when recovery notifications are off", () => {
    const silent = { ...rule, notifyRecovery: false };
    expect(
      getAlertTransition({ state: firing, breached: false, rule: silent, now }).event,
    ).toBeNull();
  });

  it("should keep the phase when there is no data", () => {
    expect(getAlertTransition({ state: firing, breached: null, rule, now })).toEqual({
      ...firing,
      event: null,
    });
  });
});
