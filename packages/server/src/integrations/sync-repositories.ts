import { and, eq, sql } from "drizzle-orm";

import { type Database, type integration, repository } from "../platform/postgres";
import { REPOSITORY_BATCH_SIZE } from "./constants";
import { IntegrationError } from "./integration-error";
import { recordIntegrationResult } from "./record-integration-result";
import type { CodeRuntime } from "./types";

interface SyncRepositoriesParams {
  code: CodeRuntime;
  database: Database;
  found: typeof integration.$inferSelect;
}

export const syncRepositories = async ({ code, database, found }: SyncRepositoriesParams) => {
  const repositories = await code.listRepositories(found.credentials).catch(async (error) => {
    if (error instanceof IntegrationError) {
      await recordIntegrationResult({ database, integrationId: found.id, error });
    }

    throw error;
  });

  const rows = repositories.map((item) => ({
    organizationId: found.organizationId,
    integrationId: found.id,
    provider: code.provider,
    externalId: item.externalId,
    name: item.name,
    url: item.url,
    defaultBranch: item.defaultBranch,
  }));

  await database.transaction(async (transaction) => {
    await transaction
      .update(repository)
      .set({ status: "removed" })
      .where(and(eq(repository.integrationId, found.id), eq(repository.status, "active")));

    for (let start = 0; start < rows.length; start += REPOSITORY_BATCH_SIZE) {
      await transaction
        .insert(repository)
        .values(rows.slice(start, start + REPOSITORY_BATCH_SIZE))
        .onConflictDoUpdate({
          target: [repository.integrationId, repository.externalId],
          set: {
            name: sql`excluded.name`,
            url: sql`excluded.url`,
            defaultBranch: sql`excluded.default_branch`,
            status: "active",
          },
        });
    }
  });

  await recordIntegrationResult({ database, integrationId: found.id, error: null });
};
