import { describe, expect, it } from "vite-plus/test";

import type { AlertSnapshot } from "../../../platform/postgres";
import { buildAlertMessage } from "./build-alert-message";

const snapshot: AlertSnapshot = {
  ruleName: "Checkout errors",
  kind: "error_count",
  projectId: "project-1",
  projectName: "Shop",
  environments: [],
  value: 153,
  threshold: 100,
  comparison: "above",
  windowMinutes: 5,
  group: null,
};

const group = {
  id: "group-1",
  type: "TypeError",
  message: "x is undefined",
  culprit: "cart.ts",
  level: "error",
};

const build = (
  type: Parameters<typeof buildAlertMessage>[0]["type"],
  { ruleId = "rule-1", ...overrides }: { ruleId?: null | string } & Partial<AlertSnapshot> = {},
) =>
  buildAlertMessage({
    type,
    snapshot: { ...snapshot, ...overrides },
    ruleId,
    appOrigin: "https://app.test",
    organizationSlug: "acme",
  });

describe("buildAlertMessage", () => {
  it("should describe a firing metric with its value, threshold and window", () => {
    expect(build("firing")).toMatchObject({
      summary: "Error count is 153, above 100 in the last 5 min.",
      url: "https://app.test/acme/settings/organization/alerts/rule-1",
    });
  });

  it("should describe a recovered failure rate as a percentage", () => {
    expect(build("resolved", { kind: "failure_rate", value: 1.234, threshold: 5 }).summary).toBe(
      "Failure rate is back to 1.23% (threshold 5%).",
    );
  });

  it("should say there were no transactions when a metric recovers without a value", () => {
    expect(build("resolved", { kind: "p95_latency", value: null }).summary).toBe(
      "No transactions in the last 60 min.",
    );
    expect(
      build("resolved", { kind: "p95_latency", value: null, windowMinutes: 180 }).summary,
    ).toBe("No transactions in the last 180 min.");
  });

  it("should link a new error to the error page of its project", () => {
    const url = new URL(build("new", { kind: "new_issue", group }).url);
    expect(url.pathname).toBe("/acme/errors/group-1");
    expect(url.searchParams.get("projectIds")).toBe('["project-1"]');
  });

  it("should list the event count of a spike but not of a new error", () => {
    expect(
      build("spike", { kind: "issue_spike", value: 42, threshold: 20, group }).fields,
    ).toContainEqual({ label: "Events", value: "42 in 5 min (threshold 20)" });
    expect(
      build("new", { kind: "new_issue", group }).fields.map((field) => field.label),
    ).not.toContain("Events");
  });

  it.each([
    { type: "new", group, format: "code" },
    { type: "test", group, format: "text" },
    { type: "firing", group: null, format: "text" },
  ] as const)("should format the summary of a $type alert as $format", (row) => {
    expect(build(row.type, { group: row.group }).summaryFormat).toBe(row.format);
  });

  it("should truncate a long title, summary and field values", () => {
    const message = build("new", {
      kind: "new_issue",
      group: {
        ...group,
        type: "E".repeat(500),
        message: "m".repeat(5000),
        culprit: "c".repeat(1000),
      },
    });
    expect([
      message.title.length,
      message.summary.length,
      message.fields.find((field) => field.label === "Culprit")?.value.length,
    ]).toEqual([200, 1500, 300]);
    expect(message.title.endsWith("…")).toBe(true);
  });

  it("should link to the rules list when the alert has no project and no rule", () => {
    expect(
      build("new", { kind: "new_issue", projectId: null, projectName: null, group, ruleId: null }),
    ).toMatchObject({
      url: "https://app.test/acme/settings/organization/alerts",
      context: "OpenPerf",
    });
  });
});
