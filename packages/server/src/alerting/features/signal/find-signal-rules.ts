import { and, eq, inArray, isNull, lte, or } from "drizzle-orm";

import { alertRule, type Database, project } from "../../../platform/postgres";
import { signalKinds } from "./constants";

interface FindSignalRulesParams {
  database: Database;
  now: Date;
  projectIds: string[];
}

export const findSignalRules = (params: FindSignalRulesParams) =>
  params.database
    .select({ rule: alertRule, projectName: project.name })
    .from(alertRule)
    .innerJoin(project, eq(project.id, alertRule.projectId))
    .where(
      and(
        inArray(alertRule.projectId, params.projectIds),
        inArray(alertRule.kind, signalKinds),
        eq(alertRule.enabled, true),
        or(isNull(alertRule.mutedUntil), lte(alertRule.mutedUntil, params.now)),
      ),
    );
