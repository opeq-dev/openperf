import { type Database, integration } from "@openperf/server/postgres";

interface InsertTestIntegrationParams {
  database: Database;
  organizationId: string;
  provider: "github" | "linear" | "slack" | "telegram";
}

export const insertTestIntegration = async (params: InsertTestIntegrationParams) => {
  const [created] = await params.database
    .insert(integration)
    .values({
      organizationId: params.organizationId,
      provider: params.provider,
      name: `${params.provider} test`,
      externalId: crypto.randomUUID(),
      credentials: "unused",
    })
    .returning({ id: integration.id });

  if (!created) {
    throw new Error("Expected an integration");
  }

  return created.id;
};
