import { type BunSqlLike, PgBoss } from "pg-boss";

import { logger } from "../../../logging";
import { createBossDatabase } from "./create-boss-database";

interface CreateBossParams {
  client: BunSqlLike;
  supervise?: boolean;
}

const log = logger.child({ module: "job-queue" });

export const createBoss = (params: CreateBossParams) => {
  const boss = new PgBoss({
    db: createBossDatabase(params.client),
    supervise: params.supervise ?? false,
    schedule: params.supervise ?? false,
  });

  boss.on("error", (err) => log.error({ err }, "Job queue failed"));

  return boss;
};
