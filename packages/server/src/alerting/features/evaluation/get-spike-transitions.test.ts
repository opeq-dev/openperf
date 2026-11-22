import { describe, expect, it } from "vite-plus/test";

import { getSpikeTransitions } from "./get-spike-transitions";

const now = new Date("2026-10-02T12:00:00.000Z");

const earlier = new Date("2026-10-02T11:50:00.000Z");
const firing = { phase: "firing" as const, firingSince: earlier, lastNotifiedAt: earlier };

describe("getSpikeTransitions", () => {
  it("should give every group its own transition and event count", () => {
    const transitions = getSpikeTransitions({
      subjects: ["checkout", "cart", "payments", "search"],
      states: new Map([
        ["payments", firing],
        ["search", firing],
      ]),
      hits: new Map([
        ["checkout", 120],
        ["cart", 80],
        ["search", 40],
      ]),
      rule: { cooldownMinutes: 30, notifyRecovery: true },
      now,
    });
    expect(transitions).toEqual([
      {
        subject: "checkout",
        value: 120,
        phase: "firing",
        firingSince: now,
        lastNotifiedAt: now,
        event: "firing",
      },
      {
        subject: "cart",
        value: 80,
        phase: "firing",
        firingSince: now,
        lastNotifiedAt: now,
        event: "firing",
      },
      {
        subject: "payments",
        value: null,
        phase: "ok",
        firingSince: null,
        lastNotifiedAt: earlier,
        event: "resolved",
      },
      { subject: "search", value: 40, ...firing, event: null },
    ]);
  });
});
