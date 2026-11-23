import type { PgBoss } from "pg-boss";

import { ensureQueues } from "../platform/postgres";
import { replayQueueOptions, replayQueues } from "./constants";

export const scheduleReplayQueues = async (boss: PgBoss) => {
  await ensureQueues({ boss, queues: replayQueueOptions });
  await boss.schedule(replayQueues.cleanup, "45 3 * * *");
};
