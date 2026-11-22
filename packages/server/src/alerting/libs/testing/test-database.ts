import { createDatabase } from "../../../platform/postgres";

export const testDatabase = createDatabase({
  url: "postgresql://test:test@127.0.0.1:1/test",
}).database;
