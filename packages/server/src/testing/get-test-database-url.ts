import { TEST_DATABASE_URL } from "./constants";

export const getTestDatabaseUrl = (name: string) =>
  Object.assign(new URL(TEST_DATABASE_URL), { pathname: `/${name}` }).href;
