import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import type { AlertRule } from "../../../platform/postgres";
import { findAlertRule } from "../../libs/rules";
import {
  buildTestAlertRule,
  testBoss,
  testClickhouseConnection,
  testDatabase,
} from "../../libs/testing";
import { evaluateAlertRule } from "./evaluate-alert-rule";
import { evaluateMetricRule } from "./evaluate-metric-rule";
import { evaluateSpikeRule } from "./evaluate-spike-rule";

vi.mock(import("../../libs/rules"), async (importOriginal) => ({
  ...(await importOriginal()),
  findAlertRule: vi.fn<typeof findAlertRule>(),
}));

vi.mock("./evaluate-metric-rule", () => ({
  evaluateMetricRule: vi.fn<typeof evaluateMetricRule>(() => Promise.resolve(null)),
}));

vi.mock("./evaluate-spike-rule", () => ({
  evaluateSpikeRule: vi.fn<typeof evaluateSpikeRule>(() => Promise.resolve(0)),
}));

const now = new Date("2026-10-02T12:00:00.000Z");

const evaluateWith = async (rule: AlertRule | null) => {
  vi.mocked(findAlertRule).mockResolvedValueOnce(rule && { rule, projectName: "Checkout" });

  await evaluateAlertRule({
    boss: testBoss,
    clickhouse: testClickhouseConnection,
    database: testDatabase,
    ruleId: "rule-1",
    now,
  });
};

describe("evaluateAlertRule", () => {
  beforeEach(() => {
    vi.mocked(evaluateMetricRule).mockClear();
    vi.mocked(evaluateSpikeRule).mockClear();
  });

  it("should still evaluate a rule whose mute has expired", async () => {
    await evaluateWith(buildTestAlertRule({ mutedUntil: new Date("2026-10-02T11:00:00.000Z") }));
    expect(evaluateMetricRule).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: "a deleted rule", rule: null },
    { name: "a disabled rule", rule: buildTestAlertRule({ enabled: false }) },
    {
      name: "a muted rule",
      rule: buildTestAlertRule({ mutedUntil: new Date("2026-10-02T13:00:00.000Z") }),
    },
    { name: "an issue signal rule", rule: buildTestAlertRule({ kind: "new_issue" }) },
  ])("should skip $name", async ({ rule }) => {
    await evaluateWith(rule);
    expect(evaluateMetricRule).not.toHaveBeenCalled();
    expect(evaluateSpikeRule).not.toHaveBeenCalled();
  });
});
