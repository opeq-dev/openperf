import { IntegrationError, recordIntegrationResult } from "@openperf/server/integrations";
import type { Database } from "@openperf/server/postgres";

import { toIntegrationHttpException } from "./to-integration-http-exception";

interface RunIntegrationCallParams<T> {
  database: Database;
  integrationId: string;
  recordSuccess?: boolean;
  run: () => Promise<T>;
}

export const runIntegrationCall = async <T>(params: RunIntegrationCallParams<T>): Promise<T> => {
  const value = await params.run().catch(async (error: unknown) => {
    if (error instanceof IntegrationError) {
      await recordIntegrationResult({
        database: params.database,
        integrationId: params.integrationId,
        error,
      });
    }

    throw toIntegrationHttpException(error);
  });

  if (params.recordSuccess) {
    await recordIntegrationResult({
      database: params.database,
      integrationId: params.integrationId,
      error: null,
    });
  }

  return value;
};
