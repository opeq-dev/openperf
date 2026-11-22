import { type Database, member } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

interface FindOrganizationIdsParams {
  database: Database;
  userId: string;
}

export const findOrganizationIds = async ({ database, userId }: FindOrganizationIdsParams) =>
  (
    await database
      .select({ id: member.organizationId })
      .from(member)
      .where(eq(member.userId, userId))
  ).map((row) => row.id);
