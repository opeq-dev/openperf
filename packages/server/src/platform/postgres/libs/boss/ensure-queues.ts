import type { PgBoss } from "pg-boss";
import { omit } from "radashi";

import { logger } from "../../../logging";
import type { QueueOptions } from "./types";

const log = logger.child({ module: "queues" });

interface EnsureQueuesParams {
  boss: PgBoss;
  queues: Readonly<Record<string, QueueOptions>>;
}

export const ensureQueues = async ({ boss, queues }: EnsureQueuesParams) => {
  await Promise.all(
    Object.entries(queues).map(async ([name, options]) => {
      const existing = await boss.getQueue(name);

      if (!existing) {
        await boss.createQueue(name, options);
        return;
      }

      if (existing.policy !== (options.policy ?? "standard")) {
        log.warn(
          { queue: name, policy: existing.policy, expected: options.policy ?? "standard" },
          "Queue policy differs from code and cannot change in place",
        );
      }

      await boss.updateQueue(name, omit(options, ["policy", "partition"]));
    }),
  );
};
