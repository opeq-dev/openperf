import { alertRule, type Database } from "../../../platform/postgres";
import { insertTestProject } from "../../../testing";

export const insertTestAlertRule = async (
  database: Database,
  values: Partial<typeof alertRule.$inferInsert> = {},
) => {
  const projectId = await insertTestProject(database);
  const [rule] = await database
    .insert(alertRule)
    .values({
      organizationId: projectId,
      projectId,
      name: "Checkout errors",
      kind: "error_count",
      comparison: "above",
      threshold: 2,
      windowMinutes: 15,
      ...values,
    })
    .returning();

  if (!rule) {
    throw new Error("Expected an alert rule");
  }

  return rule;
};
