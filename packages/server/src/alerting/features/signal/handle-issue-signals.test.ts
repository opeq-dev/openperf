import { beforeEach, describe, expect, it, mock } from "bun:test";

import {
  buildTestAlertRule,
  buildTestIssueSignal,
  testBoss,
  testDatabase,
} from "../../libs/testing";
import { MAX_ISSUE_EVENTS_PER_HOUR } from "./constants";
import type { countRecentEvents as countRecentEventsFn } from "./count-recent-events";
import type { createSignalEvent as createSignalEventFn } from "./create-signal-event";
import type { findSignalGroups as findSignalGroupsFn } from "./find-signal-groups";
import type { findSignalRules as findSignalRulesFn } from "./find-signal-rules";

const findSignalRules = mock<typeof findSignalRulesFn>();
const findSignalGroups = mock<typeof findSignalGroupsFn>();
const countRecentEvents = mock<typeof countRecentEventsFn>();
const createSignalEvent = mock<typeof createSignalEventFn>();

await mock.module("./find-signal-rules", () => ({ findSignalRules }));
await mock.module("./find-signal-groups", () => ({ findSignalGroups }));
await mock.module("./count-recent-events", () => ({ countRecentEvents }));
await mock.module("./create-signal-event", () => ({ createSignalEvent }));

const { handleIssueSignals } = await import("./handle-issue-signals");

const now = new Date("2026-10-02T12:00:00.000Z");

const buildGroup = (id: string) => ({
  id,
  type: "TypeError",
  message: "boom",
  culprit: null,
  level: "error" as const,
  status: "unresolved" as const,
});

const signals = ["g1", "g2", "g3"].map((groupId) =>
  buildTestIssueSignal({ groupId, fingerprint: groupId }),
);

const setup = (recentCount: number) => {
  findSignalRules.mockResolvedValue([
    { projectName: "Checkout", rule: buildTestAlertRule({ kind: "new_issue" }) },
  ]);
  findSignalGroups.mockResolvedValue(
    new Map(signals.map((signal) => [signal.groupId, buildGroup(signal.groupId)])),
  );
  countRecentEvents.mockResolvedValue(new Map([["rule-1", recentCount]]));
  createSignalEvent.mockResolvedValue("event-1");
};

const handle = (input = signals) =>
  handleIssueSignals({ boss: testBoss, database: testDatabase, signals: input, now });

describe("handleIssueSignals", () => {
  beforeEach(() => {
    findSignalRules.mockReset();
    createSignalEvent.mockReset();
  });

  it("should create an event for every matched signal", async () => {
    setup(0);
    await expect(handle()).resolves.toBe(3);
    expect(createSignalEvent).toHaveBeenCalledTimes(3);
  });

  it("should stop creating events once the rule reaches its hourly cap", async () => {
    setup(MAX_ISSUE_EVENTS_PER_HOUR - 1);
    await expect(handle()).resolves.toBe(1);
    expect(createSignalEvent).toHaveBeenCalledTimes(1);
  });

  it("should not count an event that was deduplicated toward the cap", async () => {
    setup(MAX_ISSUE_EVENTS_PER_HOUR - 1);
    createSignalEvent.mockResolvedValueOnce(null);
    await expect(handle()).resolves.toBe(1);
    expect(createSignalEvent).toHaveBeenCalledTimes(2);
  });

  it.each([
    { name: "without signals", input: [], rules: [] },
    { name: "when no rule listens to the projects", input: signals, rules: [] },
  ])("should create no events $name", async ({ input, rules }) => {
    findSignalRules.mockResolvedValue([...rules]);
    await expect(handle([...input])).resolves.toBe(0);
    expect(createSignalEvent).not.toHaveBeenCalled();
  });

  it("should create no events when every signalled group is ignored", async () => {
    setup(0);
    findSignalGroups.mockResolvedValue(
      new Map(
        signals.map((signal) => [
          signal.groupId,
          { ...buildGroup(signal.groupId), status: "ignored" as const },
        ]),
      ),
    );
    await expect(handle()).resolves.toBe(0);
    expect(createSignalEvent).not.toHaveBeenCalled();
  });
});
