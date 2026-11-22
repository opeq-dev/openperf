import type { HealthRule } from "./types";

export const CHANGE_RATIO = 1.05;

export const CRITICAL_RATIO = 1.5;

export const FAILURE_ALERT = 0.01;

export const healthRules = {
  latency: { better: "lower" },
  failureRate: { better: "lower", floor: 0.001, critical: (value) => value > FAILURE_ALERT },
  apdex: { better: "higher", degraded: (value) => value < 0.85, critical: (value) => value < 0.7 },
  throughput: { better: "none" },
  score: { better: "higher", degraded: (value) => value < 90, critical: (value) => value < 50 },
  pageLoad: { better: "lower" },
  users: { better: "none" },
} satisfies Record<string, HealthRule>;
