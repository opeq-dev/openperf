import { beforeEach, describe, expect, it, mock } from "bun:test";

import type { AlertRule } from "../../../platform/postgres";
import * as rules from "../../libs/rules";
import {
  buildTestAlertRule,
  testBoss,
  testClickhouseConnection,
  testDatabase,
} from "../../libs/testing";
import type { evaluateMetricRule as evaluateMetricRuleFn } from "./evaluate-metric-rule";
import type { evaluateSpikeRule as evaluateSpikeRuleFn } from "./evaluate-spike-rule";

const findAlertRule = mock<typeof rules.findAlertRule>();
const evaluateMetricRule = mock<typeof evaluateMetricRuleFn>(() => Promise.resolve(null));
const evaluateSpikeRule = mock<typeof evaluateSpikeRuleFn>(() => Promise.resolve(0));

await mock.module("../../libs/rules", () => ({ ...rules, findAlertRule }));
await mock.module("./evaluate-metric-rule", () => ({ evaluateMetricRule }));
await mock.module("./evaluate-spike-rule", () => ({ evaluateSpikeRule }));

const { evaluateAlertRule } = await import("./evaluate-alert-rule");

const now = new Date("2026-10-02T12:00:00.000Z");

const evaluateWith = async (rule: AlertRule | null) => {
  findAlertRule.mockResolvedValueOnce(rule && { rule, projectName: "Checkout" });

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
    evaluateMetricRule.mockClear();
    evaluateSpikeRule.mockClear();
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
