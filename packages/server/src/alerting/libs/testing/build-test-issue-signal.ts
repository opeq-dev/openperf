import type { IssueSignal } from "../../../errors";

export const buildTestIssueSignal = (overrides: Partial<IssueSignal> = {}): IssueSignal => ({
  kind: "new",
  projectId: "p1",
  groupId: "g1",
  fingerprint: "f1",
  environments: ["prod"],
  changedAt: "2026-10-02T12:00:00.000Z",
  ...overrides,
});
