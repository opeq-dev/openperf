import { createDatabase } from "@openperf/server/postgres";

export const createUnreachableDatabase = () =>
  createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" }).database;
