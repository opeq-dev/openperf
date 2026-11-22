import { type Database, user } from "../platform/postgres";

export const insertTestUser = async (database: Database) => {
  const id = crypto.randomUUID();

  await database.insert(user).values({ id, name: id, email: `${id}@openperf.test` });

  return id;
};
