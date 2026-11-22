import { and, eq } from "drizzle-orm";

import { type Database, member } from "../platform/postgres";

interface FindMemberRoleParams {
  database: Database;
  organizationId: string;
  userId: string;
}

export const findMemberRole = async (params: FindMemberRoleParams) => {
  const [found] = await params.database
    .select({ role: member.role })
    .from(member)
    .where(and(eq(member.organizationId, params.organizationId), eq(member.userId, params.userId)))
    .limit(1);

  return found?.role ?? null;
};
