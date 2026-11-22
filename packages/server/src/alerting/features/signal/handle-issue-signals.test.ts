import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import {
  buildTestAlertRule,
  buildTestIssueSignal,
  testBoss,
  testDatabase,
} from "../../libs/testing";
import { MAX_ISSUE_EVENTS_PER_HOUR } from "./constants";
import { countRecentEvents } from "./count-recent-events";
import { createSignalEvent } from "./create-signal-event";
import { findSignalGroups } from "./find-signal-groups";
import { findSignalRules } from "./find-signal-rules";
import { handleIssueSignals } from "./handle-issue-signals";

vi.mock("./find-signal-rules", () => ({ findSignalRules: vi.fn<typeof findSignalRules>() }));

vi.mock("./find-signal-groups", () => ({ findSignalGroups: vi.fn<typeof findSignalGroups>() }));

vi.mock("./count-recent-events", () => ({ countRecentEvents: vi.fn<typeof countRecentEvents>() }));

vi.mock("./create-signal-event", () => ({ createSignalEvent: vi.fn<typeof createSignalEvent>() }));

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
  vi.mocked(findSignalRules).mockResolvedValue([
    { projectName: "Checkout", rule: buildTestAlertRule({ kind: "new_issue" }) },
  ]);
  vi.mocked(findSignalGroups).mockResolvedValue(
    new Map(signals.map((signal) => [signal.groupId, buildGroup(signal.groupId)])),
  );
  vi.mocked(countRecentEvents).mockResolvedValue(new Map([["rule-1", recentCount]]));
  vi.mocked(createSignalEvent).mockResolvedValue("event-1");
};

const handle = (input = signals) =>
  handleIssueSignals({ boss: testBoss, database: testDatabase, signals: input, now });

describe("handleIssueSignals", () => {
  beforeEach(() => {
    vi.mocked(findSignalRules).mockReset();
    vi.mocked(createSignalEvent).mockReset();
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
    vi.mocked(createSignalEvent).mockResolvedValueOnce(null);
    await expect(handle()).resolves.toBe(1);
    expect(createSignalEvent).toHaveBeenCalledTimes(2);
  });

  it.each([
    { name: "without signals", input: [], rules: [] },
    { name: "when no rule listens to the projects", input: signals, rules: [] },
  ])("should create no events $name", async ({ input, rules }) => {
    vi.mocked(findSignalRules).mockResolvedValue(rules);
    await expect(handle(input)).resolves.toBe(0);
    expect(createSignalEvent).not.toHaveBeenCalled();
  });
});
