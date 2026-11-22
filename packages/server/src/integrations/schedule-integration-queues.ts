import type { PgBoss } from "pg-boss";

import { ensureQueues } from "../platform/postgres";
import { integrationQueueOptions, integrationQueues } from "./constants";

export const scheduleIntegrationQueues = async (boss: PgBoss) => {
  await ensureQueues({ boss, queues: integrationQueueOptions });
  await boss.schedule(integrationQueues.maintenance, "15 3 * * *");
};
