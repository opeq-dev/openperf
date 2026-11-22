import type { AuditActor } from "@openperf/server/audit";
import { type Database, member, user } from "@openperf/server/postgres";
import { asc, eq, sql } from "drizzle-orm";

export const findTriageAuthor = async (
  database: Database,
  organizationId: string,
): Promise<AuditActor> => {
  const [author] = await database
    .select({ id: user.id, name: user.name, email: user.email })
    .from(member)
    .innerJoin(user, eq(user.id, member.userId))
    .where(eq(member.organizationId, organizationId))
    .orderBy(sql`${member.role} = 'owner' DESC`, asc(member.createdAt))
    .limit(1);

  return author
    ? { type: "user", id: author.id, label: author.name ?? author.email }
    : { type: "system", id: "seeder", label: "Demo seeder" };
};
