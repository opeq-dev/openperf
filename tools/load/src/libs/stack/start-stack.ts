import { createDatabase } from "@openperf/server/postgres";
import { insertTestProject } from "@openperf/server/testing";

import {
  STACK_CLICKHOUSE,
  STACK_DATABASE_URL,
  STACK_INGEST_URL,
  STACK_WORKER_ERRORS_URL,
} from "../../constants";
import type { LoadTarget } from "../../types";
import { runCompose } from "./run-compose";

export const startStack = async (): Promise<LoadTarget> => {
  await runCompose(["up", "--build", "--detach", "--wait"]);
  const { client, database } = createDatabase({ url: STACK_DATABASE_URL });
  const projectKey = await insertTestProject(database);
  await client.close();

  return {
    ingestUrl: STACK_INGEST_URL,
    workerErrorsUrl: STACK_WORKER_ERRORS_URL,
    projectKey,
    clickhouse: STACK_CLICKHOUSE,
  };
};
