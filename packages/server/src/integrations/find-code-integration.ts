import { and, eq, inArray } from "drizzle-orm";

import { codeProviders, type Database, integration } from "../platform/postgres";
import type { CodeIntegration, Integrations } from "./types";

interface FindCodeIntegrationParams {
  database: Database;
  integrationId: string;
  integrations: Pick<Integrations, "code">;
  organizationId: string;
}

export const findCodeIntegration = async (
  params: FindCodeIntegrationParams,
): Promise<CodeIntegration | null> => {
  const [found] = await params.database
    .select()
    .from(integration)
    .where(
      and(
        eq(integration.id, params.integrationId),
        eq(integration.organizationId, params.organizationId),
        inArray(integration.provider, codeProviders),
      ),
    )
    .limit(1);

  return found ? { found, code: params.integrations.code(found.provider) } : null;
};
