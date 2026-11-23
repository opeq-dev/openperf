import { type createBoss, handleJobs } from "@openperf/server/postgres";
import { deleteExpiredReplays, replayQueues } from "@openperf/server/replays";
import type { S3Client } from "bun";

interface RegisterReplayWorkersParams {
  boss: ReturnType<typeof createBoss>;
  storage: null | S3Client;
}

export const registerReplayWorkers = async ({ boss, storage }: RegisterReplayWorkersParams) => {
  if (storage) {
    await boss.work(
      replayQueues.cleanup,
      handleJobs(() => deleteExpiredReplays({ nowMs: Date.now(), storage })),
    );
  }
};
