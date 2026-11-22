import type { ErrorObservation } from "../../types";

export const buildTestErrorObservation = (
  overrides: Partial<ErrorObservation> = {},
): ErrorObservation => ({
  projectId: "p1",
  fingerprint: "f1",
  type: "Error",
  message: "boom",
  culprit: null,
  level: "error",
  platform: "server",
  handled: null,
  environment: "prod",
  timestamp: "2026-09-12T00:00:00.000Z",
  ...overrides,
});
