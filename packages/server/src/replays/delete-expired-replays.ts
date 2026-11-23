import type { S3Client } from "bun";

import { deleteObjects } from "../platform/storage";
import { REPLAY_CLEANUP_LOOKBACK_DAYS, REPLAY_PREFIX, REPLAY_RETENTION_DAYS } from "./constants";
import { listReplayDays } from "./list-replay-days";

interface DeleteExpiredReplaysParams {
  nowMs: number;
  storage: Pick<S3Client, "delete" | "list">;
}

export const deleteExpiredReplays = async ({ nowMs, storage }: DeleteExpiredReplaysParams) => {
  await Promise.all(
    listReplayDays({
      count: REPLAY_CLEANUP_LOOKBACK_DAYS,
      nowMs,
      skip: REPLAY_RETENTION_DAYS + 1,
    }).map((day) => deleteObjects(storage, `${REPLAY_PREFIX}/${day}/`)),
  );
};
