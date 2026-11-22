import { inject } from "vite-plus/test";

import { runCompose } from "../stack";

export const invalidateReadCache = () => {
  return runCompose([
    "exec",
    "-T",
    "redis-cache",
    "valkey-cli",
    "SET",
    `cache:read:tag:project:${inject("e2e").projectId}`,
    Bun.randomUUIDv7(),
  ]).quiet();
};
