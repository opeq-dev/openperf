import type { AlertRule } from "../../../platform/postgres";

export const buildTestAlertRule = (overrides: Partial<AlertRule> = {}): AlertRule => ({
  id: "rule-1",
  organizationId: "org-1",
  projectId: "p1",
  name: "Checkout errors",
  kind: "error_count",
  environments: [],
  comparison: "above",
  threshold: 10,
  windowMinutes: 15,
  cooldownMinutes: 30,
  notifyRecovery: true,
  enabled: true,
  mutedUntil: null,
  createdBy: null,
  createdAt: new Date("2026-10-01T00:00:00.000Z"),
  updatedAt: new Date("2026-10-01T00:00:00.000Z"),
  ...overrides,
});
