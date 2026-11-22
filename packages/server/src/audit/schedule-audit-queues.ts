import type { PgBoss } from "pg-boss";

import { ensureQueues } from "../platform/postgres";
import { auditQueueOptions, auditQueues } from "./constants";

export const scheduleAuditQueues = async (boss: PgBoss) => {
  await ensureQueues({ boss, queues: auditQueueOptions });
  await boss.schedule(auditQueues.maintenance, "30 3 * * *");
};
