import { getE2eContext } from "../../testing/get-e2e-context";
import { runCompose } from "../stack";

export const invalidateReadCache = () => {
  return runCompose([
    "exec",
    "-T",
    "redis-cache",
    "valkey-cli",
    "MSET",
    ...Object.values(getE2eContext().projects).flatMap((project) => [
      `cache:read:tag:project:${project.id}`,
      Bun.randomUUIDv7(),
    ]),
  ]).quiet();
};
