import { eq } from "drizzle-orm";

import { alertRule, type Database, project } from "../../../platform/postgres";
import type { AlertRuleEntry } from "../../types";

export const findAlertRule = async (
  database: Database,
  ruleId: string,
): Promise<AlertRuleEntry | null> => {
  const [entry] = await database
    .select({ rule: alertRule, projectName: project.name })
    .from(alertRule)
    .innerJoin(project, eq(project.id, alertRule.projectId))
    .where(eq(alertRule.id, ruleId))
    .limit(1);

  return entry ?? null;
};
