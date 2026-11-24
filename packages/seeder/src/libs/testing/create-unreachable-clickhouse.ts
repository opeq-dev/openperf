import { ClickhouseConnection } from "@openperf/server/clickhouse";

export const createUnreachableClickhouse = () =>
  new ClickhouseConnection({
    url: "http://127.0.0.1:1",
    database: "seeder",
    username: "default",
    password: "",
    limits: {
      externalGroupByBytes: 1,
      externalSortBytes: 1,
      maxExecutionTime: 1,
      maxMemoryUsage: 1,
    },
  });
