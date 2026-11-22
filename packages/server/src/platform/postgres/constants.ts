import { webhookEventTypes } from "@openperf/shared";

export const apiTokenScopes = ["read", "write"] as const;

export const alertProviders = ["slack", "discord", "telegram"] as const;

export const issueProviders = ["linear"] as const;

export const codeProviders = ["github"] as const;

export const integrationProviders = [
  ...alertProviders,
  ...issueProviders,
  ...codeProviders,
] as const;

export const integrationCapabilities = ["alerts", "issues", "code"] as const;

export const repositoryStatuses = ["active", "removed"] as const;

export const integrationStatuses = ["active", "error"] as const;

export const alertChannels = [...alertProviders, "email"] as const;

export const alertRuleKinds = [
  "new_issue",
  "regression",
  "issue_spike",
  "error_count",
  "failure_rate",
  "p95_latency",
] as const;

export const alertComparisons = ["above", "below"] as const;

export const alertPhases = ["ok", "firing"] as const;

export const alertEventTypes = ["new", "regressed", "spike", "firing", "resolved", "test"] as const;

export const notificationDeliveryStatuses = ["pending", "sent", "failed", "skipped"] as const;

export const webhookDeliveryEventTypes = [...webhookEventTypes, "webhook.test"] as const;

export const webhookDeliveryStatuses = ["pending", "sent", "failed"] as const;

export const projectFrameworks = [
  "nextjs",
  "nuxt",
  "remix",
  "sveltekit",
  "astro",
  "react",
  "vue",
  "angular",
  "svelte",
  "express",
  "fastify",
  "nestjs",
  "hono",
  "koa",
  "elysia",
  "other",
] as const;

export const projectTypes = ["bun", "node", "js"] as const;

export const projectDemoStates = ["seeding", "ready", "failed"] as const;

export const projectColors = [
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "violet",
  "pink",
] as const;
