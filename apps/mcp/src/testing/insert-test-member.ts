import { type Database, member } from "@openperf/server/postgres";
import { insertTestUser } from "@openperf/server/testing";

interface InsertTestMemberParams {
  database: Database;
  organizationId: string;
  role: string;
}

export const insertTestMember = async ({
  database,
  organizationId,
  role,
}: InsertTestMemberParams) => {
  const userId = await insertTestUser(database);

  await database.insert(member).values({ id: crypto.randomUUID(), userId, organizationId, role });

  return userId;
};
