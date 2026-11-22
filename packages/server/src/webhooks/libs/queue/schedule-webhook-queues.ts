import type { PgBoss } from "pg-boss";

import { ensureQueues } from "../../../platform/postgres";
import { webhookQueueOptions, webhookQueues } from "./constants";

export const scheduleWebhookQueues = async (boss: PgBoss) => {
  await ensureQueues({ boss, queues: webhookQueueOptions });
  await boss.schedule(webhookQueues.cleanup, "30 3 * * *");
};
