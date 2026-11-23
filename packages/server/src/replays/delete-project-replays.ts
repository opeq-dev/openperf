import type { S3Client } from "bun";

import { deleteObjects } from "../platform/storage";
import { REPLAY_CLEANUP_LOOKBACK_DAYS, REPLAY_PREFIX, REPLAY_RETENTION_DAYS } from "./constants";
import { listReplayDays } from "./list-replay-days";

interface DeleteProjectReplaysParams {
  nowMs: number;
  projectId: string;
  storage: Pick<S3Client, "delete" | "list">;
}

export const deleteProjectReplays = async ({
  nowMs,
  projectId,
  storage,
}: DeleteProjectReplaysParams) => {
  await Promise.all(
    listReplayDays({
      count: REPLAY_RETENTION_DAYS + REPLAY_CLEANUP_LOOKBACK_DAYS + 2,
      nowMs,
      skip: -1,
    }).map((day) => deleteObjects(storage, `${REPLAY_PREFIX}/${day}/${projectId}/`)),
  );
};
