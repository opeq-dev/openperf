import { SQL } from "bun";

import { createBoss } from "../platform/postgres";
import { createIsolatedDatabase } from "./create-isolated-database";

export const createIsolatedBoss = async () => {
  const { url, drop } = await createIsolatedDatabase();
  const client = new SQL(url);
  const boss = createBoss({ client });

  await boss.start();

  return {
    boss,
    close: async () => {
      await boss.stop({ graceful: false });
      await client.close();
      await drop();
    },
  };
};
