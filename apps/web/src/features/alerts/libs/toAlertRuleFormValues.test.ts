import { describe, expect, it } from "vite-plus/test";

import type { AlertRuleDetail } from "@/libs/api";

import { toAlertRuleBody } from "./toAlertRuleBody";
import { toAlertRuleFormValues } from "./toAlertRuleFormValues";

const rule: AlertRuleDetail = {
  id: "rule-1",
  name: "Slow API",
  projectId: "project-1",
  projectName: "API",
  kind: "p95_latency",
  environments: ["production"],
  comparison: "below",
  threshold: 750,
  windowMinutes: 15,
  cooldownMinutes: 60,
  notifyRecovery: false,
  enabled: true,
  mutedUntil: null,
  phase: "ok",
  lastTriggeredAt: null,
  subscribed: false,
  subscriberCount: 1,
  integrationIds: ["slack-1"],
  createdBy: null,
  createdAt: "2026-10-01T12:00:00.000Z",
  updatedAt: "2026-10-01T12:00:00.000Z",
  subscribers: [{ id: "user-1", name: "Ada", email: "ada@example.com" }],
  events: [],
};

describe("toAlertRuleFormValues", () => {
  it("should send back the same rule when the form is saved unchanged", () => {
    expect(toAlertRuleBody(toAlertRuleFormValues(rule))).toEqual({
      name: rule.name,
      projectId: rule.projectId,
      kind: rule.kind,
      environments: rule.environments,
      comparison: rule.comparison,
      threshold: rule.threshold,
      windowMinutes: rule.windowMinutes,
      cooldownMinutes: rule.cooldownMinutes,
      notifyRecovery: rule.notifyRecovery,
      integrationIds: rule.integrationIds,
    });
  });

  it("should fill form defaults when a signal rule has no threshold", () => {
    expect(
      toAlertRuleFormValues({
        ...rule,
        kind: "new_issue",
        comparison: null,
        threshold: null,
        windowMinutes: null,
      }),
    ).toMatchObject({ comparison: "above", threshold: "", windowMinutes: 5 });
  });
});
