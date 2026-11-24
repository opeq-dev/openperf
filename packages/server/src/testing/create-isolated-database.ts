import { SQL } from "bun";

import { TEST_DATABASE_URL } from "./constants";

export const createIsolatedDatabase = async () => {
  const name = `openperf_isolated_${crypto.randomUUID().replaceAll("-", "")}`;
  const admin = new SQL(Object.assign(new URL(TEST_DATABASE_URL), { pathname: "/postgres" }).href);

  await admin.unsafe(`CREATE DATABASE "${name}"`);

  return {
    url: Object.assign(new URL(TEST_DATABASE_URL), { pathname: `/${name}` }).href,
    drop: async () => {
      await admin.unsafe(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
      await admin.close();
    },
  };
};
