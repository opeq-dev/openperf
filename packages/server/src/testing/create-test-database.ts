import { createDatabase } from "../platform/postgres";
import { TEST_DATABASE_MAX_CONNECTIONS, TEST_DATABASE_URL } from "./constants";

export const createTestDatabase = (url = TEST_DATABASE_URL) =>
  createDatabase({ url, maxConnections: TEST_DATABASE_MAX_CONNECTIONS });
