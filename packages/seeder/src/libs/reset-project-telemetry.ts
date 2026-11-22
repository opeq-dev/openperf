import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { type Database, errorGroup } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";
import { retry } from "radashi";

import { clearProjectReleases } from "./clear-project-releases";

interface ResetProjectTelemetryParams {
  connection: ClickhouseConnection;
  database: Database;
  projectId: string;
}

export const resetProjectTelemetry = async (params: ResetProjectTelemetryParams) => {
  const tables = await params.connection.read<{ name: string }>(
    `SELECT name FROM system.tables
     WHERE database = currentDatabase() AND engine LIKE '%MergeTree'
       AND name IN (SELECT table FROM system.columns WHERE database = currentDatabase() AND name = 'project_id')`,
  );

  for (const table of tables) {
    await retry({ times: 6, backoff: (attempt) => 1000 * 2 ** (attempt - 1) }, () =>
      params.connection.command(`DELETE FROM ${table.name} WHERE project_id = {projectId:String}`, {
        projectId: params.projectId,
      }),
    );
  }

  await params.database.delete(errorGroup).where(eq(errorGroup.projectId, params.projectId));
  await clearProjectReleases({ database: params.database, projectId: params.projectId });
};
