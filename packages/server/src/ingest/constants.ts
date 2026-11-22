import type { QueueOptions } from "../platform/postgres";

export const demoServices = [
  { key: "web", name: "Web", type: "js", color: "blue" },
  { key: "api", name: "API", type: "node", color: "violet" },
  { key: "orders", name: "Orders", type: "node", color: "amber" },
  { key: "payments", name: "Payments", type: "node", color: "green" },
  { key: "inventory", name: "Inventory", type: "node", color: "teal" },
  { key: "worker", name: "Worker", type: "bun", color: "pink" },
] as const;

export type DemoService = (typeof demoServices)[number]["key"];

export const ingestQueues = {
  projectCleanup: "project-cleanup",
  demoProjectSeed: "demo-project-seed",
} as const;

export const ingestQueueOptions = {
  [ingestQueues.projectCleanup]: {
    retryLimit: 10,
    retryDelay: 30,
    retryBackoff: true,
    retryDelayMax: 3600,
    expireInSeconds: 900,
  },
  [ingestQueues.demoProjectSeed]: {
    retryLimit: 2,
    retryDelay: 5,
    expireInSeconds: 900,
    heartbeatSeconds: 60,
  },
} satisfies Record<(typeof ingestQueues)[keyof typeof ingestQueues], QueueOptions>;
