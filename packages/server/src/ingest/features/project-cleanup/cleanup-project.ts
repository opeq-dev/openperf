import type { S3Client } from "bun";

import { deleteProjectRows } from "../../../platform/clickhouse";
import { deleteProjectSourceMaps } from "../source-map";

interface CleanupProjectParams {
  clickhouse: Parameters<typeof deleteProjectRows>[0]["connection"];
  projectId: string;
  storage: null | Pick<S3Client, "delete" | "list">;
}

export const cleanupProject = async (params: CleanupProjectParams) => {
  if (params.storage) {
    await deleteProjectSourceMaps(params.storage, params.projectId);
  }

  await deleteProjectRows({ connection: params.clickhouse, projectId: params.projectId });
};
