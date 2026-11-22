import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { errorQueues, scheduleErrorQueues, syncErrorGroups } from "@openperf/server/errors";
import { type createBoss, type Database, handleJobs } from "@openperf/server/postgres";

interface RegisterErrorGroupWorkersParams {
  boss: ReturnType<typeof createBoss>;
  clickhouse: ClickhouseConnection;
  database: Database;
}

export const registerErrorGroupWorkers = async (params: RegisterErrorGroupWorkersParams) => {
  await scheduleErrorQueues(params.boss);

  await params.boss.work(
    errorQueues.syncGroups,
    handleJobs(() => syncErrorGroups({ database: params.database, connection: params.clickhouse })),
  );
};
