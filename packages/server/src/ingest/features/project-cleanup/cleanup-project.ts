import type { S3Client } from "bun";

import { deleteProjectRows } from "../../../platform/clickhouse";
import { deleteProjectReplays } from "../../../replays";
import { deleteProjectSourceMaps } from "../source-map";

interface CleanupProjectParams {
  clickhouse: Parameters<typeof deleteProjectRows>[0]["connection"];
  projectId: string;
  storage: null | Pick<S3Client, "delete" | "list">;
}

export const cleanupProject = async (params: CleanupProjectParams) => {
  if (params.storage) {
    await Promise.all([
      deleteProjectSourceMaps(params.storage, params.projectId),
      deleteProjectReplays({
        nowMs: Date.now(),
        projectId: params.projectId,
        storage: params.storage,
      }),
    ]);
  }

  await deleteProjectRows({ connection: params.clickhouse, projectId: params.projectId });
};
