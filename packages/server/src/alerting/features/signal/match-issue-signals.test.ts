import { describe, expect, it } from "bun:test";

import { buildTestAlertRule, buildTestIssueSignal } from "../../libs/testing";
import { matchIssueSignals } from "./match-issue-signals";
import type { SignalGroup } from "./types";

const buildGroup = (status: SignalGroup["status"]): SignalGroup => ({
  id: "g1",
  type: "TypeError",
  message: "boom",
  culprit: null,
  level: "error",
  status,
});

const entry = (overrides: Parameters<typeof buildTestAlertRule>[0] = {}) => ({
  projectName: "Checkout",
  rule: buildTestAlertRule({ kind: "new_issue", ...overrides }),
});

const unresolved = new Map([["g1", buildGroup("unresolved")]]);

describe("matchIssueSignals", () => {
  it("should match a new issue signal to a new issue rule of the same project", () => {
    const rule = entry();
    const signal = buildTestIssueSignal();
    expect(matchIssueSignals({ rules: [rule], signals: [signal], groups: unresolved })).toEqual([
      { entry: rule, signal },
    ]);
  });

  it("should match a regression signal only to a regression rule", () => {
    const signals = [buildTestIssueSignal({ kind: "regressed" })];
    expect(matchIssueSignals({ rules: [entry()], signals, groups: unresolved })).toEqual([]);
    expect(
      matchIssueSignals({ rules: [entry({ kind: "regression" })], signals, groups: unresolved }),
    ).toHaveLength(1);
  });

  it.each([
    {
      name: "rules that do not react to issue signals",
      rules: [entry({ kind: "issue_spike" }), entry({ kind: "error_count" })],
      signal: buildTestIssueSignal(),
      groups: unresolved,
    },
    {
      name: "a signal from another project",
      rules: [entry()],
      signal: buildTestIssueSignal({ projectId: "p2" }),
      groups: unresolved,
    },
    {
      name: "an ignored group",
      rules: [entry()],
      signal: buildTestIssueSignal(),
      groups: new Map([["g1", buildGroup("ignored")]]),
    },
    {
      name: "a signal whose group no longer exists",
      rules: [entry()],
      signal: buildTestIssueSignal(),
      groups: new Map<string, SignalGroup>(),
    },
  ])("should skip $name", ({ rules, signal, groups }) => {
    expect(matchIssueSignals({ rules: [...rules], signals: [signal], groups })).toEqual([]);
  });

  it.each([
    { environments: ["production"], expected: 0 },
    { environments: ["prod"], expected: 1 },
  ])(
    "should match $expected signals seen in staging and prod to a rule for $environments",
    ({ environments, expected }) => {
      expect(
        matchIssueSignals({
          rules: [entry({ environments: [...environments] })],
          signals: [buildTestIssueSignal({ environments: ["staging", "prod"] })],
          groups: unresolved,
        }),
      ).toHaveLength(expected);
    },
  );
});
