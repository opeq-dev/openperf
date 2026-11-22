import { eq } from "drizzle-orm";

import { type Database, type DatabaseTransaction, integration } from "../platform/postgres";
import type { IntegrationError } from "./integration-error";

interface RecordIntegrationResultParams {
  database: Database | DatabaseTransaction;
  error: IntegrationError | null;
  integrationId: string;
}

export const recordIntegrationResult = async (params: RecordIntegrationResultParams) => {
  const now = new Date();

  await params.database
    .update(integration)
    .set(
      params.error
        ? {
            ...(params.error.kind === "permanent" ? { status: "error" as const } : {}),
            lastError: params.error.message,
            lastErrorAt: now,
          }
        : {
            status: "active",
            lastError: null,
            lastErrorAt: null,
            lastDeliveredAt: now,
          },
    )
    .where(eq(integration.id, params.integrationId));
};
