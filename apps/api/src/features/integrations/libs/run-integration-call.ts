import { IntegrationError, recordIntegrationResult } from "@openperf/server/integrations";
import type { Database } from "@openperf/server/postgres";

import { toIntegrationHttpException } from "./to-integration-http-exception";

interface RunIntegrationCallParams<T> {
  database: Database;
  integrationId: string;
  recordResult?: typeof recordIntegrationResult;
  recordSuccess?: boolean;
  run: () => Promise<T>;
}

export const runIntegrationCall = async <T>(params: RunIntegrationCallParams<T>): Promise<T> => {
  const recordResult = params.recordResult ?? recordIntegrationResult;
  const value = await params.run().catch(async (error: unknown) => {
    if (error instanceof IntegrationError) {
      await recordResult({
        database: params.database,
        integrationId: params.integrationId,
        error,
      });
    }

    throw toIntegrationHttpException(error);
  });

  if (params.recordSuccess) {
    await recordResult({
      database: params.database,
      integrationId: params.integrationId,
      error: null,
    });
  }

  return value;
};
