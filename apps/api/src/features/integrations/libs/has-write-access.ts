import { findMemberRole } from "@openperf/server/access";
import type { Database } from "@openperf/server/postgres";
import { writableMemberRoles } from "@openperf/shared";

interface HasWriteAccessParams {
  database: Database;
  organizationId: string;
  userId: string;
}

export const hasWriteAccess = async (params: HasWriteAccessParams) =>
  writableMemberRoles.has((await findMemberRole(params)) ?? "");
