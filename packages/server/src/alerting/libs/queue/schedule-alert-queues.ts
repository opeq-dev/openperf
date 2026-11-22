import type { PgBoss } from "pg-boss";

import { ensureQueues } from "../../../platform/postgres";
import { alertQueueOptions, alertQueues } from "./constants";

export const scheduleAlertQueues = async (boss: PgBoss) => {
  await ensureQueues({ boss, queues: alertQueueOptions });
  await boss.schedule(alertQueues.evaluateTick, "* * * * *");
  await boss.schedule(alertQueues.cleanup, "0 3 * * *");
};
