import { ClickhouseConnection } from "../platform/clickhouse";
import {
  TEST_CLICKHOUSE_DATABASE,
  TEST_CLICKHOUSE_PASSWORD,
  TEST_CLICKHOUSE_URL,
  TEST_CLICKHOUSE_USER,
} from "./constants";

export const createTestClickhouse = (database = TEST_CLICKHOUSE_DATABASE) => {
  return new ClickhouseConnection({
    url: TEST_CLICKHOUSE_URL,
    database,
    username: TEST_CLICKHOUSE_USER,
    password: TEST_CLICKHOUSE_PASSWORD,
    limits: {
      externalGroupByBytes: 536_870_912,
      externalSortBytes: 536_870_912,
      maxExecutionTime: 60,
      maxMemoryUsage: 1_073_741_824,
    },
  });
};
