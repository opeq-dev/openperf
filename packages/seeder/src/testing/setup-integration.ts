import { setupTestInfrastructure } from "@openperf/server/testing";

import { TEST_SEEDER_CLICKHOUSE_DATABASE, TEST_SEEDER_DATABASE_URL } from "../libs/testing";

await setupTestInfrastructure({
  databaseUrl: TEST_SEEDER_DATABASE_URL,
  clickhouseDatabase: TEST_SEEDER_CLICKHOUSE_DATABASE,
});
