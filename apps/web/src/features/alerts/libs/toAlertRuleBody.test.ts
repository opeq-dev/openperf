import { describe, expect, it } from "vite-plus/test";

import { emptyAlertRuleForm } from "../constants";
import { toAlertRuleBody } from "./toAlertRuleBody";

describe("toAlertRuleBody", () => {
  it("should drop the threshold and window of a new error alert", () => {
    expect(
      toAlertRuleBody({
        ...emptyAlertRuleForm,
        name: "  New checkout errors ",
        projectId: "project-1",
        kind: "new_issue",
        threshold: "10",
        integrationIds: ["slack-1"],
      }),
    ).toEqual({
      name: "New checkout errors",
      projectId: "project-1",
      kind: "new_issue",
      environments: [],
      comparison: null,
      threshold: null,
      windowMinutes: null,
      cooldownMinutes: 30,
      notifyRecovery: false,
      integrationIds: ["slack-1"],
    });
  });

  it("should send a metric threshold as a number with its comparison and window", () => {
    expect(
      toAlertRuleBody({
        ...emptyAlertRuleForm,
        name: "Slow API",
        projectId: "project-1",
        kind: "p95_latency",
        comparison: "above",
        threshold: "750",
        windowMinutes: 15,
        environments: ["production"],
      }),
    ).toMatchObject({
      kind: "p95_latency",
      comparison: "above",
      threshold: 750,
      windowMinutes: 15,
      notifyRecovery: true,
      environments: ["production"],
    });
  });

  it("should send a spike without a comparison", () => {
    expect(
      toAlertRuleBody({
        ...emptyAlertRuleForm,
        kind: "issue_spike",
        threshold: "50",
        windowMinutes: 10,
      }),
    ).toMatchObject({ comparison: null, threshold: 50, windowMinutes: 10 });
  });
});
