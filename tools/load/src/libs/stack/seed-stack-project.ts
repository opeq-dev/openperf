import {
  SEED_DAYS,
  SEED_VOLUME,
  SEEDER_CLI,
  STACK_CLICKHOUSE,
  STACK_DATABASE_URL,
  TOOL_DIRECTORY,
} from "../../constants";

export const seedStackProject = (projectId: string) =>
  Bun.$`DATABASE_URL=${STACK_DATABASE_URL} CLICKHOUSE_URL=${STACK_CLICKHOUSE.url} CLICKHOUSE_DATABASE=${STACK_CLICKHOUSE.database} CLICKHOUSE_USER=${STACK_CLICKHOUSE.user} CLICKHOUSE_PASSWORD=${STACK_CLICKHOUSE.password} bun ${SEEDER_CLI} --project ${projectId} --days ${SEED_DAYS} --volume ${SEED_VOLUME}`
    .cwd(TOOL_DIRECTORY)
    .quiet();
