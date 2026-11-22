import { inject } from "vite-plus/test";

import { runCompose } from "../stack";

export const invalidateReadCache = () => {
  return runCompose([
    "exec",
    "-T",
    "redis-cache",
    "valkey-cli",
    "MSET",
    ...Object.values(inject("e2e").projects).flatMap((project) => [
      `cache:read:tag:project:${project.id}`,
      Bun.randomUUIDv7(),
    ]),
  ]).quiet();
};
