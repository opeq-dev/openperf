import { type Database, webhook } from "../../../platform/postgres";

export const insertTestWebhook = async (
  database: Database,
  values: { organizationId: string } & Partial<typeof webhook.$inferInsert>,
) => {
  const [row] = await database
    .insert(webhook)
    .values({
      url: "https://hooks.example.com/openperf",
      secret: "sealed-secret",
      events: ["release.created"],
      ...values,
    })
    .returning();

  if (!row) {
    throw new Error("Expected a webhook");
  }

  return row;
};
