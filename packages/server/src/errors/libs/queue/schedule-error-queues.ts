import type { PgBoss } from "pg-boss";

import { ensureQueues } from "../../../platform/postgres";
import { errorQueueOptions, errorQueues } from "./constants";

export const scheduleErrorQueues = async (boss: PgBoss) => {
  await ensureQueues({ boss, queues: errorQueueOptions });
  await boss.schedule(errorQueues.syncGroups, "* * * * *");
};
